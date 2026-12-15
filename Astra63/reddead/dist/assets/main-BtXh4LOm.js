const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./town-D8iZVokV.js","./index-DrxGvtEk.js","./index-DR6S14b0.css"])))=>i.map(i=>d[i]);
import{_ as Ud}from"./index-DrxGvtEk.js";const gt=(i,e=0,t=1)=>Math.min(t,Math.max(e,i)),Tt=(i,e,t)=>i+(e-i)*t;function ut(i,e,t){const n=gt((t-i)/(e-i));return n*n*(3-2*n)}function sn(i){return()=>(i=Math.imul(i,1664525)+1013904223>>>0,i/4294967296)}const{sin:us,cos:_s,abs:En,min:uu,max:yo,hypot:Nd}=Math,In=i=>2.3*us(i*.092)+us(i*.171),kd=[-36,In(-36)],Pl=[[[0,185],[0,96],[3,78],[20,56],[30,27],[30,-31],[17,-72],[5,-103],[-6,-145],[-5,-176]],[[0,96],[-20,66],[-36,21],kd,[-35,-25],[-20,-62],[5,-103]],[[0,96],[-7,64],[0,9],[-1,-12],[-9,-32],[-20,-62]],[[-36,12],[0,9],[30,28]],[[-20,-62],[-24,-90],[-15,-124],[-6,-145]],[[-35,119],[24,119]],[[-42,146],[24,146]]],Mc=[];for(const i of Pl)for(let e=1;e<i.length;e++){const[t,n]=i[e-1],[s,r]=i[e],a=s-t,o=r-n;Mc.push([t,n,a,o,1/(a*a+o*o)])}function ri(i,e){let t=1e5;for(let n=0;n<Mc.length;n++){const s=Mc[n],r=i-s[0],a=e-s[1],o=gt((r*s[2]+a*s[3])*s[4]);t=uu(t,(r-o*s[2])**2+(a-o*s[3])**2)}return Math.sqrt(t)}const ms=(i,e)=>e>=89&&e<=180&&En(i)<55||e<-157&&e>-206&&i>-29&&i<17||En(i-30)<4.65||Nd(i,e-8)<4;function Vt(i,e){const t=En(e-In(i)),n=En(i-30),s=En(e);let r=2.3+1.4*us(.07*i+.027*e)+.91*_s(.12*e-.03*i)+.23*_s(.21*i+.14*e)+.085*us(.52*i+.3*e)+.04*_s(.72*e-.89*i);r+=ut(59,230,yo(En(i),s-95))*(23+10*us(i*.058+e*.014)+6*_s(.097*e-.04*i)+1.6*us(.29*i+.134*e));const a=yo(En(i)-55,89-e,e-181),o=yo(-29-i,i-17,e+158,-206-e);r=Tt(2,r,ut(0,19,uu(a,o)));const l=Tt(1.65,3.1,1-ut(0,9,n));r=Tt(l,r,ut(10,32,t)),r=Tt(r,3-ut(28,88,s),1-ut(1.95,7,n));const c=4.1+.49*us(i*.61)+.62*_s(i*.31),h=-.49+.09*_s(i*1.56+e*.6)+.18*(1-ut(0,7,En(i+36)));return Tt(h,r,ut(c-2.25,c+6.2,t))}const Jr=(i,e)=>En(i-30)<3.5&&En(e)<=25;function dt(i,e){return Jr(i,e)?3.06:Vt(i,e)+(.06+.1*(1-ut(.7,1.2,En(i-30))))*(1-ut(1.2,1.8,En(i-30)))*ut(22,26,En(e))}const An={ink:[1,3,"물에 번진 잉크"],law:[-6.5,120,"보안관 베일"],stable:[6.5,106,"마구간 주인"],tracks:[-9,-32,"깨진 편자 자국"],cloth:[-21.7,-62,"철조망의 붉은 천"],proof:[-5,-175,"인쇄공 토비"],fork:[5,-103,"갈림길"],bridge:[30,-27,"철교"],ford:[-36,-9,"버드나무 여울"],home:[0,95,"마을 입구"],print:[6.5,146,"머시 인쇄소"],witness:[-6,143,"우물가의 메이"]},{sin:Lr,cos:Dr,hypot:zr,abs:On,atan2:du,min:Sc}=Math,oo=(i,e)=>du(Lr(e-i),Dr(e-i)),vs=(i,[e,t])=>zr(i.x-e,i.z-t),Br=(i,[e,t])=>du(e-i.x,i.z-t),wc=()=>({version:1,x:0,z:7.4,yaw:.77,time:0,speed:0,turn:0,stamina:1,mounted:!0,horseX:0,horseZ:7.4,horseYaw:.77,call:!1,law:!1,ink:!1,stable:!1,tracks:!1,cloth:!1,witness:!1,proof:!1,wet:0,fade:0,rainAt:155,phase:"search",ending:null,danger:0,route:null,chaseTime:0,goal:"ink",travel:0});function Fd(i){return JSON.stringify({...i,speed:0,turn:0,call:!1})}function Od(i){try{const e=JSON.parse(i);if(e?.version===1&&Number.isFinite(e.x)&&Number.isFinite(e.z)&&["search","read","chase","choose","end"].includes(e.phase))return{...wc(),...e}}catch{}return wc()}function zd(i){const{phase:e,ending:t,z:n,x:s}=i;return t&&i.epilogue?["머시 크리크","여정 완료　·　계곡 자유 탐험"]:t?[t==="print"?"잉크가 마르기 전에":"빚 없는 아침",t==="print"?"호외를 읽는 주민과 이야기하기":"문을 닫은 인쇄소에 들르기",t==="print"?"witness":"print"]:e==="choose"?["넬의 선택","보안관에게 인도하거나 인쇄소로 호위하기","law","print"]:e==="read"?["두 장의 서명","수첩에서 교정쇄를 대조한 뒤 토비와 출발하기","proof"]:e==="chase"?n>26?["마지막 질주","마을의 종탑을 향해 달리기","home"]:n<-110?["기마대가 쫓아온다","남쪽 갈림길까지 달리기","fork"]:n>0?["강을 건너라","강을 벗어나 마을로 돌아가기","home"]:s>18?["철교 위로","높은 속도를 유지해 추격을 따돌리기","bridge"]:s<-20?["버드나무 그늘로","서쪽 여울의 얕은 물 건너기","ford"]:["두 갈래 길","동쪽 철교로 질주하거나 서쪽 여울에 숨기","bridge","ford"]:i.cloth||n<-78?["멈추지 않는 물레방아","북쪽 폐제재소에서 인쇄공 찾기","proof"]:i.tracks||i.fade>=1||n<-39?["비가 지운 길","철조망에 걸린 붉은 천 조사하기","cloth"]:i.ink||i.law||i.stable||n<-5?["사라진 인쇄공","개울 북쪽에서 깨진 편자 자국 찾기","tracks",...!i.law&&n>0?["law"]:[]]:["붉은 물길","잉크를 조사하거나 남쪽 보안관을 만나기","ink","law"]}function pu(i){return(i.ending?["witness","print","law","stable"]:i.phase==="choose"?["law","print"]:i.phase==="chase"?[]:["ink","tracks","cloth","stable","law","proof","witness","print"]).filter(t=>!(t==="tracks"&&i.fade===1)&&vs(i,An[t])<(t==="ink"||t==="tracks"?7:5.5)).sort((t,n)=>vs(i,An[t])-vs(i,An[n]))[0]}function Bd(i,e){const{tracks:t,law:n,cloth:s,ending:r,ink:a}=i;if(r==="law")return{witness:["아침에 보안관이 인쇄기를 가져갔어. 이젠 물이 어디로 가는지 누가 써 줄까."],print:["봉인한 종이 밑에 토비의 마지막 한 줄이 남았다. “우리는 도둑맞은 강을 보았다.”"],law:["약속대로 빚은 없소. 이 일은 여기서 잊어주시오."],stable:["압류표는 뗐어. 녀석, 이제야 네 말이 됐군."]}[e];if(r==="print")return{witness:["어제는 내 남편이 급료를 술로 다 썼다더니, 전부 베일의 장부에 있었잖아.","오늘은 우물 말고 역 앞에 모이기로 했어. 넬, 이건 네 몫이야."],print:["잉크를 두 통이나 썼어요. 그래도 내일 또 찍을 겁니다."],law:["이 마을에서 다시 우편 일을 할 수 있을 것 같소?"],stable:["기사 잘 읽었어. 하지만 마흔여덟 달러는 여전히 네 빚이야."]}[e];if(i.phase==="choose")return e==="law"?["넬, 토비를 내게 넘기면 압류표를 떼 주겠소. 교정쇄도 두고 가시오.","인쇄공을 넘기고 빚을 갚을까?"]:["한 번만 손잡이를 당겨 줘요. 첫 장은 넬, 당신이 가져요.","호외를 인쇄하고 압류를 감수할까?"];switch(e){case"ink":return[n?"급료 자루라면 왜 이런 색이 빠질까. 인쇄소 냄새다.":"풀 한 포기 젖지 않았는데 물이 흐른다. 붉은 인쇄 잉크 냄새가 난다.","물가 건너 북쪽 흙길에 발자국이 있다."];case"tracks":return[i.stable?"왼쪽 뒷굽의 이가 빠졌다. 마구간에서 들은 그대로야.":"네 걸음마다 한 번씩 끊기는 자국. 왼쪽 뒷편자가 깨진 말이다.","주인이 고삐를 잡고 걸었나 봐. 자국이 북서쪽 철조망으로 이어진다."];case"cloth":return[t?"발자국이 여기서 끊겼다. 대신 철사에 앞치마 한 조각이 걸려 있다.":"웃옷 자락인 줄 알았는데, 잉크가 밴 앞치마다.","북쪽에서 물레방아 소리가 난다. 폐제재소에 물이 돌아왔나?"];case"stable":return["어젯밤 토비한테 밤색 말을 빌려 줬어. 왼쪽 뒷편자가 깨진 녀석이지.",t?"벌써 봤다고? 그럼 철조망 옆 샛길로 가.":"개울 건너 북쪽에서 자국을 찾아봐. 비가 오면 소리라도 들어.","넬, 네 말 압류 기한은 내일까지야. 나도 어쩔 수 없어."];case"law":return n?["돈과 인쇄공, 둘 다 돌아와야 하오."]:["철도 급료가 사라졌소. 토비라는 인쇄공이 돈을 들고 달아났지.",s?"북쪽 제재소라고? 혼자서는 그 자루를 못 옮길 텐데.":a||t?"벌써 흔적을 찾았군. 그러면 더 빠르겠어.":"개울 건너로 갔다더군. 마구간에 들러 보면 알 거요.","데려오면 당신 빚 48달러를 없애 주겠소. 내 서명도 여기 있소."];case"print":return["인쇄기만 식어 있다. 탁자 위에는 붉은 잉크로 쓴 활자 시편이 널려 있다."];case"witness":return["우물은 말랐는데 철도 급수탑은 넘쳐나. 북쪽 제재소 수문을 열었다니까.","비가 퍼부어도 그 물레방아 소리는 들릴 거야."];case"proof":return i.proof?["각자 말을 타고 가요. 갈림길에서 왼쪽은 철교, 오른쪽은 여울이에요.","준비됐어요? 회사 기마대가 오기 전에 출발해야 해요."]:[s?"제 앞치마를 보셨군요. 물길을 열다가 철사에 걸렸어요.":"우편 기수군요. 저 물레방아가 돈다는 게 무슨 뜻인지 아세요?","회사가 농가의 물을 가로챘어요. 수문을 조금 열었더니 물이 돌아왔죠. 사라진 급료도 이 장부에 있어요.",n?"당신이 받은 의뢰서를 꺼내 봐요. 그 밑의 이름과 이 장부를 대조해 봐요.":"여기 다른 기수에게 보낸 의뢰서 사본도 있어요. 장부와 같은 서명이죠.","저랑 마을로 돌아가요. 이걸 호외로 찍으면 모두 알게 될 거예요."]}}function Hd(i,e){return i.ending?!i.epilogue&&e===(i.ending==="print"?"witness":"print")?(i.epilogue=!0,"epilogue"):"done":i.phase==="choose"?(i.ending=e,i.phase="end",i.speed=0,i.wet=0,i.danger=0,Object.assign(i,{x:0,z:131,yaw:e==="law"?2.96:1.87,horseX:2.5,horseZ:130,horseYaw:-2.4,mounted:!1,call:!1}),"end"):e==="proof"&&i.proof?(mu(i),"ride"):(e!=="print"&&(i[e]=!0),e==="cloth"&&(i.rainAt=Sc(i.rainAt,i.time)),e==="proof"?(i.phase="read","book"):e==="law"?"book":"done")}function mu(i){Object.assign(i,{phase:"chase",mounted:!0,call:!1,x:-4,z:-169,yaw:Math.PI,horseX:-4,horseZ:-169,horseYaw:Math.PI,stamina:1,speed:0,turn:0,danger:0,route:null,chaseTime:0})}function Ec(i,e,t,n=.53){if(On(i)>122||e<-216||e>185)return!0;for(const s of t)if(i>s[0]-n&&i<s[2]+n&&e>s[1]-n&&e<s[3]+n)return!0;return!1}function vh(i,e,t,n,s,r){const a=Math.ceil(zr(i-t,e-n)/.26);for(let o=1;o<=a;o++)if(Ec(Tt(i,t,o/a),Tt(e,n,o/a),s,r))return!1;return!0}function Vd(i,e){if(i.phase==="chase")return!1;if(i.mounted)for(const t of[-1.57,1.57,3.14,0]){const n=i.x+1.46*Lr(i.yaw+t),s=i.z-1.46*Dr(i.yaw+t);if(vh(i.x,i.z,n,s,e,.33)&&On(dt(i.x,i.z)-dt(n,s))<.65)return i.x=n,i.z=s,i.mounted=!1,i.speed=0,!0}else if(zr(i.horseX-i.x,i.horseZ-i.z)<3.8&&vh(i.x,i.z,i.horseX,i.horseZ,e,.32)&&On(dt(i.horseX,i.horseZ)-dt(i.x,i.z))<1)return i.call=!1,i.x=i.horseX,i.z=i.horseZ,i.speed=0,i.yaw=i.horseYaw,i.mounted=!0,!0;return!1}function Gd(i,e,t,n){if(!(n>0))return;const{forward:s=0,steer:r=0,run:a=!1,slow:o=!1,trot:l=!1}=e;i.time+=n,i.z<-92&&(i.rainAt=Sc(i.rainAt,i.time-5)),i.wet=i.ending?0:ut(0,13,i.time-i.rainAt),i.fade=ut(3,36,i.time-i.rainAt);const c=i.mounted,h=dt(i.x,i.z),f=h<.02,u=dt(i.x+Lr(i.yaw),i.z-Dr(i.yaw))-h,p=f?.58:1,g=c?o?2.08:l?4:a&&i.stamina>.04?12.4:6.45:a?4.7:1.85,b=s===1?g*p*gt(1-u*.76,.54,1.05):s===-1?i.speed>1?0:-1.8:0;i.turn=Tt(i.turn,r,1-Math.exp(-n*(c?8:15))),i.yaw+=i.turn*(c?Tt(1.9,1.1,On(i.speed)/13):2.87)*n;const m=c?(s===-1?11:6.4)*gt(1+u*.7,.6,1.33):15;i.speed+=gt(b-i.speed,-m*n,(c?5.3:12)*n),i.stamina=gt(i.stamina+n*(c&&i.speed>8?-.041:i.speed>4?.013:.07));const d=i.x+Lr(i.yaw)*i.speed*n,v=i.z-Dr(i.yaw)*i.speed*n,_=c?.5:.32,x=(R,C)=>!Ec(R,C,t,_)&&On(dt(R,C)-h)<.62,S=i.x,w=i.z;x(d,i.z)&&(i.x=d),x(i.x,v)&&(i.z=v);const E=zr(i.x-S,i.z-w);if(i.travel+=E,E<On(i.speed*n)*.3&&(i.speed*=.63),c)i.horseX=i.x,i.horseZ=i.z,i.horseYaw=i.yaw;else if(i.call){const R=Br({x:i.horseX,z:i.horseZ},[i.x,i.z]);if(i.horseYaw+=oo(i.horseYaw,R)*Sc(n*6,1),zr(i.horseX-i.x,i.horseZ-i.z)>2.25){const C=i.horseX+Lr(R)*n*5,N=i.horseZ-Dr(R)*n*5;!Ec(C,N,t,.44)&&On(dt(C,N)-dt(i.horseX,i.horseZ))<.55?(i.horseX=C,i.horseZ=N):i.call=!1}else i.call=!1}if(i.phase!=="chase")return;i.chaseTime+=n,On(i.z-In(i.x))<4&&(Jr(i.x,i.z)?i.route="bridge":On(i.x+36)<13?i.route="ford":i.route="open");const T=i.x<-19&&On(i.z)<53,M=i.x>20&&On(i.z)<50,y=gt((i.z-w)/n,0,14),A=T?2.35:M?9.9:7.2;if(i.chaseTime>3&&(i.danger=gt(i.danger+(A-y)*n/66,0,1)),i.danger>=1)return"caught";if(i.z>=89)return i.phase="choose",i.danger=0,"escape"}function Wd(i){const{x:e,z:t}=i;return Jr(e,t)?"wood":Vt(e,t)<.03?"water":Vt(e,t)<.6||i.wet>.48?"mud":ri(e,t)<2.4?"gravel":"grass"}const Ll="180",Xd=0,xh=1,jd=2,gu=1,bu=2,yi=3,li=0,dn=1,Ot=2,Yi=0,js=1,_h=2,yh=3,Mh=4,qd=5,ds=100,Yd=101,Kd=102,$d=103,Jd=104,Zd=200,Qd=201,ep=202,tp=203,Tc=204,Ac=205,np=206,ip=207,sp=208,rp=209,ap=210,op=211,cp=212,lp=213,hp=214,Rc=0,Cc=1,Pc=2,Zs=3,Lc=4,Dc=5,Ic=6,Uc=7,Dl=0,fp=1,up=2,Ki=0,dp=1,pp=2,mp=3,vu=4,gp=5,bp=6,vp=7,Sh="attached",xp="detached",xu=300,Qs=301,er=302,ja=303,Nc=304,co=306,Un=1e3,Xi=1001,qa=1002,Jt=1003,_u=1004,Ar=1005,zt=1006,Na=1007,fn=1008,hi=1009,yu=1010,Mu=1011,Hr=1012,Il=1013,Ji=1014,Gn=1015,Zi=1016,Ul=1017,Nl=1018,Vr=1020,Su=35902,wu=35899,Eu=1021,Tu=1022,bn=1023,Gr=1026,Wr=1027,lo=1028,kl=1029,Au=1030,Fl=1031,Ol=1033,ka=33776,Fa=33777,Oa=33778,za=33779,kc=35840,Fc=35841,Oc=35842,zc=35843,Bc=36196,Hc=37492,Vc=37496,Gc=37808,Wc=37809,Xc=37810,jc=37811,qc=37812,Yc=37813,Kc=37814,$c=37815,Jc=37816,Zc=37817,Qc=37818,el=37819,tl=37820,nl=37821,il=36492,sl=36494,rl=36495,al=36283,ol=36284,cl=36285,ll=36286,Xr=2300,jr=2301,Mo=2302,wh=2400,Eh=2401,Th=2402,_p=2500,yp=0,Ru=1,hl=2,Mp=3200,Sp=3201,zl=0,wp=1,Gi="",Pt="srgb",rn="srgb-linear",Ya="linear",_t="srgb",ys=7680,Ah=519,Ep=512,Tp=513,Ap=514,Cu=515,Rp=516,Cp=517,Pp=518,Lp=519,fl=35044,Ka=35048,Rh="300 es",ai=2e3,$a=2001;class cr{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){const n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){const n=this._listeners;if(n===void 0)return;const s=n[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const n=t[e.type];if(n!==void 0){e.target=this;const s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}}const Zt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Ch=1234567;const Ir=Math.PI/180,tr=180/Math.PI;function jn(){const i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Zt[i&255]+Zt[i>>8&255]+Zt[i>>16&255]+Zt[i>>24&255]+"-"+Zt[e&255]+Zt[e>>8&255]+"-"+Zt[e>>16&15|64]+Zt[e>>24&255]+"-"+Zt[t&63|128]+Zt[t>>8&255]+"-"+Zt[t>>16&255]+Zt[t>>24&255]+Zt[n&255]+Zt[n>>8&255]+Zt[n>>16&255]+Zt[n>>24&255]).toLowerCase()}function nt(i,e,t){return Math.max(e,Math.min(t,i))}function Bl(i,e){return(i%e+e)%e}function Dp(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function Ip(i,e,t){return i!==e?(t-i)/(e-i):0}function Ur(i,e,t){return(1-t)*i+t*e}function Up(i,e,t,n){return Ur(i,e,1-Math.exp(-t*n))}function Np(i,e=1){return e-Math.abs(Bl(i,e*2)-e)}function kp(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function Fp(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function Op(i,e){return i+Math.floor(Math.random()*(e-i+1))}function zp(i,e){return i+Math.random()*(e-i)}function Bp(i){return i*(.5-Math.random())}function Hp(i){i!==void 0&&(Ch=i);let e=Ch+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Vp(i){return i*Ir}function Gp(i){return i*tr}function Wp(i){return(i&i-1)===0&&i!==0}function Xp(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function jp(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function qp(i,e,t,n,s){const r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+n)/2),h=a((e+n)/2),f=r((e-n)/2),u=a((e-n)/2),p=r((n-e)/2),g=a((n-e)/2);switch(s){case"XYX":i.set(o*h,l*f,l*u,o*c);break;case"YZY":i.set(l*u,o*h,l*f,o*c);break;case"ZXZ":i.set(l*f,l*u,o*h,o*c);break;case"XZX":i.set(o*h,l*g,l*p,o*c);break;case"YXY":i.set(l*p,o*h,l*g,o*c);break;case"ZYZ":i.set(l*g,l*p,o*h,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Bn(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function bt(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}const Wn={DEG2RAD:Ir,RAD2DEG:tr,generateUUID:jn,clamp:nt,euclideanModulo:Bl,mapLinear:Dp,inverseLerp:Ip,lerp:Ur,damp:Up,pingpong:Np,smoothstep:kp,smootherstep:Fp,randInt:Op,randFloat:zp,randFloatSpread:Bp,seededRandom:Hp,degToRad:Vp,radToDeg:Gp,isPowerOfTwo:Wp,ceilPowerOfTwo:Xp,floorPowerOfTwo:jp,setQuaternionFromProperEuler:qp,normalize:bt,denormalize:Bn};class Re{constructor(e=0,t=0){Re.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=nt(this.x,e.x,t.x),this.y=nt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=nt(this.x,e,t),this.y=nt(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(nt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(nt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Yt{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],f=n[s+3];const u=r[a+0],p=r[a+1],g=r[a+2],b=r[a+3];if(o===0){e[t+0]=l,e[t+1]=c,e[t+2]=h,e[t+3]=f;return}if(o===1){e[t+0]=u,e[t+1]=p,e[t+2]=g,e[t+3]=b;return}if(f!==b||l!==u||c!==p||h!==g){let m=1-o;const d=l*u+c*p+h*g+f*b,v=d>=0?1:-1,_=1-d*d;if(_>Number.EPSILON){const S=Math.sqrt(_),w=Math.atan2(S,d*v);m=Math.sin(m*w)/S,o=Math.sin(o*w)/S}const x=o*v;if(l=l*m+u*x,c=c*m+p*x,h=h*m+g*x,f=f*m+b*x,m===1-o){const S=1/Math.sqrt(l*l+c*c+h*h+f*f);l*=S,c*=S,h*=S,f*=S}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=f}static multiplyQuaternionsFlat(e,t,n,s,r,a){const o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],f=r[a],u=r[a+1],p=r[a+2],g=r[a+3];return e[t]=o*g+h*f+l*p-c*u,e[t+1]=l*g+h*u+c*f-o*p,e[t+2]=c*g+h*p+o*u-l*f,e[t+3]=h*g-o*f-l*u-c*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),f=o(r/2),u=l(n/2),p=l(s/2),g=l(r/2);switch(a){case"XYZ":this._x=u*h*f+c*p*g,this._y=c*p*f-u*h*g,this._z=c*h*g+u*p*f,this._w=c*h*f-u*p*g;break;case"YXZ":this._x=u*h*f+c*p*g,this._y=c*p*f-u*h*g,this._z=c*h*g-u*p*f,this._w=c*h*f+u*p*g;break;case"ZXY":this._x=u*h*f-c*p*g,this._y=c*p*f+u*h*g,this._z=c*h*g+u*p*f,this._w=c*h*f-u*p*g;break;case"ZYX":this._x=u*h*f-c*p*g,this._y=c*p*f+u*h*g,this._z=c*h*g-u*p*f,this._w=c*h*f+u*p*g;break;case"YZX":this._x=u*h*f+c*p*g,this._y=c*p*f+u*h*g,this._z=c*h*g-u*p*f,this._w=c*h*f-u*p*g;break;case"XZY":this._x=u*h*f-c*p*g,this._y=c*p*f-u*h*g,this._z=c*h*g+u*p*f,this._w=c*h*f+u*p*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],f=t[10],u=n+o+f;if(u>0){const p=.5/Math.sqrt(u+1);this._w=.25/p,this._x=(h-l)*p,this._y=(r-c)*p,this._z=(a-s)*p}else if(n>o&&n>f){const p=2*Math.sqrt(1+n-o-f);this._w=(h-l)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+c)/p}else if(o>f){const p=2*Math.sqrt(1+o-n-f);this._w=(r-c)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(l+h)/p}else{const p=2*Math.sqrt(1+f-n-o);this._w=(a-s)/p,this._x=(r+c)/p,this._y=(l+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(nt(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const n=this._x,s=this._y,r=this._z,a=this._w;let o=a*e._w+n*e._x+s*e._y+r*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;const l=1-o*o;if(l<=Number.EPSILON){const p=1-t;return this._w=p*a+t*this._w,this._x=p*n+t*this._x,this._y=p*s+t*this._y,this._z=p*r+t*this._z,this.normalize(),this}const c=Math.sqrt(l),h=Math.atan2(c,o),f=Math.sin((1-t)*h)/c,u=Math.sin(t*h)/c;return this._w=a*f+this._w*u,this._x=n*f+this._x*u,this._y=s*f+this._y*u,this._z=r*f+this._z*u,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class F{constructor(e=0,t=0,n=0){F.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Ph.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Ph.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){const t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*n),h=2*(o*t-r*s),f=2*(r*n-a*t);return this.x=t+l*c+a*f-o*h,this.y=n+l*h+o*c-r*f,this.z=s+l*f+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=nt(this.x,e.x,t.x),this.y=nt(this.y,e.y,t.y),this.z=nt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=nt(this.x,e,t),this.y=nt(this.y,e,t),this.z=nt(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(nt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return So.copy(this).projectOnVector(e),this.sub(So)}reflect(e){return this.sub(So.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(nt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const So=new F,Ph=new Yt;class et{constructor(e,t,n,s,r,a,o,l,c){et.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c)}set(e,t,n,s,r,a,o,l,c){const h=this.elements;return h[0]=e,h[1]=s,h[2]=o,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],f=n[7],u=n[2],p=n[5],g=n[8],b=s[0],m=s[3],d=s[6],v=s[1],_=s[4],x=s[7],S=s[2],w=s[5],E=s[8];return r[0]=a*b+o*v+l*S,r[3]=a*m+o*_+l*w,r[6]=a*d+o*x+l*E,r[1]=c*b+h*v+f*S,r[4]=c*m+h*_+f*w,r[7]=c*d+h*x+f*E,r[2]=u*b+p*v+g*S,r[5]=u*m+p*_+g*w,r[8]=u*d+p*x+g*E,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],f=h*a-o*c,u=o*l-h*r,p=c*r-a*l,g=t*f+n*u+s*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const b=1/g;return e[0]=f*b,e[1]=(s*c-h*n)*b,e[2]=(o*n-s*a)*b,e[3]=u*b,e[4]=(h*t-s*l)*b,e[5]=(s*r-o*t)*b,e[6]=p*b,e[7]=(n*l-c*t)*b,e[8]=(a*t-n*r)*b,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(wo.makeScale(e,t)),this}rotate(e){return this.premultiply(wo.makeRotation(-e)),this}translate(e,t){return this.premultiply(wo.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const wo=new et;function Pu(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function qr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Yp(){const i=qr("canvas");return i.style.display="block",i}const Lh={};function Yr(i){i in Lh||(Lh[i]=!0,console.warn(i))}function Kp(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}const Dh=new et().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Ih=new et().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function $p(){const i={enabled:!0,workingColorSpace:rn,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===_t&&(s.r=Ai(s.r),s.g=Ai(s.g),s.b=Ai(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===_t&&(s.r=qs(s.r),s.g=qs(s.g),s.b=qs(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Gi?Ya:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return Yr("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return Yr("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[rn]:{primaries:e,whitePoint:n,transfer:Ya,toXYZ:Dh,fromXYZ:Ih,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Pt},outputColorSpaceConfig:{drawingBufferColorSpace:Pt}},[Pt]:{primaries:e,whitePoint:n,transfer:_t,toXYZ:Dh,fromXYZ:Ih,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Pt}}}),i}const ct=$p();function Ai(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function qs(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let Ms;class Jp{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Ms===void 0&&(Ms=qr("canvas")),Ms.width=e.width,Ms.height=e.height;const s=Ms.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Ms}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=qr("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Ai(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Ai(t[n]/255)*255):t[n]=Ai(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let Zp=0;class Hl{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Zp++}),this.uuid=jn(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){const t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Eo(s[a].image)):r.push(Eo(s[a]))}else r=Eo(s);n.url=r}return t||(e.images[this.uuid]=n),n}}function Eo(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Jp.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Qp=0;const To=new F;class Wt extends cr{constructor(e=Wt.DEFAULT_IMAGE,t=Wt.DEFAULT_MAPPING,n=Xi,s=Xi,r=zt,a=fn,o=bn,l=hi,c=Wt.DEFAULT_ANISOTROPY,h=Gi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Qp++}),this.uuid=jn(),this.name="",this.source=new Hl(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Re(0,0),this.repeat=new Re(1,1),this.center=new Re(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new et,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(To).x}get height(){return this.source.getSize(To).y}get depth(){return this.source.getSize(To).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==xu)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Un:e.x=e.x-Math.floor(e.x);break;case Xi:e.x=e.x<0?0:1;break;case qa:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Un:e.y=e.y-Math.floor(e.y);break;case Xi:e.y=e.y<0?0:1;break;case qa:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Wt.DEFAULT_IMAGE=null;Wt.DEFAULT_MAPPING=xu;Wt.DEFAULT_ANISOTROPY=1;class lt{constructor(e=0,t=0,n=0,s=1){lt.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r;const l=e.elements,c=l[0],h=l[4],f=l[8],u=l[1],p=l[5],g=l[9],b=l[2],m=l[6],d=l[10];if(Math.abs(h-u)<.01&&Math.abs(f-b)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+u)<.1&&Math.abs(f+b)<.1&&Math.abs(g+m)<.1&&Math.abs(c+p+d-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const _=(c+1)/2,x=(p+1)/2,S=(d+1)/2,w=(h+u)/4,E=(f+b)/4,T=(g+m)/4;return _>x&&_>S?_<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(_),s=w/n,r=E/n):x>S?x<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(x),n=w/s,r=T/s):S<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(S),n=E/r,s=T/r),this.set(n,s,r,t),this}let v=Math.sqrt((m-g)*(m-g)+(f-b)*(f-b)+(u-h)*(u-h));return Math.abs(v)<.001&&(v=1),this.x=(m-g)/v,this.y=(f-b)/v,this.z=(u-h)/v,this.w=Math.acos((c+p+d-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=nt(this.x,e.x,t.x),this.y=nt(this.y,e.y,t.y),this.z=nt(this.z,e.z,t.z),this.w=nt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=nt(this.x,e,t),this.y=nt(this.y,e,t),this.z=nt(this.z,e,t),this.w=nt(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(nt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class em extends cr{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:zt,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new lt(0,0,e,t),this.scissorTest=!1,this.viewport=new lt(0,0,e,t);const s={width:e,height:t,depth:n.depth},r=new Wt(s);this.textures=[];const a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){const t={minFilter:zt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const s=Object.assign({},e.textures[t].image);this.textures[t].source=new Hl(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Pi extends em{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class Lu extends Wt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Jt,this.minFilter=Jt,this.wrapR=Xi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class tm extends Wt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Jt,this.minFilter=Jt,this.wrapR=Xi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Li{constructor(e=new F(1/0,1/0,1/0),t=new F(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Nn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Nn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=Nn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Nn):Nn.fromBufferAttribute(r,a),Nn.applyMatrix4(e.matrixWorld),this.expandByPoint(Nn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),na.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),na.copy(n.boundingBox)),na.applyMatrix4(e.matrixWorld),this.union(na)}const s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Nn),Nn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(mr),ia.subVectors(this.max,mr),Ss.subVectors(e.a,mr),ws.subVectors(e.b,mr),Es.subVectors(e.c,mr),Ui.subVectors(ws,Ss),Ni.subVectors(Es,ws),ns.subVectors(Ss,Es);let t=[0,-Ui.z,Ui.y,0,-Ni.z,Ni.y,0,-ns.z,ns.y,Ui.z,0,-Ui.x,Ni.z,0,-Ni.x,ns.z,0,-ns.x,-Ui.y,Ui.x,0,-Ni.y,Ni.x,0,-ns.y,ns.x,0];return!Ao(t,Ss,ws,Es,ia)||(t=[1,0,0,0,1,0,0,0,1],!Ao(t,Ss,ws,Es,ia))?!1:(sa.crossVectors(Ui,Ni),t=[sa.x,sa.y,sa.z],Ao(t,Ss,ws,Es,ia))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Nn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Nn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(di[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),di[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),di[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),di[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),di[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),di[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),di[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),di[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(di),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}}const di=[new F,new F,new F,new F,new F,new F,new F,new F],Nn=new F,na=new Li,Ss=new F,ws=new F,Es=new F,Ui=new F,Ni=new F,ns=new F,mr=new F,ia=new F,sa=new F,is=new F;function Ao(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){is.fromArray(i,r);const o=s.x*Math.abs(is.x)+s.y*Math.abs(is.y)+s.z*Math.abs(is.z),l=e.dot(is),c=t.dot(is),h=n.dot(is);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const nm=new Li,gr=new F,Ro=new F;class xn{constructor(e=new F,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):nm.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;gr.subVectors(e,this.center);const t=gr.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(gr,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ro.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(gr.copy(e.center).add(Ro)),this.expandByPoint(gr.copy(e.center).sub(Ro))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}}const pi=new F,Co=new F,ra=new F,ki=new F,Po=new F,aa=new F,Lo=new F;class ho{constructor(e=new F,t=new F(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,pi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=pi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(pi.copy(this.origin).addScaledVector(this.direction,t),pi.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Co.copy(e).add(t).multiplyScalar(.5),ra.copy(t).sub(e).normalize(),ki.copy(this.origin).sub(Co);const r=e.distanceTo(t)*.5,a=-this.direction.dot(ra),o=ki.dot(this.direction),l=-ki.dot(ra),c=ki.lengthSq(),h=Math.abs(1-a*a);let f,u,p,g;if(h>0)if(f=a*l-o,u=a*o-l,g=r*h,f>=0)if(u>=-g)if(u<=g){const b=1/h;f*=b,u*=b,p=f*(f+a*u+2*o)+u*(a*f+u+2*l)+c}else u=r,f=Math.max(0,-(a*u+o)),p=-f*f+u*(u+2*l)+c;else u=-r,f=Math.max(0,-(a*u+o)),p=-f*f+u*(u+2*l)+c;else u<=-g?(f=Math.max(0,-(-a*r+o)),u=f>0?-r:Math.min(Math.max(-r,-l),r),p=-f*f+u*(u+2*l)+c):u<=g?(f=0,u=Math.min(Math.max(-r,-l),r),p=u*(u+2*l)+c):(f=Math.max(0,-(a*r+o)),u=f>0?r:Math.min(Math.max(-r,-l),r),p=-f*f+u*(u+2*l)+c);else u=a>0?-r:r,f=Math.max(0,-(a*u+o)),p=-f*f+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(Co).addScaledVector(ra,u),p}intersectSphere(e,t){pi.subVectors(e.center,this.origin);const n=pi.dot(this.direction),s=pi.dot(pi)-n*n,r=e.radius*e.radius;if(s>r)return null;const a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,f=1/this.direction.z,u=this.origin;return c>=0?(n=(e.min.x-u.x)*c,s=(e.max.x-u.x)*c):(n=(e.max.x-u.x)*c,s=(e.min.x-u.x)*c),h>=0?(r=(e.min.y-u.y)*h,a=(e.max.y-u.y)*h):(r=(e.max.y-u.y)*h,a=(e.min.y-u.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),f>=0?(o=(e.min.z-u.z)*f,l=(e.max.z-u.z)*f):(o=(e.max.z-u.z)*f,l=(e.min.z-u.z)*f),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,pi)!==null}intersectTriangle(e,t,n,s,r){Po.subVectors(t,e),aa.subVectors(n,e),Lo.crossVectors(Po,aa);let a=this.direction.dot(Lo),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;ki.subVectors(this.origin,e);const l=o*this.direction.dot(aa.crossVectors(ki,aa));if(l<0)return null;const c=o*this.direction.dot(Po.cross(ki));if(c<0||l+c>a)return null;const h=-o*ki.dot(Lo);return h<0?null:this.at(h/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class We{constructor(e,t,n,s,r,a,o,l,c,h,f,u,p,g,b,m){We.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c,h,f,u,p,g,b,m)}set(e,t,n,s,r,a,o,l,c,h,f,u,p,g,b,m){const d=this.elements;return d[0]=e,d[4]=t,d[8]=n,d[12]=s,d[1]=r,d[5]=a,d[9]=o,d[13]=l,d[2]=c,d[6]=h,d[10]=f,d[14]=u,d[3]=p,d[7]=g,d[11]=b,d[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new We().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,n=e.elements,s=1/Ts.setFromMatrixColumn(e,0).length(),r=1/Ts.setFromMatrixColumn(e,1).length(),a=1/Ts.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),f=Math.sin(r);if(e.order==="XYZ"){const u=a*h,p=a*f,g=o*h,b=o*f;t[0]=l*h,t[4]=-l*f,t[8]=c,t[1]=p+g*c,t[5]=u-b*c,t[9]=-o*l,t[2]=b-u*c,t[6]=g+p*c,t[10]=a*l}else if(e.order==="YXZ"){const u=l*h,p=l*f,g=c*h,b=c*f;t[0]=u+b*o,t[4]=g*o-p,t[8]=a*c,t[1]=a*f,t[5]=a*h,t[9]=-o,t[2]=p*o-g,t[6]=b+u*o,t[10]=a*l}else if(e.order==="ZXY"){const u=l*h,p=l*f,g=c*h,b=c*f;t[0]=u-b*o,t[4]=-a*f,t[8]=g+p*o,t[1]=p+g*o,t[5]=a*h,t[9]=b-u*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){const u=a*h,p=a*f,g=o*h,b=o*f;t[0]=l*h,t[4]=g*c-p,t[8]=u*c+b,t[1]=l*f,t[5]=b*c+u,t[9]=p*c-g,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){const u=a*l,p=a*c,g=o*l,b=o*c;t[0]=l*h,t[4]=b-u*f,t[8]=g*f+p,t[1]=f,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=p*f+g,t[10]=u-b*f}else if(e.order==="XZY"){const u=a*l,p=a*c,g=o*l,b=o*c;t[0]=l*h,t[4]=-f,t[8]=c*h,t[1]=u*f+b,t[5]=a*h,t[9]=p*f-g,t[2]=g*f-p,t[6]=o*h,t[10]=b*f+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(im,e,sm)}lookAt(e,t,n){const s=this.elements;return Mn.subVectors(e,t),Mn.lengthSq()===0&&(Mn.z=1),Mn.normalize(),Fi.crossVectors(n,Mn),Fi.lengthSq()===0&&(Math.abs(n.z)===1?Mn.x+=1e-4:Mn.z+=1e-4,Mn.normalize(),Fi.crossVectors(n,Mn)),Fi.normalize(),oa.crossVectors(Mn,Fi),s[0]=Fi.x,s[4]=oa.x,s[8]=Mn.x,s[1]=Fi.y,s[5]=oa.y,s[9]=Mn.y,s[2]=Fi.z,s[6]=oa.z,s[10]=Mn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],f=n[5],u=n[9],p=n[13],g=n[2],b=n[6],m=n[10],d=n[14],v=n[3],_=n[7],x=n[11],S=n[15],w=s[0],E=s[4],T=s[8],M=s[12],y=s[1],A=s[5],R=s[9],C=s[13],N=s[2],k=s[6],D=s[10],O=s[14],I=s[3],W=s[7],q=s[11],X=s[15];return r[0]=a*w+o*y+l*N+c*I,r[4]=a*E+o*A+l*k+c*W,r[8]=a*T+o*R+l*D+c*q,r[12]=a*M+o*C+l*O+c*X,r[1]=h*w+f*y+u*N+p*I,r[5]=h*E+f*A+u*k+p*W,r[9]=h*T+f*R+u*D+p*q,r[13]=h*M+f*C+u*O+p*X,r[2]=g*w+b*y+m*N+d*I,r[6]=g*E+b*A+m*k+d*W,r[10]=g*T+b*R+m*D+d*q,r[14]=g*M+b*C+m*O+d*X,r[3]=v*w+_*y+x*N+S*I,r[7]=v*E+_*A+x*k+S*W,r[11]=v*T+_*R+x*D+S*q,r[15]=v*M+_*C+x*O+S*X,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],f=e[6],u=e[10],p=e[14],g=e[3],b=e[7],m=e[11],d=e[15];return g*(+r*l*f-s*c*f-r*o*u+n*c*u+s*o*p-n*l*p)+b*(+t*l*p-t*c*u+r*a*u-s*a*p+s*c*h-r*l*h)+m*(+t*c*f-t*o*p-r*a*f+n*a*p+r*o*h-n*c*h)+d*(-s*o*h-t*l*f+t*o*u+s*a*f-n*a*u+n*l*h)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],f=e[9],u=e[10],p=e[11],g=e[12],b=e[13],m=e[14],d=e[15],v=f*m*c-b*u*c+b*l*p-o*m*p-f*l*d+o*u*d,_=g*u*c-h*m*c-g*l*p+a*m*p+h*l*d-a*u*d,x=h*b*c-g*f*c+g*o*p-a*b*p-h*o*d+a*f*d,S=g*f*l-h*b*l-g*o*u+a*b*u+h*o*m-a*f*m,w=t*v+n*_+s*x+r*S;if(w===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const E=1/w;return e[0]=v*E,e[1]=(b*u*r-f*m*r-b*s*p+n*m*p+f*s*d-n*u*d)*E,e[2]=(o*m*r-b*l*r+b*s*c-n*m*c-o*s*d+n*l*d)*E,e[3]=(f*l*r-o*u*r-f*s*c+n*u*c+o*s*p-n*l*p)*E,e[4]=_*E,e[5]=(h*m*r-g*u*r+g*s*p-t*m*p-h*s*d+t*u*d)*E,e[6]=(g*l*r-a*m*r-g*s*c+t*m*c+a*s*d-t*l*d)*E,e[7]=(a*u*r-h*l*r+h*s*c-t*u*c-a*s*p+t*l*p)*E,e[8]=x*E,e[9]=(g*f*r-h*b*r-g*n*p+t*b*p+h*n*d-t*f*d)*E,e[10]=(a*b*r-g*o*r+g*n*c-t*b*c-a*n*d+t*o*d)*E,e[11]=(h*o*r-a*f*r-h*n*c+t*f*c+a*n*p-t*o*p)*E,e[12]=S*E,e[13]=(h*b*s-g*f*s+g*n*u-t*b*u-h*n*m+t*f*m)*E,e[14]=(g*o*s-a*b*s-g*n*l+t*b*l+a*n*m-t*o*m)*E,e[15]=(a*f*s-h*o*s+h*n*l-t*f*l-a*n*u+t*o*u)*E,this}scale(e){const t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,l=e.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){const s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,h=a+a,f=o+o,u=r*c,p=r*h,g=r*f,b=a*h,m=a*f,d=o*f,v=l*c,_=l*h,x=l*f,S=n.x,w=n.y,E=n.z;return s[0]=(1-(b+d))*S,s[1]=(p+x)*S,s[2]=(g-_)*S,s[3]=0,s[4]=(p-x)*w,s[5]=(1-(u+d))*w,s[6]=(m+v)*w,s[7]=0,s[8]=(g+_)*E,s[9]=(m-v)*E,s[10]=(1-(u+b))*E,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){const s=this.elements;let r=Ts.set(s[0],s[1],s[2]).length();const a=Ts.set(s[4],s[5],s[6]).length(),o=Ts.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],kn.copy(this);const c=1/r,h=1/a,f=1/o;return kn.elements[0]*=c,kn.elements[1]*=c,kn.elements[2]*=c,kn.elements[4]*=h,kn.elements[5]*=h,kn.elements[6]*=h,kn.elements[8]*=f,kn.elements[9]*=f,kn.elements[10]*=f,t.setFromRotationMatrix(kn),n.x=r,n.y=a,n.z=o,this}makePerspective(e,t,n,s,r,a,o=ai,l=!1){const c=this.elements,h=2*r/(t-e),f=2*r/(n-s),u=(t+e)/(t-e),p=(n+s)/(n-s);let g,b;if(l)g=r/(a-r),b=a*r/(a-r);else if(o===ai)g=-(a+r)/(a-r),b=-2*a*r/(a-r);else if(o===$a)g=-a/(a-r),b=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=f,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=b,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=ai,l=!1){const c=this.elements,h=2/(t-e),f=2/(n-s),u=-(t+e)/(t-e),p=-(n+s)/(n-s);let g,b;if(l)g=1/(a-r),b=a/(a-r);else if(o===ai)g=-2/(a-r),b=-(a+r)/(a-r);else if(o===$a)g=-1/(a-r),b=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=f,c[9]=0,c[13]=p,c[2]=0,c[6]=0,c[10]=g,c[14]=b,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}}const Ts=new F,kn=new We,im=new F(0,0,0),sm=new F(1,1,1),Fi=new F,oa=new F,Mn=new F,Uh=new We,Nh=new Yt;class Yn{constructor(e=0,t=0,n=0,s=Yn.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],f=s[2],u=s[6],p=s[10];switch(t){case"XYZ":this._y=Math.asin(nt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-nt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(nt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-f,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-nt(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(u,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(nt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-nt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Uh.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Uh,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Nh.setFromEuler(this),this.setFromQuaternion(Nh,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Yn.DEFAULT_ORDER="XYZ";class Du{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let rm=0;const kh=new F,As=new Yt,mi=new We,ca=new F,br=new F,am=new F,om=new Yt,Fh=new F(1,0,0),Oh=new F(0,1,0),zh=new F(0,0,1),Bh={type:"added"},cm={type:"removed"},Rs={type:"childadded",child:null},Do={type:"childremoved",child:null};class St extends cr{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:rm++}),this.uuid=jn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=St.DEFAULT_UP.clone();const e=new F,t=new Yn,n=new Yt,s=new F(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new We},normalMatrix:{value:new et}}),this.matrix=new We,this.matrixWorld=new We,this.matrixAutoUpdate=St.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=St.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Du,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return As.setFromAxisAngle(e,t),this.quaternion.multiply(As),this}rotateOnWorldAxis(e,t){return As.setFromAxisAngle(e,t),this.quaternion.premultiply(As),this}rotateX(e){return this.rotateOnAxis(Fh,e)}rotateY(e){return this.rotateOnAxis(Oh,e)}rotateZ(e){return this.rotateOnAxis(zh,e)}translateOnAxis(e,t){return kh.copy(e).applyQuaternion(this.quaternion),this.position.add(kh.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Fh,e)}translateY(e){return this.translateOnAxis(Oh,e)}translateZ(e){return this.translateOnAxis(zh,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(mi.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?ca.copy(e):ca.set(e,t,n);const s=this.parent;this.updateWorldMatrix(!0,!1),br.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?mi.lookAt(br,ca,this.up):mi.lookAt(ca,br,this.up),this.quaternion.setFromRotationMatrix(mi),s&&(mi.extractRotation(s.matrixWorld),As.setFromRotationMatrix(mi),this.quaternion.premultiply(As.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Bh),Rs.child=e,this.dispatchEvent(Rs),Rs.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(cm),Do.child=e,this.dispatchEvent(Do),Do.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),mi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),mi.multiply(e.parent.matrixWorld)),e.applyMatrix4(mi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Bh),Rs.child=e,this.dispatchEvent(Rs),Rs.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){const a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(br,e,am),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(br,om,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){const n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const f=l[c];r(e.shapes,f)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){const o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),f=a(e.shapes),u=a(e.skeletons),p=a(e.animations),g=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),f.length>0&&(n.shapes=f),u.length>0&&(n.skeletons=u),p.length>0&&(n.animations=p),g.length>0&&(n.nodes=g)}return n.object=s,n;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const s=e.children[n];this.add(s.clone())}return this}}St.DEFAULT_UP=new F(0,1,0);St.DEFAULT_MATRIX_AUTO_UPDATE=!0;St.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Fn=new F,gi=new F,Io=new F,bi=new F,Cs=new F,Ps=new F,Hh=new F,Uo=new F,No=new F,ko=new F,Fo=new lt,Oo=new lt,zo=new lt;class Hn{constructor(e=new F,t=new F,n=new F){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Fn.subVectors(e,t),s.cross(Fn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){Fn.subVectors(s,t),gi.subVectors(n,t),Io.subVectors(e,t);const a=Fn.dot(Fn),o=Fn.dot(gi),l=Fn.dot(Io),c=gi.dot(gi),h=gi.dot(Io),f=a*c-o*o;if(f===0)return r.set(0,0,0),null;const u=1/f,p=(c*l-o*h)*u,g=(a*h-o*l)*u;return r.set(1-p-g,g,p)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,bi)===null?!1:bi.x>=0&&bi.y>=0&&bi.x+bi.y<=1}static getInterpolation(e,t,n,s,r,a,o,l){return this.getBarycoord(e,t,n,s,bi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,bi.x),l.addScaledVector(a,bi.y),l.addScaledVector(o,bi.z),l)}static getInterpolatedAttribute(e,t,n,s,r,a){return Fo.setScalar(0),Oo.setScalar(0),zo.setScalar(0),Fo.fromBufferAttribute(e,t),Oo.fromBufferAttribute(e,n),zo.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Fo,r.x),a.addScaledVector(Oo,r.y),a.addScaledVector(zo,r.z),a}static isFrontFacing(e,t,n,s){return Fn.subVectors(n,t),gi.subVectors(e,t),Fn.cross(gi).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Fn.subVectors(this.c,this.b),gi.subVectors(this.a,this.b),Fn.cross(gi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return Hn.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return Hn.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return Hn.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return Hn.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return Hn.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,s=this.b,r=this.c;let a,o;Cs.subVectors(s,n),Ps.subVectors(r,n),Uo.subVectors(e,n);const l=Cs.dot(Uo),c=Ps.dot(Uo);if(l<=0&&c<=0)return t.copy(n);No.subVectors(e,s);const h=Cs.dot(No),f=Ps.dot(No);if(h>=0&&f<=h)return t.copy(s);const u=l*f-h*c;if(u<=0&&l>=0&&h<=0)return a=l/(l-h),t.copy(n).addScaledVector(Cs,a);ko.subVectors(e,r);const p=Cs.dot(ko),g=Ps.dot(ko);if(g>=0&&p<=g)return t.copy(r);const b=p*c-l*g;if(b<=0&&c>=0&&g<=0)return o=c/(c-g),t.copy(n).addScaledVector(Ps,o);const m=h*g-p*f;if(m<=0&&f-h>=0&&p-g>=0)return Hh.subVectors(r,s),o=(f-h)/(f-h+(p-g)),t.copy(s).addScaledVector(Hh,o);const d=1/(m+b+u);return a=b*d,o=u*d,t.copy(n).addScaledVector(Cs,a).addScaledVector(Ps,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const Iu={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Oi={h:0,s:0,l:0},la={h:0,s:0,l:0};function Bo(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}class Ce{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Pt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ct.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=ct.workingColorSpace){return this.r=e,this.g=t,this.b=n,ct.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=ct.workingColorSpace){if(e=Bl(e,1),t=nt(t,0,1),n=nt(n,0,1),t===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=Bo(a,r,e+1/3),this.g=Bo(a,r,e),this.b=Bo(a,r,e-1/3)}return ct.colorSpaceToWorking(this,s),this}setStyle(e,t=Pt){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Pt){const n=Iu[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ai(e.r),this.g=Ai(e.g),this.b=Ai(e.b),this}copyLinearToSRGB(e){return this.r=qs(e.r),this.g=qs(e.g),this.b=qs(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Pt){return ct.workingToColorSpace(Qt.copy(this),e),Math.round(nt(Qt.r*255,0,255))*65536+Math.round(nt(Qt.g*255,0,255))*256+Math.round(nt(Qt.b*255,0,255))}getHexString(e=Pt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ct.workingColorSpace){ct.workingToColorSpace(Qt.copy(this),t);const n=Qt.r,s=Qt.g,r=Qt.b,a=Math.max(n,s,r),o=Math.min(n,s,r);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const f=a-o;switch(c=h<=.5?f/(a+o):f/(2-a-o),a){case n:l=(s-r)/f+(s<r?6:0);break;case s:l=(r-n)/f+2;break;case r:l=(n-s)/f+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=ct.workingColorSpace){return ct.workingToColorSpace(Qt.copy(this),t),e.r=Qt.r,e.g=Qt.g,e.b=Qt.b,e}getStyle(e=Pt){ct.workingToColorSpace(Qt.copy(this),e);const t=Qt.r,n=Qt.g,s=Qt.b;return e!==Pt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Oi),this.setHSL(Oi.h+e,Oi.s+t,Oi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Oi),e.getHSL(la);const n=Ur(Oi.h,la.h,t),s=Ur(Oi.s,la.s,t),r=Ur(Oi.l,la.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Qt=new Ce;Ce.NAMES=Iu;let lm=0;class qn extends cr{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:lm++}),this.uuid=jn(),this.name="",this.type="Material",this.blending=js,this.side=li,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Tc,this.blendDst=Ac,this.blendEquation=ds,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ce(0,0,0),this.blendAlpha=0,this.depthFunc=Zs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ah,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ys,this.stencilZFail=ys,this.stencilZPass=ys,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==js&&(n.blending=this.blending),this.side!==li&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Tc&&(n.blendSrc=this.blendSrc),this.blendDst!==Ac&&(n.blendDst=this.blendDst),this.blendEquation!==ds&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Zs&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Ah&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==ys&&(n.stencilFail=this.stencilFail),this.stencilZFail!==ys&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==ys&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(t){const r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}class Ei extends qn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ce(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Yn,this.combine=Dl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const Si=hm();function hm(){const i=new ArrayBuffer(4),e=new Float32Array(i),t=new Uint32Array(i),n=new Uint32Array(512),s=new Uint32Array(512);for(let l=0;l<256;++l){const c=l-127;c<-27?(n[l]=0,n[l|256]=32768,s[l]=24,s[l|256]=24):c<-14?(n[l]=1024>>-c-14,n[l|256]=1024>>-c-14|32768,s[l]=-c-1,s[l|256]=-c-1):c<=15?(n[l]=c+15<<10,n[l|256]=c+15<<10|32768,s[l]=13,s[l|256]=13):c<128?(n[l]=31744,n[l|256]=64512,s[l]=24,s[l|256]=24):(n[l]=31744,n[l|256]=64512,s[l]=13,s[l|256]=13)}const r=new Uint32Array(2048),a=new Uint32Array(64),o=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,h=0;for(;(c&8388608)===0;)c<<=1,h-=8388608;c&=-8388609,h+=947912704,r[l]=c|h}for(let l=1024;l<2048;++l)r[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)a[l]=l<<23;a[31]=1199570944,a[32]=2147483648;for(let l=33;l<63;++l)a[l]=2147483648+(l-32<<23);a[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(o[l]=1024);return{floatView:e,uint32View:t,baseTable:n,shiftTable:s,mantissaTable:r,exponentTable:a,offsetTable:o}}function fm(i){Math.abs(i)>65504&&console.warn("THREE.DataUtils.toHalfFloat(): Value out of range."),i=nt(i,-65504,65504),Si.floatView[0]=i;const e=Si.uint32View[0],t=e>>23&511;return Si.baseTable[t]+((e&8388607)>>Si.shiftTable[t])}function um(i){const e=i>>10;return Si.uint32View[0]=Si.mantissaTable[Si.offsetTable[e]+(i&1023)]+Si.exponentTable[e],Si.floatView[0]}class Vh{static toHalfFloat(e){return fm(e)}static fromHalfFloat(e){return um(e)}}const Bt=new F,ha=new Re;let dm=0;class Rt{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:dm++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=fl,this.updateRanges=[],this.gpuType=Gn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)ha.fromBufferAttribute(this,t),ha.applyMatrix3(e),this.setXY(t,ha.x,ha.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Bt.fromBufferAttribute(this,t),Bt.applyMatrix3(e),this.setXYZ(t,Bt.x,Bt.y,Bt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Bt.fromBufferAttribute(this,t),Bt.applyMatrix4(e),this.setXYZ(t,Bt.x,Bt.y,Bt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Bt.fromBufferAttribute(this,t),Bt.applyNormalMatrix(e),this.setXYZ(t,Bt.x,Bt.y,Bt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Bt.fromBufferAttribute(this,t),Bt.transformDirection(e),this.setXYZ(t,Bt.x,Bt.y,Bt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Bn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=bt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Bn(t,this.array)),t}setX(e,t){return this.normalized&&(t=bt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Bn(t,this.array)),t}setY(e,t){return this.normalized&&(t=bt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Bn(t,this.array)),t}setZ(e,t){return this.normalized&&(t=bt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Bn(t,this.array)),t}setW(e,t){return this.normalized&&(t=bt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=bt(t,this.array),n=bt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=bt(t,this.array),n=bt(n,this.array),s=bt(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=bt(t,this.array),n=bt(n,this.array),s=bt(s,this.array),r=bt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==fl&&(e.usage=this.usage),e}}class Vl extends Rt{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class Uu extends Rt{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class Ye extends Rt{constructor(e,t,n){super(new Float32Array(e),t,n)}}let pm=0;const Pn=new We,Ho=new St,Ls=new F,Sn=new Li,vr=new Li,qt=new F;class ot extends cr{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:pm++}),this.uuid=jn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Pu(e)?Uu:Vl)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new et().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Pn.makeRotationFromQuaternion(e),this.applyMatrix4(Pn),this}rotateX(e){return Pn.makeRotationX(e),this.applyMatrix4(Pn),this}rotateY(e){return Pn.makeRotationY(e),this.applyMatrix4(Pn),this}rotateZ(e){return Pn.makeRotationZ(e),this.applyMatrix4(Pn),this}translate(e,t,n){return Pn.makeTranslation(e,t,n),this.applyMatrix4(Pn),this}scale(e,t,n){return Pn.makeScale(e,t,n),this.applyMatrix4(Pn),this}lookAt(e){return Ho.lookAt(e),Ho.updateMatrix(),this.applyMatrix4(Ho.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ls).negate(),this.translate(Ls.x,Ls.y,Ls.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let s=0,r=e.length;s<r;s++){const a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Ye(n,3))}else{const n=Math.min(e.length,t.count);for(let s=0;s<n;s++){const r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Li);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new F(-1/0,-1/0,-1/0),new F(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){const r=t[n];Sn.setFromBufferAttribute(r),this.morphTargetsRelative?(qt.addVectors(this.boundingBox.min,Sn.min),this.boundingBox.expandByPoint(qt),qt.addVectors(this.boundingBox.max,Sn.max),this.boundingBox.expandByPoint(qt)):(this.boundingBox.expandByPoint(Sn.min),this.boundingBox.expandByPoint(Sn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new xn);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new F,1/0);return}if(e){const n=this.boundingSphere.center;if(Sn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){const o=t[r];vr.setFromBufferAttribute(o),this.morphTargetsRelative?(qt.addVectors(Sn.min,vr.min),Sn.expandByPoint(qt),qt.addVectors(Sn.max,vr.max),Sn.expandByPoint(qt)):(Sn.expandByPoint(vr.min),Sn.expandByPoint(vr.max))}Sn.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)qt.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(qt));if(t)for(let r=0,a=t.length;r<a;r++){const o=t[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)qt.fromBufferAttribute(o,c),l&&(Ls.fromBufferAttribute(e,c),qt.add(Ls)),s=Math.max(s,n.distanceToSquared(qt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Rt(new Float32Array(4*n.count),4));const a=this.getAttribute("tangent"),o=[],l=[];for(let T=0;T<n.count;T++)o[T]=new F,l[T]=new F;const c=new F,h=new F,f=new F,u=new Re,p=new Re,g=new Re,b=new F,m=new F;function d(T,M,y){c.fromBufferAttribute(n,T),h.fromBufferAttribute(n,M),f.fromBufferAttribute(n,y),u.fromBufferAttribute(r,T),p.fromBufferAttribute(r,M),g.fromBufferAttribute(r,y),h.sub(c),f.sub(c),p.sub(u),g.sub(u);const A=1/(p.x*g.y-g.x*p.y);isFinite(A)&&(b.copy(h).multiplyScalar(g.y).addScaledVector(f,-p.y).multiplyScalar(A),m.copy(f).multiplyScalar(p.x).addScaledVector(h,-g.x).multiplyScalar(A),o[T].add(b),o[M].add(b),o[y].add(b),l[T].add(m),l[M].add(m),l[y].add(m))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let T=0,M=v.length;T<M;++T){const y=v[T],A=y.start,R=y.count;for(let C=A,N=A+R;C<N;C+=3)d(e.getX(C+0),e.getX(C+1),e.getX(C+2))}const _=new F,x=new F,S=new F,w=new F;function E(T){S.fromBufferAttribute(s,T),w.copy(S);const M=o[T];_.copy(M),_.sub(S.multiplyScalar(S.dot(M))).normalize(),x.crossVectors(w,M);const A=x.dot(l[T])<0?-1:1;a.setXYZW(T,_.x,_.y,_.z,A)}for(let T=0,M=v.length;T<M;++T){const y=v[T],A=y.start,R=y.count;for(let C=A,N=A+R;C<N;C+=3)E(e.getX(C+0)),E(e.getX(C+1)),E(e.getX(C+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Rt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,p=n.count;u<p;u++)n.setXYZ(u,0,0,0);const s=new F,r=new F,a=new F,o=new F,l=new F,c=new F,h=new F,f=new F;if(e)for(let u=0,p=e.count;u<p;u+=3){const g=e.getX(u+0),b=e.getX(u+1),m=e.getX(u+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,b),a.fromBufferAttribute(t,m),h.subVectors(a,r),f.subVectors(s,r),h.cross(f),o.fromBufferAttribute(n,g),l.fromBufferAttribute(n,b),c.fromBufferAttribute(n,m),o.add(h),l.add(h),c.add(h),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(b,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let u=0,p=t.count;u<p;u+=3)s.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),a.fromBufferAttribute(t,u+2),h.subVectors(a,r),f.subVectors(s,r),h.cross(f),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)qt.fromBufferAttribute(e,t),qt.normalize(),e.setXYZ(t,qt.x,qt.y,qt.z)}toNonIndexed(){function e(o,l){const c=o.array,h=o.itemSize,f=o.normalized,u=new c.constructor(l.length*h);let p=0,g=0;for(let b=0,m=l.length;b<m;b++){o.isInterleavedBufferAttribute?p=l[b]*o.data.stride+o.offset:p=l[b]*h;for(let d=0;d<h;d++)u[g++]=c[p++]}return new Rt(u,h,f)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new ot,n=this.index.array,s=this.attributes;for(const o in s){const l=s[o],c=e(l,n);t.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let h=0,f=c.length;h<f;h++){const u=c[h],p=e(u,n);l.push(p)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const l in n){const c=n[l];e.data.attributes[l]=c.toJSON(e.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let f=0,u=c.length;f<u;f++){const p=c[f];h.push(p.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone());const s=e.attributes;for(const c in s){const h=s[c];this.setAttribute(c,h.clone(t))}const r=e.morphAttributes;for(const c in r){const h=[],f=r[c];for(let u=0,p=f.length;u<p;u++)h.push(f[u].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let c=0,h=a.length;c<h;c++){const f=a[c];this.addGroup(f.start,f.count,f.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Gh=new We,ss=new ho,fa=new xn,Wh=new F,ua=new F,da=new F,pa=new F,Vo=new F,ma=new F,Xh=new F,ga=new F;class ft extends St{constructor(e=new ot,t=new Ei){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){const n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);const o=this.morphTargetInfluences;if(r&&o){ma.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=o[l],f=r[l];h!==0&&(Vo.fromBufferAttribute(f,e),a?ma.addScaledVector(Vo,h):ma.addScaledVector(Vo.sub(t),h))}t.add(ma)}return t}raycast(e,t){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),fa.copy(n.boundingSphere),fa.applyMatrix4(r),ss.copy(e.ray).recast(e.near),!(fa.containsPoint(ss.origin)===!1&&(ss.intersectSphere(fa,Wh)===null||ss.origin.distanceToSquared(Wh)>(e.far-e.near)**2))&&(Gh.copy(r).invert(),ss.copy(e.ray).applyMatrix4(Gh),!(n.boundingBox!==null&&ss.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,ss)))}_computeIntersections(e,t,n){let s;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,f=r.attributes.normal,u=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,b=u.length;g<b;g++){const m=u[g],d=a[m.materialIndex],v=Math.max(m.start,p.start),_=Math.min(o.count,Math.min(m.start+m.count,p.start+p.count));for(let x=v,S=_;x<S;x+=3){const w=o.getX(x),E=o.getX(x+1),T=o.getX(x+2);s=ba(this,d,e,n,c,h,f,w,E,T),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{const g=Math.max(0,p.start),b=Math.min(o.count,p.start+p.count);for(let m=g,d=b;m<d;m+=3){const v=o.getX(m),_=o.getX(m+1),x=o.getX(m+2);s=ba(this,a,e,n,c,h,f,v,_,x),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let g=0,b=u.length;g<b;g++){const m=u[g],d=a[m.materialIndex],v=Math.max(m.start,p.start),_=Math.min(l.count,Math.min(m.start+m.count,p.start+p.count));for(let x=v,S=_;x<S;x+=3){const w=x,E=x+1,T=x+2;s=ba(this,d,e,n,c,h,f,w,E,T),s&&(s.faceIndex=Math.floor(x/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{const g=Math.max(0,p.start),b=Math.min(l.count,p.start+p.count);for(let m=g,d=b;m<d;m+=3){const v=m,_=m+1,x=m+2;s=ba(this,a,e,n,c,h,f,v,_,x),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}}function mm(i,e,t,n,s,r,a,o){let l;if(e.side===dn?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,e.side===li,o),l===null)return null;ga.copy(o),ga.applyMatrix4(i.matrixWorld);const c=t.ray.origin.distanceTo(ga);return c<t.near||c>t.far?null:{distance:c,point:ga.clone(),object:i}}function ba(i,e,t,n,s,r,a,o,l,c){i.getVertexPosition(o,ua),i.getVertexPosition(l,da),i.getVertexPosition(c,pa);const h=mm(i,e,t,n,ua,da,pa,Xh);if(h){const f=new F;Hn.getBarycoord(Xh,ua,da,pa,f),s&&(h.uv=Hn.getInterpolatedAttribute(s,o,l,c,f,new Re)),r&&(h.uv1=Hn.getInterpolatedAttribute(r,o,l,c,f,new Re)),a&&(h.normal=Hn.getInterpolatedAttribute(a,o,l,c,f,new F),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const u={a:o,b:l,c,normal:new F,materialIndex:0};Hn.getNormal(ua,da,pa,u.normal),h.face=u,h.barycoord=f}return h}class Kn extends ot{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};const o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],h=[],f=[];let u=0,p=0;g("z","y","x",-1,-1,n,t,e,a,r,0),g("z","y","x",1,-1,n,t,-e,a,r,1),g("x","z","y",1,1,e,n,t,s,a,2),g("x","z","y",1,-1,e,n,-t,s,a,3),g("x","y","z",1,-1,e,t,n,s,r,4),g("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Ye(c,3)),this.setAttribute("normal",new Ye(h,3)),this.setAttribute("uv",new Ye(f,2));function g(b,m,d,v,_,x,S,w,E,T,M){const y=x/E,A=S/T,R=x/2,C=S/2,N=w/2,k=E+1,D=T+1;let O=0,I=0;const W=new F;for(let q=0;q<D;q++){const X=q*A-C;for(let re=0;re<k;re++){const ce=re*y-R;W[b]=ce*v,W[m]=X*_,W[d]=N,c.push(W.x,W.y,W.z),W[b]=0,W[m]=0,W[d]=w>0?1:-1,h.push(W.x,W.y,W.z),f.push(re/E),f.push(1-q/T),O+=1}}for(let q=0;q<T;q++)for(let X=0;X<E;X++){const re=u+X+k*q,ce=u+X+k*(q+1),he=u+(X+1)+k*(q+1),ue=u+(X+1)+k*q;l.push(re,ce,ue),l.push(ce,he,ue),I+=6}o.addGroup(p,I,M),p+=I,u+=O}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Kn(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function nr(i){const e={};for(const t in i){e[t]={};for(const n in i[t]){const s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function ln(i){const e={};for(let t=0;t<i.length;t++){const n=nr(i[t]);for(const s in n)e[s]=n[s]}return e}function gm(i){const e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Nu(i){const e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:ct.workingColorSpace}const Gl={clone:nr,merge:ln};var bm=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,vm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class an extends qn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=bm,this.fragmentShader=vm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=nr(e.uniforms),this.uniformsGroups=gm(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}}class ku extends St{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new We,this.projectionMatrix=new We,this.projectionMatrixInverse=new We,this.coordinateSystem=ai,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const zi=new F,jh=new Re,qh=new Re;class tn extends ku{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=tr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Ir*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return tr*2*Math.atan(Math.tan(Ir*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){zi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(zi.x,zi.y).multiplyScalar(-e/zi.z),zi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(zi.x,zi.y).multiplyScalar(-e/zi.z)}getViewSize(e,t){return this.getViewBounds(e,jh,qh),t.subVectors(qh,jh)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(Ir*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const Ds=-90,Is=1;class xm extends St{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new tn(Ds,Is,e,t);s.layers=this.layers,this.add(s);const r=new tn(Ds,Is,e,t);r.layers=this.layers,this.add(r);const a=new tn(Ds,Is,e,t);a.layers=this.layers,this.add(a);const o=new tn(Ds,Is,e,t);o.layers=this.layers,this.add(o);const l=new tn(Ds,Is,e,t);l.layers=this.layers,this.add(l);const c=new tn(Ds,Is,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,l]=t;for(const c of t)this.remove(c);if(e===ai)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===$a)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,h]=this.children,f=e.getRenderTarget(),u=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;const b=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,a),e.setRenderTarget(n,2,s),e.render(t,o),e.setRenderTarget(n,3,s),e.render(t,l),e.setRenderTarget(n,4,s),e.render(t,c),n.texture.generateMipmaps=b,e.setRenderTarget(n,5,s),e.render(t,h),e.setRenderTarget(f,u,p),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class Fu extends Wt{constructor(e=[],t=Qs,n,s,r,a,o,l,c,h){super(e,t,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class _m extends Pi{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Fu(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Kn(5,5,5),r=new an({name:"CubemapFromEquirect",uniforms:nr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:dn,blending:Yi});r.uniforms.tEquirect.value=t;const a=new ft(s,r),o=t.minFilter;return t.minFilter===fn&&(t.minFilter=zt),new xm(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){const r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}}class Xn extends St{constructor(){super(),this.isGroup=!0,this.type="Group"}}const ym={type:"move"};class Go{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Xn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Xn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new F,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new F),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Xn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new F,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new F),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(const b of e.hand.values()){const m=t.getJointPose(b,n),d=this._getHandJoint(c,b);m!==null&&(d.matrix.fromArray(m.transform.matrix),d.matrix.decompose(d.position,d.rotation,d.scale),d.matrixWorldNeedsUpdate=!0,d.jointRadius=m.radius),d.visible=m!==null}const h=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],u=h.position.distanceTo(f.position),p=.02,g=.005;c.inputState.pinching&&u>p+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&u<=p-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(ym)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new Xn;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}class Wl{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new Ce(e),this.density=t}clone(){return new Wl(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class Mm extends St{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Yn,this.environmentIntensity=1,this.environmentRotation=new Yn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}class Sm{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=fl,this.updateRanges=[],this.version=0,this.uuid=jn()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=jn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=jn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const cn=new F;class Xl{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)cn.fromBufferAttribute(this,t),cn.applyMatrix4(e),this.setXYZ(t,cn.x,cn.y,cn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)cn.fromBufferAttribute(this,t),cn.applyNormalMatrix(e),this.setXYZ(t,cn.x,cn.y,cn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)cn.fromBufferAttribute(this,t),cn.transformDirection(e),this.setXYZ(t,cn.x,cn.y,cn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=Bn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=bt(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=bt(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=bt(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=bt(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=bt(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=Bn(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=Bn(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=Bn(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=Bn(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=bt(t,this.array),n=bt(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=bt(t,this.array),n=bt(n,this.array),s=bt(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=bt(t,this.array),n=bt(n,this.array),s=bt(s,this.array),r=bt(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new Rt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new Xl(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}const Yh=new F,Kh=new lt,$h=new lt,wm=new F,Jh=new We,va=new F,Wo=new xn,Zh=new We,Xo=new ho;class jl extends ft{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Sh,this.bindMatrix=new We,this.bindMatrixInverse=new We,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){const e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Li),this.boundingBox.makeEmpty();const t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,va),this.boundingBox.expandByPoint(va)}computeBoundingSphere(){const e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new xn),this.boundingSphere.makeEmpty();const t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,va),this.boundingSphere.expandByPoint(va)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){const n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Wo.copy(this.boundingSphere),Wo.applyMatrix4(s),e.ray.intersectsSphere(Wo)!==!1&&(Zh.copy(s).invert(),Xo.copy(e.ray).applyMatrix4(Zh),!(this.boundingBox!==null&&Xo.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,Xo)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){const e=new lt,t=this.geometry.attributes.skinWeight;for(let n=0,s=t.count;n<s;n++){e.fromBufferAttribute(t,n);const r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Sh?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===xp?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){const n=this.skeleton,s=this.geometry;Kh.fromBufferAttribute(s.attributes.skinIndex,e),$h.fromBufferAttribute(s.attributes.skinWeight,e),Yh.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let r=0;r<4;r++){const a=$h.getComponent(r);if(a!==0){const o=Kh.getComponent(r);Jh.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),t.addScaledVector(wm.copy(Yh).applyMatrix4(Jh),a)}}return t.applyMatrix4(this.bindMatrixInverse)}}class ql extends St{constructor(){super(),this.isBone=!0,this.type="Bone"}}class Di extends Wt{constructor(e=null,t=1,n=1,s,r,a,o,l,c=Jt,h=Jt,f,u){super(null,a,o,l,c,h,s,r,f,u),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const Qh=new We,Em=new We;class lr{constructor(e=[],t=[]){this.uuid=jn(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){const e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new We)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){const n=new We;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){const n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){const n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){const e=this.bones,t=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,a=e.length;r<a;r++){const o=e[r]?e[r].matrixWorld:Em;Qh.multiplyMatrices(o,t[r]),Qh.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new lr(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);const t=new Float32Array(e*e*4);t.set(this.boneMatrices);const n=new Di(t,e,e,bn,Gn);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){const s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,s=e.bones.length;n<s;n++){const r=e.bones[n];let a=t[r];a===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",r),a=new ql),this.bones.push(a),this.boneInverses.push(new We().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){const e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;const t=this.bones,n=this.boneInverses;for(let s=0,r=t.length;s<r;s++){const a=t[s];e.bones.push(a.uuid);const o=n[s];e.boneInverses.push(o.toArray())}return e}}class Kr extends Rt{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const Us=new We,ef=new We,xa=[],tf=new Li,Tm=new We,xr=new ft,_r=new xn;class Zr extends ft{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Kr(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Tm)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Li),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Us),tf.copy(e.boundingBox).applyMatrix4(Us),this.boundingBox.union(tf)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new xn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Us),_r.copy(e.boundingSphere).applyMatrix4(Us),this.boundingSphere.union(_r)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(e,t){const n=this.matrixWorld,s=this.count;if(xr.geometry=this.geometry,xr.material=this.material,xr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),_r.copy(this.boundingSphere),_r.applyMatrix4(n),e.ray.intersectsSphere(_r)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Us),ef.multiplyMatrices(n,Us),xr.matrixWorld=ef,xr.raycast(e,xa);for(let a=0,o=xa.length;a<o;a++){const l=xa[a];l.instanceId=r,l.object=this,t.push(l)}xa.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Kr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){const n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Di(new Float32Array(s*this.count),s,this.count,lo,Gn));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<n.length;c++)a+=n[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;r[l]=o,r.set(n,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const jo=new F,Am=new F,Rm=new et;class Vi{constructor(e=new F(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const s=jo.subVectors(n,t).cross(Am.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const n=e.delta(jo),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||Rm.getNormalMatrix(e),s=this.coplanarPoint(jo).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const rs=new xn,Cm=new Re(.5,.5),_a=new F;class Yl{constructor(e=new Vi,t=new Vi,n=new Vi,s=new Vi,r=new Vi,a=new Vi){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=ai,n=!1){const s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],f=r[5],u=r[6],p=r[7],g=r[8],b=r[9],m=r[10],d=r[11],v=r[12],_=r[13],x=r[14],S=r[15];if(s[0].setComponents(c-a,p-h,d-g,S-v).normalize(),s[1].setComponents(c+a,p+h,d+g,S+v).normalize(),s[2].setComponents(c+o,p+f,d+b,S+_).normalize(),s[3].setComponents(c-o,p-f,d-b,S-_).normalize(),n)s[4].setComponents(l,u,m,x).normalize(),s[5].setComponents(c-l,p-u,d-m,S-x).normalize();else if(s[4].setComponents(c-l,p-u,d-m,S-x).normalize(),t===ai)s[5].setComponents(c+l,p+u,d+m,S+x).normalize();else if(t===$a)s[5].setComponents(l,u,m,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),rs.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),rs.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(rs)}intersectsSprite(e){rs.center.set(0,0,0);const t=Cm.distanceTo(e.center);return rs.radius=.7071067811865476+t,rs.applyMatrix4(e.matrixWorld),this.intersectsSphere(rs)}intersectsSphere(e){const t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const s=t[n];if(_a.x=s.normal.x>0?e.max.x:e.min.x,_a.y=s.normal.y>0?e.max.y:e.min.y,_a.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(_a)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Kl extends qn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ce(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const Ja=new F,Za=new F,nf=new We,yr=new ho,ya=new xn,qo=new F,sf=new F;class $l extends St{constructor(e=new ot,t=new Kl){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)Ja.fromBufferAttribute(t,s-1),Za.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=Ja.distanceTo(Za);e.setAttribute("lineDistance",new Ye(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){const n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ya.copy(n.boundingSphere),ya.applyMatrix4(s),ya.radius+=r,e.ray.intersectsSphere(ya)===!1)return;nf.copy(s).invert(),yr.copy(e.ray).applyMatrix4(nf);const o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,h=n.index,u=n.attributes.position;if(h!==null){const p=Math.max(0,a.start),g=Math.min(h.count,a.start+a.count);for(let b=p,m=g-1;b<m;b+=c){const d=h.getX(b),v=h.getX(b+1),_=Ma(this,e,yr,l,d,v,b);_&&t.push(_)}if(this.isLineLoop){const b=h.getX(g-1),m=h.getX(p),d=Ma(this,e,yr,l,b,m,g-1);d&&t.push(d)}}else{const p=Math.max(0,a.start),g=Math.min(u.count,a.start+a.count);for(let b=p,m=g-1;b<m;b+=c){const d=Ma(this,e,yr,l,b,b+1,b);d&&t.push(d)}if(this.isLineLoop){const b=Ma(this,e,yr,l,g-1,p,g-1);b&&t.push(b)}}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function Ma(i,e,t,n,s,r,a){const o=i.geometry.attributes.position;if(Ja.fromBufferAttribute(o,s),Za.fromBufferAttribute(o,r),t.distanceSqToSegment(Ja,Za,qo,sf)>n)return;qo.applyMatrix4(i.matrixWorld);const c=e.ray.origin.distanceTo(qo);if(!(c<e.near||c>e.far))return{distance:c,point:sf.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}const rf=new F,af=new F;class Jl extends $l{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)rf.fromBufferAttribute(t,s),af.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+rf.distanceTo(af);e.setAttribute("lineDistance",new Ye(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class Pm extends $l{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}}class Ou extends qn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ce(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}const of=new We,ul=new ho,Sa=new xn,wa=new F;class Zl extends St{constructor(e=new ot,t=new Ou){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){const n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Sa.copy(n.boundingSphere),Sa.applyMatrix4(s),Sa.radius+=r,e.ray.intersectsSphere(Sa)===!1)return;of.copy(s).invert(),ul.copy(e.ray).applyMatrix4(of);const o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,f=n.attributes.position;if(c!==null){const u=Math.max(0,a.start),p=Math.min(c.count,a.start+a.count);for(let g=u,b=p;g<b;g++){const m=c.getX(g);wa.fromBufferAttribute(f,m),cf(wa,m,l,s,e,t,this)}}else{const u=Math.max(0,a.start),p=Math.min(f.count,a.start+a.count);for(let g=u,b=p;g<b;g++)wa.fromBufferAttribute(f,g),cf(wa,g,l,s,e,t,this)}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function cf(i,e,t,n,s,r,a){const o=ul.distanceSqToPoint(i);if(o<t){const l=new F;ul.closestPointToPoint(i,l),l.applyMatrix4(n);const c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}class Qi extends Wt{constructor(e,t,n,s,r,a,o,l,c){super(e,t,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Ql extends Wt{constructor(e,t,n=Ji,s,r,a,o=Jt,l=Jt,c,h=Gr,f=1){if(h!==Gr&&h!==Wr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const u={width:e,height:t,depth:f};super(u,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Hl(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}class zu extends Wt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}}class ir extends ot{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;s=Math.floor(s),r=Math.floor(r);const h=[],f=[],u=[],p=[];let g=0;const b=[],m=n/2;let d=0;v(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(h),this.setAttribute("position",new Ye(f,3)),this.setAttribute("normal",new Ye(u,3)),this.setAttribute("uv",new Ye(p,2));function v(){const x=new F,S=new F;let w=0;const E=(t-e)/n;for(let T=0;T<=r;T++){const M=[],y=T/r,A=y*(t-e)+e;for(let R=0;R<=s;R++){const C=R/s,N=C*l+o,k=Math.sin(N),D=Math.cos(N);S.x=A*k,S.y=-y*n+m,S.z=A*D,f.push(S.x,S.y,S.z),x.set(k,E,D).normalize(),u.push(x.x,x.y,x.z),p.push(C,1-y),M.push(g++)}b.push(M)}for(let T=0;T<s;T++)for(let M=0;M<r;M++){const y=b[M][T],A=b[M+1][T],R=b[M+1][T+1],C=b[M][T+1];(e>0||M!==0)&&(h.push(y,A,C),w+=3),(t>0||M!==r-1)&&(h.push(A,R,C),w+=3)}c.addGroup(d,w,0),d+=w}function _(x){const S=g,w=new Re,E=new F;let T=0;const M=x===!0?e:t,y=x===!0?1:-1;for(let R=1;R<=s;R++)f.push(0,m*y,0),u.push(0,y,0),p.push(.5,.5),g++;const A=g;for(let R=0;R<=s;R++){const N=R/s*l+o,k=Math.cos(N),D=Math.sin(N);E.x=M*D,E.y=m*y,E.z=M*k,f.push(E.x,E.y,E.z),u.push(0,y,0),w.x=k*.5+.5,w.y=D*.5*y+.5,p.push(w.x,w.y),g++}for(let R=0;R<s;R++){const C=S+R,N=A+R;x===!0?h.push(N,N+1,C):h.push(N+1,N,C),T+=3}c.addGroup(d,T,x===!0?1:2),d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ir(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class eh extends ot{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};const r=[],a=[];o(s),c(n),h(),this.setAttribute("position",new Ye(r,3)),this.setAttribute("normal",new Ye(r.slice(),3)),this.setAttribute("uv",new Ye(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(v){const _=new F,x=new F,S=new F;for(let w=0;w<t.length;w+=3)p(t[w+0],_),p(t[w+1],x),p(t[w+2],S),l(_,x,S,v)}function l(v,_,x,S){const w=S+1,E=[];for(let T=0;T<=w;T++){E[T]=[];const M=v.clone().lerp(x,T/w),y=_.clone().lerp(x,T/w),A=w-T;for(let R=0;R<=A;R++)R===0&&T===w?E[T][R]=M:E[T][R]=M.clone().lerp(y,R/A)}for(let T=0;T<w;T++)for(let M=0;M<2*(w-T)-1;M++){const y=Math.floor(M/2);M%2===0?(u(E[T][y+1]),u(E[T+1][y]),u(E[T][y])):(u(E[T][y+1]),u(E[T+1][y+1]),u(E[T+1][y]))}}function c(v){const _=new F;for(let x=0;x<r.length;x+=3)_.x=r[x+0],_.y=r[x+1],_.z=r[x+2],_.normalize().multiplyScalar(v),r[x+0]=_.x,r[x+1]=_.y,r[x+2]=_.z}function h(){const v=new F;for(let _=0;_<r.length;_+=3){v.x=r[_+0],v.y=r[_+1],v.z=r[_+2];const x=m(v)/2/Math.PI+.5,S=d(v)/Math.PI+.5;a.push(x,1-S)}g(),f()}function f(){for(let v=0;v<a.length;v+=6){const _=a[v+0],x=a[v+2],S=a[v+4],w=Math.max(_,x,S),E=Math.min(_,x,S);w>.9&&E<.1&&(_<.2&&(a[v+0]+=1),x<.2&&(a[v+2]+=1),S<.2&&(a[v+4]+=1))}}function u(v){r.push(v.x,v.y,v.z)}function p(v,_){const x=v*3;_.x=e[x+0],_.y=e[x+1],_.z=e[x+2]}function g(){const v=new F,_=new F,x=new F,S=new F,w=new Re,E=new Re,T=new Re;for(let M=0,y=0;M<r.length;M+=9,y+=6){v.set(r[M+0],r[M+1],r[M+2]),_.set(r[M+3],r[M+4],r[M+5]),x.set(r[M+6],r[M+7],r[M+8]),w.set(a[y+0],a[y+1]),E.set(a[y+2],a[y+3]),T.set(a[y+4],a[y+5]),S.copy(v).add(_).add(x).divideScalar(3);const A=m(S);b(w,y+0,v,A),b(E,y+2,_,A),b(T,y+4,x,A)}}function b(v,_,x,S){S<0&&v.x===1&&(a[_]=v.x-1),x.x===0&&x.z===0&&(a[_]=S/2/Math.PI+.5)}function m(v){return Math.atan2(v.z,-v.x)}function d(v){return Math.atan2(-v.y,Math.sqrt(v.x*v.x+v.z*v.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new eh(e.vertices,e.indices,e.radius,e.details)}}class th extends eh{constructor(e=1,t=0){const n=(1+Math.sqrt(5))/2,s=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-n,0,-s,n,0,s,-n,0,s,n,-s,-n,0,-s,n,0,s,-n,0,s,n,0,-n,0,-s,n,0,-s,-n,0,s,n,0,s],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new th(e.radius,e.detail)}}class Ii{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(e,t){const n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){const e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const t=[];let n,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){const n=this.getLengths();let s=0;const r=n.length;let a;t?a=t:a=e*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);const h=n[s],u=n[s+1]-h,p=(a-h)/u;return(s+p)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);const a=this.getPoint(s),o=this.getPoint(r),l=t||(a.isVector2?new Re:new F);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){const n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){const n=new F,s=[],r=[],a=[],o=new F,l=new We;for(let p=0;p<=e;p++){const g=p/e;s[p]=this.getTangentAt(g,new F)}r[0]=new F,a[0]=new F;let c=Number.MAX_VALUE;const h=Math.abs(s[0].x),f=Math.abs(s[0].y),u=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),f<=c&&(c=f,n.set(0,1,0)),u<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let p=1;p<=e;p++){if(r[p]=r[p-1].clone(),a[p]=a[p-1].clone(),o.crossVectors(s[p-1],s[p]),o.length()>Number.EPSILON){o.normalize();const g=Math.acos(nt(s[p-1].dot(s[p]),-1,1));r[p].applyMatrix4(l.makeRotationAxis(o,g))}a[p].crossVectors(s[p],r[p])}if(t===!0){let p=Math.acos(nt(r[0].dot(r[e]),-1,1));p/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(p=-p);for(let g=1;g<=e;g++)r[g].applyMatrix4(l.makeRotationAxis(s[g],p*g)),a[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){const e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}}class Bu extends Ii{constructor(e=0,t=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new Re){const n=t,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);const o=this.aStartAngle+e*r;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const h=Math.cos(this.aRotation),f=Math.sin(this.aRotation),u=l-this.aX,p=c-this.aY;l=u*h-p*f+this.aX,c=u*f+p*h+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){const e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}}class Lm extends Bu{constructor(e,t,n,s,r,a){super(e,t,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}}function nh(){let i=0,e=0,t=0,n=0;function s(r,a,o,l){i=r,e=o,t=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,f){let u=(a-r)/c-(o-r)/(c+h)+(o-a)/h,p=(o-a)/h-(l-a)/(h+f)+(l-o)/f;u*=h,p*=h,s(a,o,u,p)},calc:function(r){const a=r*r,o=a*r;return i+e*r+t*a+n*o}}}const Ea=new F,Yo=new nh,Ko=new nh,$o=new nh;class Hu extends Ii{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new F){const n=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e;let o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=s[(o-1)%r]:(Ea.subVectors(s[0],s[1]).add(s[0]),c=Ea);const f=s[o%r],u=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(Ea.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Ea),this.curveType==="centripetal"||this.curveType==="chordal"){const p=this.curveType==="chordal"?.5:.25;let g=Math.pow(c.distanceToSquared(f),p),b=Math.pow(f.distanceToSquared(u),p),m=Math.pow(u.distanceToSquared(h),p);b<1e-4&&(b=1),g<1e-4&&(g=b),m<1e-4&&(m=b),Yo.initNonuniformCatmullRom(c.x,f.x,u.x,h.x,g,b,m),Ko.initNonuniformCatmullRom(c.y,f.y,u.y,h.y,g,b,m),$o.initNonuniformCatmullRom(c.z,f.z,u.z,h.z,g,b,m)}else this.curveType==="catmullrom"&&(Yo.initCatmullRom(c.x,f.x,u.x,h.x,this.tension),Ko.initCatmullRom(c.y,f.y,u.y,h.y,this.tension),$o.initCatmullRom(c.z,f.z,u.z,h.z,this.tension));return n.set(Yo.calc(l),Ko.calc(l),$o.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){const s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(new F().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}}function lf(i,e,t,n,s){const r=(n-e)*.5,a=(s-t)*.5,o=i*i,l=i*o;return(2*t-2*n+r+a)*l+(-3*t+3*n-2*r-a)*o+r*i+t}function Dm(i,e){const t=1-i;return t*t*e}function Im(i,e){return 2*(1-i)*i*e}function Um(i,e){return i*i*e}function Nr(i,e,t,n){return Dm(i,e)+Im(i,t)+Um(i,n)}function Nm(i,e){const t=1-i;return t*t*t*e}function km(i,e){const t=1-i;return 3*t*t*i*e}function Fm(i,e){return 3*(1-i)*i*i*e}function Om(i,e){return i*i*i*e}function kr(i,e,t,n,s){return Nm(i,e)+km(i,t)+Fm(i,n)+Om(i,s)}class zm extends Ii{constructor(e=new Re,t=new Re,n=new Re,s=new Re){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new Re){const n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(kr(e,s.x,r.x,a.x,o.x),kr(e,s.y,r.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class Bm extends Ii{constructor(e=new F,t=new F,n=new F,s=new F){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new F){const n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(kr(e,s.x,r.x,a.x,o.x),kr(e,s.y,r.y,a.y,o.y),kr(e,s.z,r.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class Hm extends Ii{constructor(e=new Re,t=new Re){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new Re){const n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Re){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Vm extends Ii{constructor(e=new F,t=new F){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new F){const n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new F){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Gm extends Ii{constructor(e=new Re,t=new Re,n=new Re){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new Re){const n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(Nr(e,s.x,r.x,a.x),Nr(e,s.y,r.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class ih extends Ii{constructor(e=new F,t=new F,n=new F){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new F){const n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(Nr(e,s.x,r.x,a.x),Nr(e,s.y,r.y,a.y),Nr(e,s.z,r.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Wm extends Ii{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new Re){const n=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],h=s[a>s.length-2?s.length-1:a+1],f=s[a>s.length-3?s.length-1:a+2];return n.set(lf(o,l.x,c.x,h.x,f.x),lf(o,l.y,c.y,h.y,f.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(s.clone())}return this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){const s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const s=e.points[t];this.points.push(new Re().fromArray(s))}return this}}var Xm=Object.freeze({__proto__:null,ArcCurve:Lm,CatmullRomCurve3:Hu,CubicBezierCurve:zm,CubicBezierCurve3:Bm,EllipseCurve:Bu,LineCurve:Hm,LineCurve3:Vm,QuadraticBezierCurve:Gm,QuadraticBezierCurve3:ih,SplineCurve:Wm});class Vu extends ot{constructor(e=[new Re(0,-.5),new Re(.5,0),new Re(0,.5)],t=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:s},t=Math.floor(t),s=nt(s,0,Math.PI*2);const r=[],a=[],o=[],l=[],c=[],h=1/t,f=new F,u=new Re,p=new F,g=new F,b=new F;let m=0,d=0;for(let v=0;v<=e.length-1;v++)switch(v){case 0:m=e[v+1].x-e[v].x,d=e[v+1].y-e[v].y,p.x=d*1,p.y=-m,p.z=d*0,b.copy(p),p.normalize(),l.push(p.x,p.y,p.z);break;case e.length-1:l.push(b.x,b.y,b.z);break;default:m=e[v+1].x-e[v].x,d=e[v+1].y-e[v].y,p.x=d*1,p.y=-m,p.z=d*0,g.copy(p),p.x+=b.x,p.y+=b.y,p.z+=b.z,p.normalize(),l.push(p.x,p.y,p.z),b.copy(g)}for(let v=0;v<=t;v++){const _=n+v*h*s,x=Math.sin(_),S=Math.cos(_);for(let w=0;w<=e.length-1;w++){f.x=e[w].x*x,f.y=e[w].y,f.z=e[w].x*S,a.push(f.x,f.y,f.z),u.x=v/t,u.y=w/(e.length-1),o.push(u.x,u.y);const E=l[3*w+0]*x,T=l[3*w+1],M=l[3*w+0]*S;c.push(E,T,M)}}for(let v=0;v<t;v++)for(let _=0;_<e.length-1;_++){const x=_+v*e.length,S=x,w=x+e.length,E=x+e.length+1,T=x+1;r.push(S,w,T),r.push(E,T,w)}this.setIndex(r),this.setAttribute("position",new Ye(a,3)),this.setAttribute("uv",new Ye(o,2)),this.setAttribute("normal",new Ye(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Vu(e.points,e.segments,e.phiStart,e.phiLength)}}class $n extends ot{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};const r=e/2,a=t/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,f=e/o,u=t/l,p=[],g=[],b=[],m=[];for(let d=0;d<h;d++){const v=d*u-a;for(let _=0;_<c;_++){const x=_*f-r;g.push(x,-v,0),b.push(0,0,1),m.push(_/o),m.push(1-d/l)}}for(let d=0;d<l;d++)for(let v=0;v<o;v++){const _=v+c*d,x=v+c*(d+1),S=v+1+c*(d+1),w=v+1+c*d;p.push(_,x,w),p.push(x,S,w)}this.setIndex(p),this.setAttribute("position",new Ye(g,3)),this.setAttribute("normal",new Ye(b,3)),this.setAttribute("uv",new Ye(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new $n(e.width,e.height,e.widthSegments,e.heightSegments)}}class sh extends ot{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));const l=Math.min(a+o,Math.PI);let c=0;const h=[],f=new F,u=new F,p=[],g=[],b=[],m=[];for(let d=0;d<=n;d++){const v=[],_=d/n;let x=0;d===0&&a===0?x=.5/t:d===n&&l===Math.PI&&(x=-.5/t);for(let S=0;S<=t;S++){const w=S/t;f.x=-e*Math.cos(s+w*r)*Math.sin(a+_*o),f.y=e*Math.cos(a+_*o),f.z=e*Math.sin(s+w*r)*Math.sin(a+_*o),g.push(f.x,f.y,f.z),u.copy(f).normalize(),b.push(u.x,u.y,u.z),m.push(w+x,1-_),v.push(c++)}h.push(v)}for(let d=0;d<n;d++)for(let v=0;v<t;v++){const _=h[d][v+1],x=h[d][v],S=h[d+1][v],w=h[d+1][v+1];(d!==0||a>0)&&p.push(_,x,w),(d!==n-1||l<Math.PI)&&p.push(x,S,w)}this.setIndex(p),this.setAttribute("position",new Ye(g,3)),this.setAttribute("normal",new Ye(b,3)),this.setAttribute("uv",new Ye(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new sh(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class fo extends ot{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);const a=[],o=[],l=[],c=[],h=new F,f=new F,u=new F;for(let p=0;p<=n;p++)for(let g=0;g<=s;g++){const b=g/s*r,m=p/n*Math.PI*2;f.x=(e+t*Math.cos(m))*Math.cos(b),f.y=(e+t*Math.cos(m))*Math.sin(b),f.z=t*Math.sin(m),o.push(f.x,f.y,f.z),h.x=e*Math.cos(b),h.y=e*Math.sin(b),u.subVectors(f,h).normalize(),l.push(u.x,u.y,u.z),c.push(g/s),c.push(p/n)}for(let p=1;p<=n;p++)for(let g=1;g<=s;g++){const b=(s+1)*p+g-1,m=(s+1)*(p-1)+g-1,d=(s+1)*(p-1)+g,v=(s+1)*p+g;a.push(b,m,v),a.push(m,d,v)}this.setIndex(a),this.setAttribute("position",new Ye(o,3)),this.setAttribute("normal",new Ye(l,3)),this.setAttribute("uv",new Ye(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new fo(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}}class rh extends ot{constructor(e=new ih(new F(-1,-1,0),new F(-1,1,0),new F(1,1,0)),t=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:s,closed:r};const a=e.computeFrenetFrames(t,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;const o=new F,l=new F,c=new Re;let h=new F;const f=[],u=[],p=[],g=[];b(),this.setIndex(g),this.setAttribute("position",new Ye(f,3)),this.setAttribute("normal",new Ye(u,3)),this.setAttribute("uv",new Ye(p,2));function b(){for(let _=0;_<t;_++)m(_);m(r===!1?t:0),v(),d()}function m(_){h=e.getPointAt(_/t,h);const x=a.normals[_],S=a.binormals[_];for(let w=0;w<=s;w++){const E=w/s*Math.PI*2,T=Math.sin(E),M=-Math.cos(E);l.x=M*x.x+T*S.x,l.y=M*x.y+T*S.y,l.z=M*x.z+T*S.z,l.normalize(),u.push(l.x,l.y,l.z),o.x=h.x+n*l.x,o.y=h.y+n*l.y,o.z=h.z+n*l.z,f.push(o.x,o.y,o.z)}}function d(){for(let _=1;_<=t;_++)for(let x=1;x<=s;x++){const S=(s+1)*(_-1)+(x-1),w=(s+1)*_+(x-1),E=(s+1)*_+x,T=(s+1)*(_-1)+x;g.push(S,w,T),g.push(w,E,T)}}function v(){for(let _=0;_<=t;_++)for(let x=0;x<=s;x++)c.x=_/t,c.y=x/s,p.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new rh(new Xm[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}}class $t extends qn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ce(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ce(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=zl,this.normalScale=new Re(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Yn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class fi extends $t{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Re(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return nt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Ce(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Ce(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Ce(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}}class uo extends qn{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Ce(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ce(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=zl,this.normalScale=new Re(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Yn,this.combine=Dl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class jm extends qn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Mp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class qm extends qn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}function Ta(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function Ym(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function Km(i){function e(s,r){return i[s]-i[r]}const t=i.length,n=new Array(t);for(let s=0;s!==t;++s)n[s]=s;return n.sort(e),n}function hf(i,e,t){const n=i.length,s=new i.constructor(n);for(let r=0,a=0;a!==n;++r){const o=t[r]*e;for(let l=0;l!==e;++l)s[a++]=i[o+l]}return s}function Gu(i,e,t,n){let s=1,r=i[0];for(;r!==void 0&&r[n]===void 0;)r=i[s++];if(r===void 0)return;let a=r[n];if(a!==void 0)if(Array.isArray(a))do a=r[n],a!==void 0&&(e.push(r.time),t.push(...a)),r=i[s++];while(r!==void 0);else if(a.toArray!==void 0)do a=r[n],a!==void 0&&(e.push(r.time),a.toArray(t,t.length)),r=i[s++];while(r!==void 0);else do a=r[n],a!==void 0&&(e.push(r.time),t.push(a)),r=i[s++];while(r!==void 0)}class Qr{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){const t=this.parameterPositions;let n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break e}a=t.length;break t}if(!(e>=r)){const o=t[1];e<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=t[--n-1],e>=r)break e}a=n,n=0;break t}break n}for(;n<a;){const o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){const t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}}class $m extends Qr{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:wh,endingEnd:wh}}intervalChanged_(e,t,n){const s=this.parameterPositions;let r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Eh:r=e,o=2*t-n;break;case Th:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Eh:a=e,l=2*n-t;break;case Th:a=1,l=n+s[1]-s[0];break;default:a=e-1,l=t}const c=(n-t)*.5,h=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(e,t,n,s){const r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,f=this._offsetNext,u=this._weightPrev,p=this._weightNext,g=(n-t)/(s-t),b=g*g,m=b*g,d=-u*m+2*u*b-u*g,v=(1+u)*m+(-1.5-2*u)*b+(-.5+u)*g+1,_=(-1-p)*m+(1.5+p)*b+.5*g,x=p*m-p*b;for(let S=0;S!==o;++S)r[S]=d*a[h+S]+v*a[c+S]+_*a[l+S]+x*a[f+S];return r}}class Jm extends Qr{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){const r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(n-t)/(s-t),f=1-h;for(let u=0;u!==o;++u)r[u]=a[c+u]*f+a[l+u]*h;return r}}class Zm extends Qr{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}}class Jn{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Ta(t,this.TimeBufferType),this.values=Ta(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){const t=e.constructor;let n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Ta(e.times,Array),values:Ta(e.values,Array)};const s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Zm(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Jm(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new $m(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Xr:t=this.InterpolantFactoryMethodDiscrete;break;case jr:t=this.InterpolantFactoryMethodLinear;break;case Mo:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){const n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Xr;case this.InterpolantFactoryMethodLinear:return jr;case this.InterpolantFactoryMethodSmooth:return Mo}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){const t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){const t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e}return this}trim(e,t){const n=this.times,s=n.length;let r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);const o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0;const t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);const n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){const l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&Ym(s))for(let o=0,l=s.length;o!==l;++o){const c=s[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){const e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Mo,r=e.length-1;let a=1;for(let o=1;o<r;++o){let l=!1;const c=e[o],h=e[o+1];if(c!==h&&(o!==1||c!==e[0]))if(s)l=!0;else{const f=o*n,u=f-n,p=f+n;for(let g=0;g!==n;++g){const b=t[f+g];if(b!==t[u+g]||b!==t[p+g]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];const f=o*n,u=a*n;for(let p=0;p!==n;++p)t[u+p]=t[f+p]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){const e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}}Jn.prototype.ValueTypeName="";Jn.prototype.TimeBufferType=Float32Array;Jn.prototype.ValueBufferType=Float32Array;Jn.prototype.DefaultInterpolation=jr;class hr extends Jn{constructor(e,t,n){super(e,t,n)}}hr.prototype.ValueTypeName="bool";hr.prototype.ValueBufferType=Array;hr.prototype.DefaultInterpolation=Xr;hr.prototype.InterpolantFactoryMethodLinear=void 0;hr.prototype.InterpolantFactoryMethodSmooth=void 0;class Wu extends Jn{constructor(e,t,n,s){super(e,t,n,s)}}Wu.prototype.ValueTypeName="color";class sr extends Jn{constructor(e,t,n,s){super(e,t,n,s)}}sr.prototype.ValueTypeName="number";class Qm extends Qr{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){const r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-t)/(s-t);let c=e*o;for(let h=c+o;c!==h;c+=4)Yt.slerpFlat(r,0,a,c-o,a,c,l);return r}}class rr extends Jn{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new Qm(this.times,this.values,this.getValueSize(),e)}}rr.prototype.ValueTypeName="quaternion";rr.prototype.InterpolantFactoryMethodSmooth=void 0;class fr extends Jn{constructor(e,t,n){super(e,t,n)}}fr.prototype.ValueTypeName="string";fr.prototype.ValueBufferType=Array;fr.prototype.DefaultInterpolation=Xr;fr.prototype.InterpolantFactoryMethodLinear=void 0;fr.prototype.InterpolantFactoryMethodSmooth=void 0;class ar extends Jn{constructor(e,t,n,s){super(e,t,n,s)}}ar.prototype.ValueTypeName="vector";class e0{constructor(e="",t=-1,n=[],s=_p){this.name=e,this.tracks=n,this.duration=t,this.blendMode=s,this.uuid=jn(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){const t=[],n=e.tracks,s=1/(e.fps||1);for(let a=0,o=n.length;a!==o;++a)t.push(n0(n[a]).scale(s));const r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){const t=[],n=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,a=n.length;r!==a;++r)t.push(Jn.toJSON(n[r]));return s}static CreateFromMorphTargetSequence(e,t,n,s){const r=t.length,a=[];for(let o=0;o<r;o++){let l=[],c=[];l.push((o+r-1)%r,o,(o+1)%r),c.push(0,1,0);const h=Km(l);l=hf(l,1,h),c=hf(c,1,h),!s&&l[0]===0&&(l.push(r),c.push(c[0])),a.push(new sr(".morphTargetInfluences["+t[o].name+"]",l,c).scale(1/n))}return new this(e,-1,a)}static findByName(e,t){let n=e;if(!Array.isArray(e)){const s=e;n=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<n.length;s++)if(n[s].name===t)return n[s];return null}static CreateClipsFromMorphTargetSequences(e,t,n){const s={},r=/^([\w-]*?)([\d]+)$/;for(let o=0,l=e.length;o<l;o++){const c=e[o],h=c.name.match(r);if(h&&h.length>1){const f=h[1];let u=s[f];u||(s[f]=u=[]),u.push(c)}}const a=[];for(const o in s)a.push(this.CreateFromMorphTargetSequence(o,s[o],t,n));return a}static parseAnimation(e,t){if(console.warn("THREE.AnimationClip: parseAnimation() is deprecated and will be removed with r185"),!e)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;const n=function(f,u,p,g,b){if(p.length!==0){const m=[],d=[];Gu(p,m,d,g),m.length!==0&&b.push(new f(u,m,d))}},s=[],r=e.name||"default",a=e.fps||30,o=e.blendMode;let l=e.length||-1;const c=e.hierarchy||[];for(let f=0;f<c.length;f++){const u=c[f].keys;if(!(!u||u.length===0))if(u[0].morphTargets){const p={};let g;for(g=0;g<u.length;g++)if(u[g].morphTargets)for(let b=0;b<u[g].morphTargets.length;b++)p[u[g].morphTargets[b]]=-1;for(const b in p){const m=[],d=[];for(let v=0;v!==u[g].morphTargets.length;++v){const _=u[g];m.push(_.time),d.push(_.morphTarget===b?1:0)}s.push(new sr(".morphTargetInfluence["+b+"]",m,d))}l=p.length*a}else{const p=".bones["+t[f].name+"]";n(ar,p+".position",u,"pos",s),n(rr,p+".quaternion",u,"rot",s),n(ar,p+".scale",u,"scl",s)}}return s.length===0?null:new this(r,l,s,o)}resetDuration(){const e=this.tracks;let t=0;for(let n=0,s=e.length;n!==s;++n){const r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){const e=[];for(let n=0;n<this.tracks.length;n++)e.push(this.tracks[n].clone());const t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}}function t0(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return sr;case"vector":case"vector2":case"vector3":case"vector4":return ar;case"color":return Wu;case"quaternion":return rr;case"bool":case"boolean":return hr;case"string":return fr}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function n0(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");const e=t0(i.type);if(i.times===void 0){const t=[],n=[];Gu(i.keys,t,n,"value"),i.times=t,i.values=n}return e.parse!==void 0?e.parse(i):new e(i.name,i.times,i.values,i.interpolation)}const Ti={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(this.files[i]=e)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};class i0{constructor(e,t,n){const s=this;let r=!1,a=0,o=0,l;const c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.abortController=new AbortController,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,f){return c.push(h,f),this},this.removeHandler=function(h){const f=c.indexOf(h);return f!==-1&&c.splice(f,2),this},this.getHandler=function(h){for(let f=0,u=c.length;f<u;f+=2){const p=c[f],g=c[f+1];if(p.global&&(p.lastIndex=0),p.test(h))return g}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}}const s0=new i0;class ur{constructor(e){this.manager=e!==void 0?e:s0,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){const n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}}ur.DEFAULT_MATERIAL_NAME="__DEFAULT";const vi={};class r0 extends Error{constructor(e,t){super(e),this.response=t}}class Xu extends ur{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const r=Ti.get(`file:${e}`);if(r!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0),r;if(vi[e]!==void 0){vi[e].push({onLoad:t,onProgress:n,onError:s});return}vi[e]=[],vi[e].push({onLoad:t,onProgress:n,onError:s});const a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;const h=vi[e],f=c.body.getReader(),u=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),p=u?parseInt(u):0,g=p!==0;let b=0;const m=new ReadableStream({start(d){v();function v(){f.read().then(({done:_,value:x})=>{if(_)d.close();else{b+=x.byteLength;const S=new ProgressEvent("progress",{lengthComputable:g,loaded:b,total:p});for(let w=0,E=h.length;w<E;w++){const T=h[w];T.onProgress&&T.onProgress(S)}d.enqueue(x),v()}},_=>{d.error(_)})}}});return new Response(m)}else throw new r0(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return c.json();default:if(o==="")return c.text();{const f=/charset="?([^;"\s]*)"?/i.exec(o),u=f&&f[1]?f[1].toLowerCase():void 0,p=new TextDecoder(u);return c.arrayBuffer().then(g=>p.decode(g))}}}).then(c=>{Ti.add(`file:${e}`,c);const h=vi[e];delete vi[e];for(let f=0,u=h.length;f<u;f++){const p=h[f];p.onLoad&&p.onLoad(c)}}).catch(c=>{const h=vi[e];if(h===void 0)throw this.manager.itemError(e),c;delete vi[e];for(let f=0,u=h.length;f<u;f++){const p=h[f];p.onError&&p.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}}const Ns=new WeakMap;class a0 extends ur{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const r=this,a=Ti.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let f=Ns.get(a);f===void 0&&(f=[],Ns.set(a,f)),f.push({onLoad:t,onError:s})}return a}const o=qr("img");function l(){h(),t&&t(this);const f=Ns.get(this)||[];for(let u=0;u<f.length;u++){const p=f[u];p.onLoad&&p.onLoad(this)}Ns.delete(this),r.manager.itemEnd(e)}function c(f){h(),s&&s(f),Ti.remove(`image:${e}`);const u=Ns.get(this)||[];for(let p=0;p<u.length;p++){const g=u[p];g.onError&&g.onError(f)}Ns.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),Ti.add(`image:${e}`,o),r.manager.itemStart(e),o.src=e,o}}class ju extends ur{constructor(e){super(e)}load(e,t,n,s){const r=new Wt,a=new a0(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}}class po extends St{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ce(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}}class o0 extends po{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(St.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ce(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}}const Jo=new We,ff=new F,uf=new F;class ah{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Re(512,512),this.mapType=hi,this.map=null,this.mapPass=null,this.matrix=new We,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Yl,this._frameExtents=new Re(1,1),this._viewportCount=1,this._viewports=[new lt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,n=this.matrix;ff.setFromMatrixPosition(e.matrixWorld),t.position.copy(ff),uf.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(uf),t.updateMatrixWorld(),Jo.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Jo,t.coordinateSystem,t.reversedDepth),t.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Jo)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}class c0 extends ah{constructor(){super(new tn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){const t=this.camera,n=tr*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(n!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}}class l0 extends po{constructor(e,t,n=0,s=Math.PI/3,r=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(St.DEFAULT_UP),this.updateMatrix(),this.target=new St,this.distance=n,this.angle=s,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new c0}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}const df=new We,Mr=new F,Zo=new F;class h0 extends ah{constructor(){super(new tn(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new Re(4,2),this._viewportCount=6,this._viewports=[new lt(2,1,1,1),new lt(0,1,1,1),new lt(3,1,1,1),new lt(1,1,1,1),new lt(3,0,1,1),new lt(1,0,1,1)],this._cubeDirections=[new F(1,0,0),new F(-1,0,0),new F(0,0,1),new F(0,0,-1),new F(0,1,0),new F(0,-1,0)],this._cubeUps=[new F(0,1,0),new F(0,1,0),new F(0,1,0),new F(0,1,0),new F(0,0,1),new F(0,0,-1)]}updateMatrices(e,t=0){const n=this.camera,s=this.matrix,r=e.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),Mr.setFromMatrixPosition(e.matrixWorld),n.position.copy(Mr),Zo.copy(n.position),Zo.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(Zo),n.updateMatrixWorld(),s.makeTranslation(-Mr.x,-Mr.y,-Mr.z),df.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(df,n.coordinateSystem,n.reversedDepth)}}class f0 extends po{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new h0}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}}class mo extends ku{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-e,a=n+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class u0 extends ah{constructor(){super(new mo(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class qu extends po{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(St.DEFAULT_UP),this.updateMatrix(),this.target=new St,this.shadow=new u0}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}class Fr{static extractUrlBase(e){const t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}}const Qo=new WeakMap;class d0 extends ur{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const r=this,a=Ti.get(`image-bitmap:${e}`);if(a!==void 0){if(r.manager.itemStart(e),a.then){a.then(c=>{if(Qo.has(a)===!0)s&&s(Qo.get(a)),r.manager.itemError(e),r.manager.itemEnd(e);else return t&&t(c),r.manager.itemEnd(e),c});return}return setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0),a}const o={};o.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",o.headers=this.requestHeader,o.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;const l=fetch(e,o).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign(r.options,{colorSpaceConversion:"none"}))}).then(function(c){return Ti.add(`image-bitmap:${e}`,c),t&&t(c),r.manager.itemEnd(e),c}).catch(function(c){s&&s(c),Qo.set(l,c),Ti.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});Ti.add(`image-bitmap:${e}`,l),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}}class p0 extends tn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}}const oh="\\[\\]\\.:\\/",m0=new RegExp("["+oh+"]","g"),ch="[^"+oh+"]",g0="[^"+oh.replace("\\.","")+"]",b0=/((?:WC+[\/:])*)/.source.replace("WC",ch),v0=/(WCOD+)?/.source.replace("WCOD",g0),x0=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",ch),_0=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",ch),y0=new RegExp("^"+b0+v0+x0+_0+"$"),M0=["material","materials","bones","map"];class S0{constructor(e,t,n){const s=n||vt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();const n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){const n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){const e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){const e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}}class vt{constructor(e,t,n){this.path=t,this.parsedPath=n||vt.parseTrackName(t),this.node=vt.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new vt.Composite(e,t,n):new vt(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(m0,"")}static parseTrackName(e){const t=y0.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);const n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){const r=n.nodeName.substring(s+1);M0.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){const n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){const n=function(r){for(let a=0;a<r.length;a++){const o=r[a];if(o.name===t||o.uuid===t)return o;const l=n(o.children);if(l)return l}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){const n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){const n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){const n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){const n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node;const t=this.parsedPath,n=t.objectName,s=t.propertyName;let r=t.propertyIndex;if(e||(e=vt.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}const a=e[s];if(a===void 0){const c=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}}vt.Composite=S0;vt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};vt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};vt.prototype.GetterByBindingType=[vt.prototype._getValue_direct,vt.prototype._getValue_array,vt.prototype._getValue_arrayElement,vt.prototype._getValue_toArray];vt.prototype.SetterByBindingTypeAndVersioning=[[vt.prototype._setValue_direct,vt.prototype._setValue_direct_setNeedsUpdate,vt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[vt.prototype._setValue_array,vt.prototype._setValue_array_setNeedsUpdate,vt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[vt.prototype._setValue_arrayElement,vt.prototype._setValue_arrayElement_setNeedsUpdate,vt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[vt.prototype._setValue_fromArray,vt.prototype._setValue_fromArray_setNeedsUpdate,vt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];function pf(i,e,t,n){const s=w0(n);switch(t){case Eu:return i*e;case lo:return i*e/s.components*s.byteLength;case kl:return i*e/s.components*s.byteLength;case Au:return i*e*2/s.components*s.byteLength;case Fl:return i*e*2/s.components*s.byteLength;case Tu:return i*e*3/s.components*s.byteLength;case bn:return i*e*4/s.components*s.byteLength;case Ol:return i*e*4/s.components*s.byteLength;case ka:case Fa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Oa:case za:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Fc:case zc:return Math.max(i,16)*Math.max(e,8)/4;case kc:case Oc:return Math.max(i,8)*Math.max(e,8)/2;case Bc:case Hc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Vc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Gc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Wc:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Xc:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case jc:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case qc:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Yc:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Kc:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case $c:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Jc:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Zc:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Qc:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case el:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case tl:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case nl:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case il:case sl:case rl:return Math.ceil(i/4)*Math.ceil(e/4)*16;case al:case ol:return Math.ceil(i/4)*Math.ceil(e/4)*8;case cl:case ll:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function w0(i){switch(i){case hi:case yu:return{byteLength:1,components:1};case Hr:case Mu:case Zi:return{byteLength:2,components:1};case Ul:case Nl:return{byteLength:2,components:4};case Ji:case Il:case Gn:return{byteLength:4,components:1};case Su:case wu:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Ll}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Ll);function Yu(){let i=null,e=!1,t=null,n=null;function s(r,a){t(r,a),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function E0(i){const e=new WeakMap;function t(o,l){const c=o.array,h=o.usage,f=c.byteLength,u=i.createBuffer();i.bindBuffer(l,u),i.bufferData(l,c,h),o.onUploadCallback();let p;if(c instanceof Float32Array)p=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)p=i.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?p=i.HALF_FLOAT:p=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=i.SHORT;else if(c instanceof Uint32Array)p=i.UNSIGNED_INT;else if(c instanceof Int32Array)p=i.INT;else if(c instanceof Int8Array)p=i.BYTE;else if(c instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:f}}function n(o,l,c){const h=l.array,f=l.updateRanges;if(i.bindBuffer(c,o),f.length===0)i.bufferSubData(c,0,h);else{f.sort((p,g)=>p.start-g.start);let u=0;for(let p=1;p<f.length;p++){const g=f[u],b=f[p];b.start<=g.start+g.count+1?g.count=Math.max(g.count,b.start+b.count-g.start):(++u,f[u]=b)}f.length=u+1;for(let p=0,g=f.length;p<g;p++){const b=f[p];i.bufferSubData(c,b.start*h.BYTES_PER_ELEMENT,h,b.start,b.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=e.get(o);l&&(i.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var T0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,A0=`#ifdef USE_ALPHAHASH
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
#endif`,R0=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,C0=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,P0=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,L0=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,D0=`#ifdef USE_AOMAP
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
#endif`,I0=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,U0=`#ifdef USE_BATCHING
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
#endif`,N0=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,k0=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,F0=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,O0=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,z0=`#ifdef USE_IRIDESCENCE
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
#endif`,B0=`#ifdef USE_BUMPMAP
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
#endif`,H0=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,V0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,G0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,W0=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,X0=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,j0=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,q0=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Y0=`#if defined( USE_COLOR_ALPHA )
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
#endif`,K0=`#define PI 3.141592653589793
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
} // validated`,$0=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,J0=`vec3 transformedNormal = objectNormal;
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
#endif`,Z0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Q0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,eg=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,tg=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ng="gl_FragColor = linearToOutputTexel( gl_FragColor );",ig=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,sg=`#ifdef USE_ENVMAP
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
#endif`,rg=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,ag=`#ifdef USE_ENVMAP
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
#endif`,og=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,cg=`#ifdef USE_ENVMAP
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
#endif`,lg=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,hg=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fg=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,ug=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,dg=`#ifdef USE_GRADIENTMAP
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
}`,pg=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,mg=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,gg=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,bg=`uniform bool receiveShadow;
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
#endif`,vg=`#ifdef USE_ENVMAP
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
#endif`,xg=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,_g=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,yg=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Mg=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Sg=`PhysicalMaterial material;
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
#endif`,wg=`struct PhysicalMaterial {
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
}`,Eg=`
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
#endif`,Tg=`#if defined( RE_IndirectDiffuse )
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
#endif`,Ag=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Rg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Cg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Pg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Lg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Dg=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Ig=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Ug=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Ng=`#if defined( USE_POINTS_UV )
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
#endif`,kg=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Fg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Og=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,zg=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Bg=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Hg=`#ifdef USE_MORPHTARGETS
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
#endif`,Vg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Gg=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Wg=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Xg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,jg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,qg=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Yg=`#ifdef USE_NORMALMAP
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
#endif`,Kg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,$g=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Jg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Zg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Qg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,e1=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,t1=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,n1=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,i1=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,s1=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,r1=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,a1=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,o1=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,c1=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,l1=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,h1=`float getShadowMask() {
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
}`,f1=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,u1=`#ifdef USE_SKINNING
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
#endif`,d1=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,p1=`#ifdef USE_SKINNING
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
#endif`,m1=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,g1=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,b1=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,v1=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,x1=`#ifdef USE_TRANSMISSION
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
#endif`,_1=`#ifdef USE_TRANSMISSION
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
#endif`,y1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,M1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,S1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,w1=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const E1=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,T1=`uniform sampler2D t2D;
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
}`,A1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,R1=`#ifdef ENVMAP_TYPE_CUBE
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
}`,C1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,P1=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,L1=`#include <common>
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
}`,D1=`#if DEPTH_PACKING == 3200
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
}`,I1=`#define DISTANCE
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
}`,U1=`#define DISTANCE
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
}`,N1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,k1=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,F1=`uniform float scale;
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
}`,O1=`uniform vec3 diffuse;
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
}`,z1=`#include <common>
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
}`,B1=`uniform vec3 diffuse;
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
}`,H1=`#define LAMBERT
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
}`,V1=`#define LAMBERT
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
}`,G1=`#define MATCAP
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
}`,W1=`#define MATCAP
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
}`,X1=`#define NORMAL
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
}`,j1=`#define NORMAL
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
}`,q1=`#define PHONG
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
}`,Y1=`#define PHONG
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
}`,K1=`#define STANDARD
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
}`,$1=`#define STANDARD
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
}`,J1=`#define TOON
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
}`,Z1=`#define TOON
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
}`,Q1=`uniform float size;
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
}`,eb=`uniform vec3 diffuse;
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
}`,tb=`#include <common>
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
}`,nb=`uniform vec3 color;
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
}`,ib=`uniform float rotation;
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
}`,sb=`uniform vec3 diffuse;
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
}`,tt={alphahash_fragment:T0,alphahash_pars_fragment:A0,alphamap_fragment:R0,alphamap_pars_fragment:C0,alphatest_fragment:P0,alphatest_pars_fragment:L0,aomap_fragment:D0,aomap_pars_fragment:I0,batching_pars_vertex:U0,batching_vertex:N0,begin_vertex:k0,beginnormal_vertex:F0,bsdfs:O0,iridescence_fragment:z0,bumpmap_pars_fragment:B0,clipping_planes_fragment:H0,clipping_planes_pars_fragment:V0,clipping_planes_pars_vertex:G0,clipping_planes_vertex:W0,color_fragment:X0,color_pars_fragment:j0,color_pars_vertex:q0,color_vertex:Y0,common:K0,cube_uv_reflection_fragment:$0,defaultnormal_vertex:J0,displacementmap_pars_vertex:Z0,displacementmap_vertex:Q0,emissivemap_fragment:eg,emissivemap_pars_fragment:tg,colorspace_fragment:ng,colorspace_pars_fragment:ig,envmap_fragment:sg,envmap_common_pars_fragment:rg,envmap_pars_fragment:ag,envmap_pars_vertex:og,envmap_physical_pars_fragment:vg,envmap_vertex:cg,fog_vertex:lg,fog_pars_vertex:hg,fog_fragment:fg,fog_pars_fragment:ug,gradientmap_pars_fragment:dg,lightmap_pars_fragment:pg,lights_lambert_fragment:mg,lights_lambert_pars_fragment:gg,lights_pars_begin:bg,lights_toon_fragment:xg,lights_toon_pars_fragment:_g,lights_phong_fragment:yg,lights_phong_pars_fragment:Mg,lights_physical_fragment:Sg,lights_physical_pars_fragment:wg,lights_fragment_begin:Eg,lights_fragment_maps:Tg,lights_fragment_end:Ag,logdepthbuf_fragment:Rg,logdepthbuf_pars_fragment:Cg,logdepthbuf_pars_vertex:Pg,logdepthbuf_vertex:Lg,map_fragment:Dg,map_pars_fragment:Ig,map_particle_fragment:Ug,map_particle_pars_fragment:Ng,metalnessmap_fragment:kg,metalnessmap_pars_fragment:Fg,morphinstance_vertex:Og,morphcolor_vertex:zg,morphnormal_vertex:Bg,morphtarget_pars_vertex:Hg,morphtarget_vertex:Vg,normal_fragment_begin:Gg,normal_fragment_maps:Wg,normal_pars_fragment:Xg,normal_pars_vertex:jg,normal_vertex:qg,normalmap_pars_fragment:Yg,clearcoat_normal_fragment_begin:Kg,clearcoat_normal_fragment_maps:$g,clearcoat_pars_fragment:Jg,iridescence_pars_fragment:Zg,opaque_fragment:Qg,packing:e1,premultiplied_alpha_fragment:t1,project_vertex:n1,dithering_fragment:i1,dithering_pars_fragment:s1,roughnessmap_fragment:r1,roughnessmap_pars_fragment:a1,shadowmap_pars_fragment:o1,shadowmap_pars_vertex:c1,shadowmap_vertex:l1,shadowmask_pars_fragment:h1,skinbase_vertex:f1,skinning_pars_vertex:u1,skinning_vertex:d1,skinnormal_vertex:p1,specularmap_fragment:m1,specularmap_pars_fragment:g1,tonemapping_fragment:b1,tonemapping_pars_fragment:v1,transmission_fragment:x1,transmission_pars_fragment:_1,uv_pars_fragment:y1,uv_pars_vertex:M1,uv_vertex:S1,worldpos_vertex:w1,background_vert:E1,background_frag:T1,backgroundCube_vert:A1,backgroundCube_frag:R1,cube_vert:C1,cube_frag:P1,depth_vert:L1,depth_frag:D1,distanceRGBA_vert:I1,distanceRGBA_frag:U1,equirect_vert:N1,equirect_frag:k1,linedashed_vert:F1,linedashed_frag:O1,meshbasic_vert:z1,meshbasic_frag:B1,meshlambert_vert:H1,meshlambert_frag:V1,meshmatcap_vert:G1,meshmatcap_frag:W1,meshnormal_vert:X1,meshnormal_frag:j1,meshphong_vert:q1,meshphong_frag:Y1,meshphysical_vert:K1,meshphysical_frag:$1,meshtoon_vert:J1,meshtoon_frag:Z1,points_vert:Q1,points_frag:eb,shadow_vert:tb,shadow_frag:nb,sprite_vert:ib,sprite_frag:sb},_e={common:{diffuse:{value:new Ce(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new et},alphaMap:{value:null},alphaMapTransform:{value:new et},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new et}},envmap:{envMap:{value:null},envMapRotation:{value:new et},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new et}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new et}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new et},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new et},normalScale:{value:new Re(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new et},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new et}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new et}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new et}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ce(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ce(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new et},alphaTest:{value:0},uvTransform:{value:new et}},sprite:{diffuse:{value:new Ce(16777215)},opacity:{value:1},center:{value:new Re(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new et},alphaMap:{value:null},alphaMapTransform:{value:new et},alphaTest:{value:0}}},ii={basic:{uniforms:ln([_e.common,_e.specularmap,_e.envmap,_e.aomap,_e.lightmap,_e.fog]),vertexShader:tt.meshbasic_vert,fragmentShader:tt.meshbasic_frag},lambert:{uniforms:ln([_e.common,_e.specularmap,_e.envmap,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.fog,_e.lights,{emissive:{value:new Ce(0)}}]),vertexShader:tt.meshlambert_vert,fragmentShader:tt.meshlambert_frag},phong:{uniforms:ln([_e.common,_e.specularmap,_e.envmap,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.fog,_e.lights,{emissive:{value:new Ce(0)},specular:{value:new Ce(1118481)},shininess:{value:30}}]),vertexShader:tt.meshphong_vert,fragmentShader:tt.meshphong_frag},standard:{uniforms:ln([_e.common,_e.envmap,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.roughnessmap,_e.metalnessmap,_e.fog,_e.lights,{emissive:{value:new Ce(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:tt.meshphysical_vert,fragmentShader:tt.meshphysical_frag},toon:{uniforms:ln([_e.common,_e.aomap,_e.lightmap,_e.emissivemap,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.gradientmap,_e.fog,_e.lights,{emissive:{value:new Ce(0)}}]),vertexShader:tt.meshtoon_vert,fragmentShader:tt.meshtoon_frag},matcap:{uniforms:ln([_e.common,_e.bumpmap,_e.normalmap,_e.displacementmap,_e.fog,{matcap:{value:null}}]),vertexShader:tt.meshmatcap_vert,fragmentShader:tt.meshmatcap_frag},points:{uniforms:ln([_e.points,_e.fog]),vertexShader:tt.points_vert,fragmentShader:tt.points_frag},dashed:{uniforms:ln([_e.common,_e.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:tt.linedashed_vert,fragmentShader:tt.linedashed_frag},depth:{uniforms:ln([_e.common,_e.displacementmap]),vertexShader:tt.depth_vert,fragmentShader:tt.depth_frag},normal:{uniforms:ln([_e.common,_e.bumpmap,_e.normalmap,_e.displacementmap,{opacity:{value:1}}]),vertexShader:tt.meshnormal_vert,fragmentShader:tt.meshnormal_frag},sprite:{uniforms:ln([_e.sprite,_e.fog]),vertexShader:tt.sprite_vert,fragmentShader:tt.sprite_frag},background:{uniforms:{uvTransform:{value:new et},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:tt.background_vert,fragmentShader:tt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new et}},vertexShader:tt.backgroundCube_vert,fragmentShader:tt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:tt.cube_vert,fragmentShader:tt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:tt.equirect_vert,fragmentShader:tt.equirect_frag},distanceRGBA:{uniforms:ln([_e.common,_e.displacementmap,{referencePosition:{value:new F},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:tt.distanceRGBA_vert,fragmentShader:tt.distanceRGBA_frag},shadow:{uniforms:ln([_e.lights,_e.fog,{color:{value:new Ce(0)},opacity:{value:1}}]),vertexShader:tt.shadow_vert,fragmentShader:tt.shadow_frag}};ii.physical={uniforms:ln([ii.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new et},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new et},clearcoatNormalScale:{value:new Re(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new et},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new et},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new et},sheen:{value:0},sheenColor:{value:new Ce(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new et},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new et},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new et},transmissionSamplerSize:{value:new Re},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new et},attenuationDistance:{value:0},attenuationColor:{value:new Ce(0)},specularColor:{value:new Ce(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new et},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new et},anisotropyVector:{value:new Re},anisotropyMap:{value:null},anisotropyMapTransform:{value:new et}}]),vertexShader:tt.meshphysical_vert,fragmentShader:tt.meshphysical_frag};const Aa={r:0,b:0,g:0},as=new Yn,rb=new We;function ab(i,e,t,n,s,r,a){const o=new Ce(0);let l=r===!0?0:1,c,h,f=null,u=0,p=null;function g(_){let x=_.isScene===!0?_.background:null;return x&&x.isTexture&&(x=(_.backgroundBlurriness>0?t:e).get(x)),x}function b(_){let x=!1;const S=g(_);S===null?d(o,l):S&&S.isColor&&(d(S,1),x=!0);const w=i.xr.getEnvironmentBlendMode();w==="additive"?n.buffers.color.setClear(0,0,0,1,a):w==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||x)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(_,x){const S=g(x);S&&(S.isCubeTexture||S.mapping===co)?(h===void 0&&(h=new ft(new Kn(1,1,1),new an({name:"BackgroundCubeMaterial",uniforms:nr(ii.backgroundCube.uniforms),vertexShader:ii.backgroundCube.vertexShader,fragmentShader:ii.backgroundCube.fragmentShader,side:dn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(w,E,T){this.matrixWorld.copyPosition(T.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),as.copy(x.backgroundRotation),as.x*=-1,as.y*=-1,as.z*=-1,S.isCubeTexture&&S.isRenderTargetTexture===!1&&(as.y*=-1,as.z*=-1),h.material.uniforms.envMap.value=S,h.material.uniforms.flipEnvMap.value=S.isCubeTexture&&S.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(rb.makeRotationFromEuler(as)),h.material.toneMapped=ct.getTransfer(S.colorSpace)!==_t,(f!==S||u!==S.version||p!==i.toneMapping)&&(h.material.needsUpdate=!0,f=S,u=S.version,p=i.toneMapping),h.layers.enableAll(),_.unshift(h,h.geometry,h.material,0,0,null)):S&&S.isTexture&&(c===void 0&&(c=new ft(new $n(2,2),new an({name:"BackgroundMaterial",uniforms:nr(ii.background.uniforms),vertexShader:ii.background.vertexShader,fragmentShader:ii.background.fragmentShader,side:li,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=S,c.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,c.material.toneMapped=ct.getTransfer(S.colorSpace)!==_t,S.matrixAutoUpdate===!0&&S.updateMatrix(),c.material.uniforms.uvTransform.value.copy(S.matrix),(f!==S||u!==S.version||p!==i.toneMapping)&&(c.material.needsUpdate=!0,f=S,u=S.version,p=i.toneMapping),c.layers.enableAll(),_.unshift(c,c.geometry,c.material,0,0,null))}function d(_,x){_.getRGB(Aa,Nu(i)),n.buffers.color.setClear(Aa.r,Aa.g,Aa.b,x,a)}function v(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(_,x=1){o.set(_),l=x,d(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(_){l=_,d(o,l)},render:b,addToRenderList:m,dispose:v}}function ob(i,e){const t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null);let r=s,a=!1;function o(y,A,R,C,N){let k=!1;const D=f(C,R,A);r!==D&&(r=D,c(r.object)),k=p(y,C,R,N),k&&g(y,C,R,N),N!==null&&e.update(N,i.ELEMENT_ARRAY_BUFFER),(k||a)&&(a=!1,x(y,A,R,C),N!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(N).buffer))}function l(){return i.createVertexArray()}function c(y){return i.bindVertexArray(y)}function h(y){return i.deleteVertexArray(y)}function f(y,A,R){const C=R.wireframe===!0;let N=n[y.id];N===void 0&&(N={},n[y.id]=N);let k=N[A.id];k===void 0&&(k={},N[A.id]=k);let D=k[C];return D===void 0&&(D=u(l()),k[C]=D),D}function u(y){const A=[],R=[],C=[];for(let N=0;N<t;N++)A[N]=0,R[N]=0,C[N]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:A,enabledAttributes:R,attributeDivisors:C,object:y,attributes:{},index:null}}function p(y,A,R,C){const N=r.attributes,k=A.attributes;let D=0;const O=R.getAttributes();for(const I in O)if(O[I].location>=0){const q=N[I];let X=k[I];if(X===void 0&&(I==="instanceMatrix"&&y.instanceMatrix&&(X=y.instanceMatrix),I==="instanceColor"&&y.instanceColor&&(X=y.instanceColor)),q===void 0||q.attribute!==X||X&&q.data!==X.data)return!0;D++}return r.attributesNum!==D||r.index!==C}function g(y,A,R,C){const N={},k=A.attributes;let D=0;const O=R.getAttributes();for(const I in O)if(O[I].location>=0){let q=k[I];q===void 0&&(I==="instanceMatrix"&&y.instanceMatrix&&(q=y.instanceMatrix),I==="instanceColor"&&y.instanceColor&&(q=y.instanceColor));const X={};X.attribute=q,q&&q.data&&(X.data=q.data),N[I]=X,D++}r.attributes=N,r.attributesNum=D,r.index=C}function b(){const y=r.newAttributes;for(let A=0,R=y.length;A<R;A++)y[A]=0}function m(y){d(y,0)}function d(y,A){const R=r.newAttributes,C=r.enabledAttributes,N=r.attributeDivisors;R[y]=1,C[y]===0&&(i.enableVertexAttribArray(y),C[y]=1),N[y]!==A&&(i.vertexAttribDivisor(y,A),N[y]=A)}function v(){const y=r.newAttributes,A=r.enabledAttributes;for(let R=0,C=A.length;R<C;R++)A[R]!==y[R]&&(i.disableVertexAttribArray(R),A[R]=0)}function _(y,A,R,C,N,k,D){D===!0?i.vertexAttribIPointer(y,A,R,N,k):i.vertexAttribPointer(y,A,R,C,N,k)}function x(y,A,R,C){b();const N=C.attributes,k=R.getAttributes(),D=A.defaultAttributeValues;for(const O in k){const I=k[O];if(I.location>=0){let W=N[O];if(W===void 0&&(O==="instanceMatrix"&&y.instanceMatrix&&(W=y.instanceMatrix),O==="instanceColor"&&y.instanceColor&&(W=y.instanceColor)),W!==void 0){const q=W.normalized,X=W.itemSize,re=e.get(W);if(re===void 0)continue;const ce=re.buffer,he=re.type,ue=re.bytesPerElement,j=he===i.INT||he===i.UNSIGNED_INT||W.gpuType===Il;if(W.isInterleavedBufferAttribute){const J=W.data,oe=J.stride,Le=W.offset;if(J.isInstancedInterleavedBuffer){for(let ge=0;ge<I.locationSize;ge++)d(I.location+ge,J.meshPerAttribute);y.isInstancedMesh!==!0&&C._maxInstanceCount===void 0&&(C._maxInstanceCount=J.meshPerAttribute*J.count)}else for(let ge=0;ge<I.locationSize;ge++)m(I.location+ge);i.bindBuffer(i.ARRAY_BUFFER,ce);for(let ge=0;ge<I.locationSize;ge++)_(I.location+ge,X/I.locationSize,he,q,oe*ue,(Le+X/I.locationSize*ge)*ue,j)}else{if(W.isInstancedBufferAttribute){for(let J=0;J<I.locationSize;J++)d(I.location+J,W.meshPerAttribute);y.isInstancedMesh!==!0&&C._maxInstanceCount===void 0&&(C._maxInstanceCount=W.meshPerAttribute*W.count)}else for(let J=0;J<I.locationSize;J++)m(I.location+J);i.bindBuffer(i.ARRAY_BUFFER,ce);for(let J=0;J<I.locationSize;J++)_(I.location+J,X/I.locationSize,he,q,X*ue,X/I.locationSize*J*ue,j)}}else if(D!==void 0){const q=D[O];if(q!==void 0)switch(q.length){case 2:i.vertexAttrib2fv(I.location,q);break;case 3:i.vertexAttrib3fv(I.location,q);break;case 4:i.vertexAttrib4fv(I.location,q);break;default:i.vertexAttrib1fv(I.location,q)}}}}v()}function S(){T();for(const y in n){const A=n[y];for(const R in A){const C=A[R];for(const N in C)h(C[N].object),delete C[N];delete A[R]}delete n[y]}}function w(y){if(n[y.id]===void 0)return;const A=n[y.id];for(const R in A){const C=A[R];for(const N in C)h(C[N].object),delete C[N];delete A[R]}delete n[y.id]}function E(y){for(const A in n){const R=n[A];if(R[y.id]===void 0)continue;const C=R[y.id];for(const N in C)h(C[N].object),delete C[N];delete R[y.id]}}function T(){M(),a=!0,r!==s&&(r=s,c(r.object))}function M(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:T,resetDefaultState:M,dispose:S,releaseStatesOfGeometry:w,releaseStatesOfProgram:E,initAttributes:b,enableAttribute:m,disableUnusedAttributes:v}}function cb(i,e,t){let n;function s(c){n=c}function r(c,h){i.drawArrays(n,c,h),t.update(h,n,1)}function a(c,h,f){f!==0&&(i.drawArraysInstanced(n,c,h,f),t.update(h,n,f))}function o(c,h,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,f);let p=0;for(let g=0;g<f;g++)p+=h[g];t.update(p,n,1)}function l(c,h,f,u){if(f===0)return;const p=e.get("WEBGL_multi_draw");if(p===null)for(let g=0;g<c.length;g++)a(c[g],h[g],u[g]);else{p.multiDrawArraysInstancedWEBGL(n,c,0,h,0,u,0,f);let g=0;for(let b=0;b<f;b++)g+=h[b]*u[b];t.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function lb(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const E=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(E.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(E){return!(E!==bn&&n.convert(E)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(E){const T=E===Zi&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(E!==hi&&n.convert(E)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&E!==Gn&&!T)}function l(E){if(E==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";E="mediump"}return E==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const f=t.logarithmicDepthBuffer===!0,u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),p=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),b=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),d=i.getParameter(i.MAX_VERTEX_ATTRIBS),v=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),_=i.getParameter(i.MAX_VARYING_VECTORS),x=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),S=g>0,w=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:u,maxTextures:p,maxVertexTextures:g,maxTextureSize:b,maxCubemapSize:m,maxAttributes:d,maxVertexUniforms:v,maxVaryings:_,maxFragmentUniforms:x,vertexTextures:S,maxSamples:w}}function hb(i){const e=this;let t=null,n=0,s=!1,r=!1;const a=new Vi,o=new et,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,u){const p=f.length!==0||u||n!==0||s;return s=u,n=f.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,u){t=h(f,u,0)},this.setState=function(f,u,p){const g=f.clippingPlanes,b=f.clipIntersection,m=f.clipShadows,d=i.get(f);if(!s||g===null||g.length===0||r&&!m)r?h(null):c();else{const v=r?0:n,_=v*4;let x=d.clippingState||null;l.value=x,x=h(g,u,_,p);for(let S=0;S!==_;++S)x[S]=t[S];d.clippingState=x,this.numIntersection=b?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(f,u,p,g){const b=f!==null?f.length:0;let m=null;if(b!==0){if(m=l.value,g!==!0||m===null){const d=p+b*4,v=u.matrixWorldInverse;o.getNormalMatrix(v),(m===null||m.length<d)&&(m=new Float32Array(d));for(let _=0,x=p;_!==b;++_,x+=4)a.copy(f[_]).applyMatrix4(v,o),a.normal.toArray(m,x),m[x+3]=a.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=b,e.numIntersection=0,m}}function fb(i){let e=new WeakMap;function t(a,o){return o===ja?a.mapping=Qs:o===Nc&&(a.mapping=er),a}function n(a){if(a&&a.isTexture){const o=a.mapping;if(o===ja||o===Nc)if(e.has(a)){const l=e.get(a).texture;return t(l,a.mapping)}else{const l=a.image;if(l&&l.height>0){const c=new _m(l.height);return c.fromEquirectangularTexture(i,a),e.set(a,c),a.addEventListener("dispose",s),t(c.texture,a.mapping)}else return null}}return a}function s(a){const o=a.target;o.removeEventListener("dispose",s);const l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}const Xs=4,mf=[.125,.215,.35,.446,.526,.582],ps=20,ec=new mo,gf=new Ce;let tc=null,nc=0,ic=0,sc=!1;const fs=(1+Math.sqrt(5))/2,ks=1/fs,bf=[new F(-fs,ks,0),new F(fs,ks,0),new F(-ks,0,fs),new F(ks,0,fs),new F(0,fs,-ks),new F(0,fs,ks),new F(-1,1,-1),new F(1,1,-1),new F(-1,1,1),new F(1,1,1)],ub=new F;class dl{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100,r={}){const{size:a=256,position:o=ub}=r;tc=this._renderer.getRenderTarget(),nc=this._renderer.getActiveCubeFace(),ic=this._renderer.getActiveMipmapLevel(),sc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);const l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,n,s,l,o),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=_f(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=xf(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(tc,nc,ic),this._renderer.xr.enabled=sc,e.scissorTest=!1,Ra(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Qs||e.mapping===er?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),tc=this._renderer.getRenderTarget(),nc=this._renderer.getActiveCubeFace(),ic=this._renderer.getActiveMipmapLevel(),sc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:zt,minFilter:zt,generateMipmaps:!1,type:Zi,format:bn,colorSpace:rn,depthBuffer:!1},s=vf(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=vf(e,t,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=db(r)),this._blurMaterial=pb(r,e,t)}return s}_compileMaterial(e){const t=new ft(this._lodPlanes[0],e);this._renderer.compile(t,ec)}_sceneToCubeUV(e,t,n,s,r){const l=new tn(90,1,t,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],f=this._renderer,u=f.autoClear,p=f.toneMapping;f.getClearColor(gf),f.toneMapping=Ki,f.autoClear=!1,f.state.buffers.depth.getReversed()&&(f.setRenderTarget(s),f.clearDepth(),f.setRenderTarget(null));const b=new Ei({name:"PMREM.Background",side:dn,depthWrite:!1,depthTest:!1}),m=new ft(new Kn,b);let d=!1;const v=e.background;v?v.isColor&&(b.color.copy(v),e.background=null,d=!0):(b.color.copy(gf),d=!0);for(let _=0;_<6;_++){const x=_%3;x===0?(l.up.set(0,c[_],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[_],r.y,r.z)):x===1?(l.up.set(0,0,c[_]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[_],r.z)):(l.up.set(0,c[_],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[_]));const S=this._cubeSize;Ra(s,x*S,_>2?S:0,S,S),f.setRenderTarget(s),d&&f.render(m,l),f.render(e,l)}m.geometry.dispose(),m.material.dispose(),f.toneMapping=p,f.autoClear=u,e.background=v}_textureToCubeUV(e,t){const n=this._renderer,s=e.mapping===Qs||e.mapping===er;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=_f()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=xf());const r=s?this._cubemapMaterial:this._equirectMaterial,a=new ft(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=e;const l=this._cubeSize;Ra(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(a,ec)}_applyPMREM(e){const t=this._renderer,n=t.autoClear;t.autoClear=!1;const s=this._lodPlanes.length;for(let r=1;r<s;r++){const a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=bf[(s-r-1)%bf.length];this._blur(e,r-1,r,a,o)}t.autoClear=n}_blur(e,t,n,s,r){const a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,s,"latitudinal",r),this._halfBlur(a,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,a,o){const l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,f=new ft(this._lodPlanes[s],c),u=c.uniforms,p=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*ps-1),b=r/g,m=isFinite(r)?1+Math.floor(h*b):ps;m>ps&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${ps}`);const d=[];let v=0;for(let E=0;E<ps;++E){const T=E/b,M=Math.exp(-T*T/2);d.push(M),E===0?v+=M:E<m&&(v+=2*M)}for(let E=0;E<d.length;E++)d[E]=d[E]/v;u.envMap.value=e.texture,u.samples.value=m,u.weights.value=d,u.latitudinal.value=a==="latitudinal",o&&(u.poleAxis.value=o);const{_lodMax:_}=this;u.dTheta.value=g,u.mipInt.value=_-n;const x=this._sizeLods[s],S=3*x*(s>_-Xs?s-_+Xs:0),w=4*(this._cubeSize-x);Ra(t,S,w,3*x,2*x),l.setRenderTarget(t),l.render(f,ec)}}function db(i){const e=[],t=[],n=[];let s=i;const r=i-Xs+1+mf.length;for(let a=0;a<r;a++){const o=Math.pow(2,s);t.push(o);let l=1/o;a>i-Xs?l=mf[a-i+Xs-1]:a===0&&(l=0),n.push(l);const c=1/(o-2),h=-c,f=1+c,u=[h,h,f,h,f,f,h,h,f,f,h,f],p=6,g=6,b=3,m=2,d=1,v=new Float32Array(b*g*p),_=new Float32Array(m*g*p),x=new Float32Array(d*g*p);for(let w=0;w<p;w++){const E=w%3*2/3-1,T=w>2?0:-1,M=[E,T,0,E+2/3,T,0,E+2/3,T+1,0,E,T,0,E+2/3,T+1,0,E,T+1,0];v.set(M,b*g*w),_.set(u,m*g*w);const y=[w,w,w,w,w,w];x.set(y,d*g*w)}const S=new ot;S.setAttribute("position",new Rt(v,b)),S.setAttribute("uv",new Rt(_,m)),S.setAttribute("faceIndex",new Rt(x,d)),e.push(S),s>Xs&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function vf(i,e,t){const n=new Pi(i,e,t);return n.texture.mapping=co,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Ra(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function pb(i,e,t){const n=new Float32Array(ps),s=new F(0,1,0);return new an({name:"SphericalGaussianBlur",defines:{n:ps,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:lh(),fragmentShader:`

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
		`,blending:Yi,depthTest:!1,depthWrite:!1})}function xf(){return new an({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:lh(),fragmentShader:`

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
		`,blending:Yi,depthTest:!1,depthWrite:!1})}function _f(){return new an({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:lh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Yi,depthTest:!1,depthWrite:!1})}function lh(){return`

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
	`}function mb(i){let e=new WeakMap,t=null;function n(o){if(o&&o.isTexture){const l=o.mapping,c=l===ja||l===Nc,h=l===Qs||l===er;if(c||h){let f=e.get(o);const u=f!==void 0?f.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==u)return t===null&&(t=new dl(i)),f=c?t.fromEquirectangular(o,f):t.fromCubemap(o,f),f.texture.pmremVersion=o.pmremVersion,e.set(o,f),f.texture;if(f!==void 0)return f.texture;{const p=o.image;return c&&p&&p.height>0||h&&p&&s(p)?(t===null&&(t=new dl(i)),f=c?t.fromEquirectangular(o):t.fromCubemap(o),f.texture.pmremVersion=o.pmremVersion,e.set(o,f),o.addEventListener("dispose",r),f.texture):null}}}return o}function s(o){let l=0;const c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){const l=o.target;l.removeEventListener("dispose",r);const c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:a}}function gb(i){const e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const s=t(n);return s===null&&Yr("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function bb(i,e,t,n){const s={},r=new WeakMap;function a(f){const u=f.target;u.index!==null&&e.remove(u.index);for(const g in u.attributes)e.remove(u.attributes[g]);u.removeEventListener("dispose",a),delete s[u.id];const p=r.get(u);p&&(e.remove(p),r.delete(u)),n.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,t.memory.geometries--}function o(f,u){return s[u.id]===!0||(u.addEventListener("dispose",a),s[u.id]=!0,t.memory.geometries++),u}function l(f){const u=f.attributes;for(const p in u)e.update(u[p],i.ARRAY_BUFFER)}function c(f){const u=[],p=f.index,g=f.attributes.position;let b=0;if(p!==null){const v=p.array;b=p.version;for(let _=0,x=v.length;_<x;_+=3){const S=v[_+0],w=v[_+1],E=v[_+2];u.push(S,w,w,E,E,S)}}else if(g!==void 0){const v=g.array;b=g.version;for(let _=0,x=v.length/3-1;_<x;_+=3){const S=_+0,w=_+1,E=_+2;u.push(S,w,w,E,E,S)}}else return;const m=new(Pu(u)?Uu:Vl)(u,1);m.version=b;const d=r.get(f);d&&e.remove(d),r.set(f,m)}function h(f){const u=r.get(f);if(u){const p=f.index;p!==null&&u.version<p.version&&c(f)}else c(f);return r.get(f)}return{get:o,update:l,getWireframeAttribute:h}}function vb(i,e,t){let n;function s(u){n=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,p){i.drawElements(n,p,r,u*a),t.update(p,n,1)}function c(u,p,g){g!==0&&(i.drawElementsInstanced(n,p,r,u*a,g),t.update(p,n,g))}function h(u,p,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,p,0,r,u,0,g);let m=0;for(let d=0;d<g;d++)m+=p[d];t.update(m,n,1)}function f(u,p,g,b){if(g===0)return;const m=e.get("WEBGL_multi_draw");if(m===null)for(let d=0;d<u.length;d++)c(u[d]/a,p[d],b[d]);else{m.multiDrawElementsInstancedWEBGL(n,p,0,r,u,0,b,0,g);let d=0;for(let v=0;v<g;v++)d+=p[v]*b[v];t.update(d,n,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=f}function xb(i){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function _b(i,e,t){const n=new WeakMap,s=new lt;function r(a,o,l){const c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=h!==void 0?h.length:0;let u=n.get(o);if(u===void 0||u.count!==f){let M=function(){E.dispose(),n.delete(o),o.removeEventListener("dispose",M)};u!==void 0&&u.texture.dispose();const p=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,b=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],d=o.morphAttributes.normal||[],v=o.morphAttributes.color||[];let _=0;p===!0&&(_=1),g===!0&&(_=2),b===!0&&(_=3);let x=o.attributes.position.count*_,S=1;x>e.maxTextureSize&&(S=Math.ceil(x/e.maxTextureSize),x=e.maxTextureSize);const w=new Float32Array(x*S*4*f),E=new Lu(w,x,S,f);E.type=Gn,E.needsUpdate=!0;const T=_*4;for(let y=0;y<f;y++){const A=m[y],R=d[y],C=v[y],N=x*S*4*y;for(let k=0;k<A.count;k++){const D=k*T;p===!0&&(s.fromBufferAttribute(A,k),w[N+D+0]=s.x,w[N+D+1]=s.y,w[N+D+2]=s.z,w[N+D+3]=0),g===!0&&(s.fromBufferAttribute(R,k),w[N+D+4]=s.x,w[N+D+5]=s.y,w[N+D+6]=s.z,w[N+D+7]=0),b===!0&&(s.fromBufferAttribute(C,k),w[N+D+8]=s.x,w[N+D+9]=s.y,w[N+D+10]=s.z,w[N+D+11]=C.itemSize===4?s.w:1)}}u={count:f,texture:E,size:new Re(x,S)},n.set(o,u),o.addEventListener("dispose",M)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let p=0;for(let b=0;b<c.length;b++)p+=c[b];const g=o.morphTargetsRelative?1:1-p;l.getUniforms().setValue(i,"morphTargetBaseInfluence",g),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",u.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function yb(i,e,t,n){let s=new WeakMap;function r(l){const c=n.render.frame,h=l.geometry,f=e.get(l,h);if(s.get(f)!==c&&(e.update(f),s.set(f,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){const u=l.skeleton;s.get(u)!==c&&(u.update(),s.set(u,c))}return f}function a(){s=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:a}}const Ku=new Wt,yf=new Ql(1,1),$u=new Lu,Ju=new tm,Zu=new Fu,Mf=[],Sf=[],wf=new Float32Array(16),Ef=new Float32Array(9),Tf=new Float32Array(4);function dr(i,e,t){const n=i[0];if(n<=0||n>0)return i;const s=e*t;let r=Mf[s];if(r===void 0&&(r=new Float32Array(s),Mf[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function Xt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function jt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function go(i,e){let t=Sf[e];t===void 0&&(t=new Int32Array(e),Sf[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Mb(i,e){const t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function Sb(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Xt(t,e))return;i.uniform2fv(this.addr,e),jt(t,e)}}function wb(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Xt(t,e))return;i.uniform3fv(this.addr,e),jt(t,e)}}function Eb(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Xt(t,e))return;i.uniform4fv(this.addr,e),jt(t,e)}}function Tb(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Xt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),jt(t,e)}else{if(Xt(t,n))return;Tf.set(n),i.uniformMatrix2fv(this.addr,!1,Tf),jt(t,n)}}function Ab(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Xt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),jt(t,e)}else{if(Xt(t,n))return;Ef.set(n),i.uniformMatrix3fv(this.addr,!1,Ef),jt(t,n)}}function Rb(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Xt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),jt(t,e)}else{if(Xt(t,n))return;wf.set(n),i.uniformMatrix4fv(this.addr,!1,wf),jt(t,n)}}function Cb(i,e){const t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Pb(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Xt(t,e))return;i.uniform2iv(this.addr,e),jt(t,e)}}function Lb(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Xt(t,e))return;i.uniform3iv(this.addr,e),jt(t,e)}}function Db(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Xt(t,e))return;i.uniform4iv(this.addr,e),jt(t,e)}}function Ib(i,e){const t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function Ub(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Xt(t,e))return;i.uniform2uiv(this.addr,e),jt(t,e)}}function Nb(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Xt(t,e))return;i.uniform3uiv(this.addr,e),jt(t,e)}}function kb(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Xt(t,e))return;i.uniform4uiv(this.addr,e),jt(t,e)}}function Fb(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(yf.compareFunction=Cu,r=yf):r=Ku,t.setTexture2D(e||r,s)}function Ob(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Ju,s)}function zb(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||Zu,s)}function Bb(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||$u,s)}function Hb(i){switch(i){case 5126:return Mb;case 35664:return Sb;case 35665:return wb;case 35666:return Eb;case 35674:return Tb;case 35675:return Ab;case 35676:return Rb;case 5124:case 35670:return Cb;case 35667:case 35671:return Pb;case 35668:case 35672:return Lb;case 35669:case 35673:return Db;case 5125:return Ib;case 36294:return Ub;case 36295:return Nb;case 36296:return kb;case 35678:case 36198:case 36298:case 36306:case 35682:return Fb;case 35679:case 36299:case 36307:return Ob;case 35680:case 36300:case 36308:case 36293:return zb;case 36289:case 36303:case 36311:case 36292:return Bb}}function Vb(i,e){i.uniform1fv(this.addr,e)}function Gb(i,e){const t=dr(e,this.size,2);i.uniform2fv(this.addr,t)}function Wb(i,e){const t=dr(e,this.size,3);i.uniform3fv(this.addr,t)}function Xb(i,e){const t=dr(e,this.size,4);i.uniform4fv(this.addr,t)}function jb(i,e){const t=dr(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function qb(i,e){const t=dr(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function Yb(i,e){const t=dr(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function Kb(i,e){i.uniform1iv(this.addr,e)}function $b(i,e){i.uniform2iv(this.addr,e)}function Jb(i,e){i.uniform3iv(this.addr,e)}function Zb(i,e){i.uniform4iv(this.addr,e)}function Qb(i,e){i.uniform1uiv(this.addr,e)}function ev(i,e){i.uniform2uiv(this.addr,e)}function tv(i,e){i.uniform3uiv(this.addr,e)}function nv(i,e){i.uniform4uiv(this.addr,e)}function iv(i,e,t){const n=this.cache,s=e.length,r=go(t,s);Xt(n,r)||(i.uniform1iv(this.addr,r),jt(n,r));for(let a=0;a!==s;++a)t.setTexture2D(e[a]||Ku,r[a])}function sv(i,e,t){const n=this.cache,s=e.length,r=go(t,s);Xt(n,r)||(i.uniform1iv(this.addr,r),jt(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||Ju,r[a])}function rv(i,e,t){const n=this.cache,s=e.length,r=go(t,s);Xt(n,r)||(i.uniform1iv(this.addr,r),jt(n,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||Zu,r[a])}function av(i,e,t){const n=this.cache,s=e.length,r=go(t,s);Xt(n,r)||(i.uniform1iv(this.addr,r),jt(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||$u,r[a])}function ov(i){switch(i){case 5126:return Vb;case 35664:return Gb;case 35665:return Wb;case 35666:return Xb;case 35674:return jb;case 35675:return qb;case 35676:return Yb;case 5124:case 35670:return Kb;case 35667:case 35671:return $b;case 35668:case 35672:return Jb;case 35669:case 35673:return Zb;case 5125:return Qb;case 36294:return ev;case 36295:return tv;case 36296:return nv;case 35678:case 36198:case 36298:case 36306:case 35682:return iv;case 35679:case 36299:case 36307:return sv;case 35680:case 36300:case 36308:case 36293:return rv;case 36289:case 36303:case 36311:case 36292:return av}}class cv{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Hb(t.type)}}class lv{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=ov(t.type)}}class hv{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const o=s[r];o.setValue(e,t[o.id],n)}}}const rc=/(\w+)(\])?(\[|\.)?/g;function Af(i,e){i.seq.push(e),i.map[e.id]=e}function fv(i,e,t){const n=i.name,s=n.length;for(rc.lastIndex=0;;){const r=rc.exec(n),a=rc.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){Af(t,c===void 0?new cv(o,i,e):new lv(o,i,e));break}else{let f=t.map[o];f===void 0&&(f=new hv(o),Af(t,f)),t=f}}}class Ba{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const r=e.getActiveUniform(t,s),a=e.getUniformLocation(t,r.name);fv(r,a,this)}}setValue(e,t,n,s){const r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){const s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){const o=t[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){const n=[];for(let s=0,r=e.length;s!==r;++s){const a=e[s];a.id in t&&n.push(a)}return n}}function Rf(i,e,t){const n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}const uv=37297;let dv=0;function pv(i,e){const t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){const o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}const Cf=new et;function mv(i){ct._getMatrix(Cf,ct.workingColorSpace,i);const e=`mat3( ${Cf.elements.map(t=>t.toFixed(4))} )`;switch(ct.getTransfer(i)){case Ya:return[e,"LinearTransferOETF"];case _t:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Pf(i,e,t){const n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";const a=/ERROR: 0:(\d+)/.exec(r);if(a){const o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+pv(i.getShaderSource(e),o)}else return r}function gv(i,e){const t=mv(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function bv(i,e){let t;switch(e){case dp:t="Linear";break;case pp:t="Reinhard";break;case mp:t="Cineon";break;case vu:t="ACESFilmic";break;case bp:t="AgX";break;case vp:t="Neutral";break;case gp:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const Ca=new F;function vv(){ct.getLuminanceCoefficients(Ca);const i=Ca.x.toFixed(4),e=Ca.y.toFixed(4),t=Ca.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function xv(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Rr).join(`
`)}function _v(i){const e=[];for(const t in i){const n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function yv(i,e){const t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(e,s),a=r.name;let o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function Rr(i){return i!==""}function Lf(i,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Df(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const Mv=/^[ \t]*#include +<([\w\d./]+)>/gm;function pl(i){return i.replace(Mv,wv)}const Sv=new Map;function wv(i,e){let t=tt[e];if(t===void 0){const n=Sv.get(e);if(n!==void 0)t=tt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return pl(t)}const Ev=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function If(i){return i.replace(Ev,Tv)}function Tv(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Uf(i){let e=`precision ${i.precision} float;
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
#define LOW_PRECISION`),e}function Av(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===gu?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===bu?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===yi&&(e="SHADOWMAP_TYPE_VSM"),e}function Rv(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Qs:case er:e="ENVMAP_TYPE_CUBE";break;case co:e="ENVMAP_TYPE_CUBE_UV";break}return e}function Cv(i){let e="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===er&&(e="ENVMAP_MODE_REFRACTION"),e}function Pv(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Dl:e="ENVMAP_BLENDING_MULTIPLY";break;case fp:e="ENVMAP_BLENDING_MIX";break;case up:e="ENVMAP_BLENDING_ADD";break}return e}function Lv(i){const e=i.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function Dv(i,e,t,n){const s=i.getContext(),r=t.defines;let a=t.vertexShader,o=t.fragmentShader;const l=Av(t),c=Rv(t),h=Cv(t),f=Pv(t),u=Lv(t),p=xv(t),g=_v(r),b=s.createProgram();let m,d,v=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Rr).join(`
`),m.length>0&&(m+=`
`),d=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Rr).join(`
`),d.length>0&&(d+=`
`)):(m=[Uf(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Rr).join(`
`),d=[Uf(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+f:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Ki?"#define TONE_MAPPING":"",t.toneMapping!==Ki?tt.tonemapping_pars_fragment:"",t.toneMapping!==Ki?bv("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",tt.colorspace_pars_fragment,gv("linearToOutputTexel",t.outputColorSpace),vv(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Rr).join(`
`)),a=pl(a),a=Lf(a,t),a=Df(a,t),o=pl(o),o=Lf(o,t),o=Df(o,t),a=If(a),o=If(o),t.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,m=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,d=["#define varying in",t.glslVersion===Rh?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Rh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+d);const _=v+m+a,x=v+d+o,S=Rf(s,s.VERTEX_SHADER,_),w=Rf(s,s.FRAGMENT_SHADER,x);s.attachShader(b,S),s.attachShader(b,w),t.index0AttributeName!==void 0?s.bindAttribLocation(b,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(b,0,"position"),s.linkProgram(b);function E(A){if(i.debug.checkShaderErrors){const R=s.getProgramInfoLog(b)||"",C=s.getShaderInfoLog(S)||"",N=s.getShaderInfoLog(w)||"",k=R.trim(),D=C.trim(),O=N.trim();let I=!0,W=!0;if(s.getProgramParameter(b,s.LINK_STATUS)===!1)if(I=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,b,S,w);else{const q=Pf(s,S,"vertex"),X=Pf(s,w,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(b,s.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+k+`
`+q+`
`+X)}else k!==""?console.warn("THREE.WebGLProgram: Program Info Log:",k):(D===""||O==="")&&(W=!1);W&&(A.diagnostics={runnable:I,programLog:k,vertexShader:{log:D,prefix:m},fragmentShader:{log:O,prefix:d}})}s.deleteShader(S),s.deleteShader(w),T=new Ba(s,b),M=yv(s,b)}let T;this.getUniforms=function(){return T===void 0&&E(this),T};let M;this.getAttributes=function(){return M===void 0&&E(this),M};let y=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return y===!1&&(y=s.getProgramParameter(b,uv)),y},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(b),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=dv++,this.cacheKey=e,this.usedTimes=1,this.program=b,this.vertexShader=S,this.fragmentShader=w,this}let Iv=0;class Uv{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new Nv(e),t.set(e,n)),n}}class Nv{constructor(e){this.id=Iv++,this.code=e,this.usedTimes=0}}function kv(i,e,t,n,s,r,a){const o=new Du,l=new Uv,c=new Set,h=[],f=s.logarithmicDepthBuffer,u=s.vertexTextures;let p=s.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function b(M){return c.add(M),M===0?"uv":`uv${M}`}function m(M,y,A,R,C){const N=R.fog,k=C.geometry,D=M.isMeshStandardMaterial?R.environment:null,O=(M.isMeshStandardMaterial?t:e).get(M.envMap||D),I=O&&O.mapping===co?O.image.height:null,W=g[M.type];M.precision!==null&&(p=s.getMaxPrecision(M.precision),p!==M.precision&&console.warn("THREE.WebGLProgram.getParameters:",M.precision,"not supported, using",p,"instead."));const q=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,X=q!==void 0?q.length:0;let re=0;k.morphAttributes.position!==void 0&&(re=1),k.morphAttributes.normal!==void 0&&(re=2),k.morphAttributes.color!==void 0&&(re=3);let ce,he,ue,j;if(W){const pt=ii[W];ce=pt.vertexShader,he=pt.fragmentShader}else ce=M.vertexShader,he=M.fragmentShader,l.update(M),ue=l.getVertexShaderID(M),j=l.getFragmentShaderID(M);const J=i.getRenderTarget(),oe=i.state.buffers.depth.getReversed(),Le=C.isInstancedMesh===!0,ge=C.isBatchedMesh===!0,Ae=!!M.map,ze=!!M.matcap,z=!!O,Se=!!M.aoMap,te=!!M.lightMap,le=!!M.bumpMap,ee=!!M.normalMap,He=!!M.displacementMap,be=!!M.emissiveMap,we=!!M.metalnessMap,je=!!M.roughnessMap,ye=M.anisotropy>0,U=M.clearcoat>0,P=M.dispersion>0,V=M.iridescence>0,Z=M.sheen>0,Q=M.transmission>0,$=ye&&!!M.anisotropyMap,pe=U&&!!M.clearcoatMap,ae=U&&!!M.clearcoatNormalMap,Me=U&&!!M.clearcoatRoughnessMap,Ee=V&&!!M.iridescenceMap,ne=V&&!!M.iridescenceThicknessMap,se=Z&&!!M.sheenColorMap,Pe=Z&&!!M.sheenRoughnessMap,Ne=!!M.specularMap,xe=!!M.specularColorMap,qe=!!M.specularIntensityMap,B=Q&&!!M.transmissionMap,me=Q&&!!M.thicknessMap,ve=!!M.gradientMap,Ie=!!M.alphaMap,fe=M.alphaTest>0,ie=!!M.alphaHash,ke=!!M.extensions;let $e=Ki;M.toneMapped&&(J===null||J.isXRRenderTarget===!0)&&($e=i.toneMapping);const wt={shaderID:W,shaderType:M.type,shaderName:M.name,vertexShader:ce,fragmentShader:he,defines:M.defines,customVertexShaderID:ue,customFragmentShaderID:j,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:p,batching:ge,batchingColor:ge&&C._colorsTexture!==null,instancing:Le,instancingColor:Le&&C.instanceColor!==null,instancingMorph:Le&&C.morphTexture!==null,supportsVertexTextures:u,outputColorSpace:J===null?i.outputColorSpace:J.isXRRenderTarget===!0?J.texture.colorSpace:rn,alphaToCoverage:!!M.alphaToCoverage,map:Ae,matcap:ze,envMap:z,envMapMode:z&&O.mapping,envMapCubeUVHeight:I,aoMap:Se,lightMap:te,bumpMap:le,normalMap:ee,displacementMap:u&&He,emissiveMap:be,normalMapObjectSpace:ee&&M.normalMapType===wp,normalMapTangentSpace:ee&&M.normalMapType===zl,metalnessMap:we,roughnessMap:je,anisotropy:ye,anisotropyMap:$,clearcoat:U,clearcoatMap:pe,clearcoatNormalMap:ae,clearcoatRoughnessMap:Me,dispersion:P,iridescence:V,iridescenceMap:Ee,iridescenceThicknessMap:ne,sheen:Z,sheenColorMap:se,sheenRoughnessMap:Pe,specularMap:Ne,specularColorMap:xe,specularIntensityMap:qe,transmission:Q,transmissionMap:B,thicknessMap:me,gradientMap:ve,opaque:M.transparent===!1&&M.blending===js&&M.alphaToCoverage===!1,alphaMap:Ie,alphaTest:fe,alphaHash:ie,combine:M.combine,mapUv:Ae&&b(M.map.channel),aoMapUv:Se&&b(M.aoMap.channel),lightMapUv:te&&b(M.lightMap.channel),bumpMapUv:le&&b(M.bumpMap.channel),normalMapUv:ee&&b(M.normalMap.channel),displacementMapUv:He&&b(M.displacementMap.channel),emissiveMapUv:be&&b(M.emissiveMap.channel),metalnessMapUv:we&&b(M.metalnessMap.channel),roughnessMapUv:je&&b(M.roughnessMap.channel),anisotropyMapUv:$&&b(M.anisotropyMap.channel),clearcoatMapUv:pe&&b(M.clearcoatMap.channel),clearcoatNormalMapUv:ae&&b(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Me&&b(M.clearcoatRoughnessMap.channel),iridescenceMapUv:Ee&&b(M.iridescenceMap.channel),iridescenceThicknessMapUv:ne&&b(M.iridescenceThicknessMap.channel),sheenColorMapUv:se&&b(M.sheenColorMap.channel),sheenRoughnessMapUv:Pe&&b(M.sheenRoughnessMap.channel),specularMapUv:Ne&&b(M.specularMap.channel),specularColorMapUv:xe&&b(M.specularColorMap.channel),specularIntensityMapUv:qe&&b(M.specularIntensityMap.channel),transmissionMapUv:B&&b(M.transmissionMap.channel),thicknessMapUv:me&&b(M.thicknessMap.channel),alphaMapUv:Ie&&b(M.alphaMap.channel),vertexTangents:!!k.attributes.tangent&&(ee||ye),vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,pointsUvs:C.isPoints===!0&&!!k.attributes.uv&&(Ae||Ie),fog:!!N,useFog:M.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:M.flatShading===!0&&M.wireframe===!1,sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:oe,skinning:C.isSkinnedMesh===!0,morphTargets:k.morphAttributes.position!==void 0,morphNormals:k.morphAttributes.normal!==void 0,morphColors:k.morphAttributes.color!==void 0,morphTargetsCount:X,morphTextureStride:re,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:M.dithering,shadowMapEnabled:i.shadowMap.enabled&&A.length>0,shadowMapType:i.shadowMap.type,toneMapping:$e,decodeVideoTexture:Ae&&M.map.isVideoTexture===!0&&ct.getTransfer(M.map.colorSpace)===_t,decodeVideoTextureEmissive:be&&M.emissiveMap.isVideoTexture===!0&&ct.getTransfer(M.emissiveMap.colorSpace)===_t,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===Ot,flipSided:M.side===dn,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:ke&&M.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ke&&M.extensions.multiDraw===!0||ge)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return wt.vertexUv1s=c.has(1),wt.vertexUv2s=c.has(2),wt.vertexUv3s=c.has(3),c.clear(),wt}function d(M){const y=[];if(M.shaderID?y.push(M.shaderID):(y.push(M.customVertexShaderID),y.push(M.customFragmentShaderID)),M.defines!==void 0)for(const A in M.defines)y.push(A),y.push(M.defines[A]);return M.isRawShaderMaterial===!1&&(v(y,M),_(y,M),y.push(i.outputColorSpace)),y.push(M.customProgramCacheKey),y.join()}function v(M,y){M.push(y.precision),M.push(y.outputColorSpace),M.push(y.envMapMode),M.push(y.envMapCubeUVHeight),M.push(y.mapUv),M.push(y.alphaMapUv),M.push(y.lightMapUv),M.push(y.aoMapUv),M.push(y.bumpMapUv),M.push(y.normalMapUv),M.push(y.displacementMapUv),M.push(y.emissiveMapUv),M.push(y.metalnessMapUv),M.push(y.roughnessMapUv),M.push(y.anisotropyMapUv),M.push(y.clearcoatMapUv),M.push(y.clearcoatNormalMapUv),M.push(y.clearcoatRoughnessMapUv),M.push(y.iridescenceMapUv),M.push(y.iridescenceThicknessMapUv),M.push(y.sheenColorMapUv),M.push(y.sheenRoughnessMapUv),M.push(y.specularMapUv),M.push(y.specularColorMapUv),M.push(y.specularIntensityMapUv),M.push(y.transmissionMapUv),M.push(y.thicknessMapUv),M.push(y.combine),M.push(y.fogExp2),M.push(y.sizeAttenuation),M.push(y.morphTargetsCount),M.push(y.morphAttributeCount),M.push(y.numDirLights),M.push(y.numPointLights),M.push(y.numSpotLights),M.push(y.numSpotLightMaps),M.push(y.numHemiLights),M.push(y.numRectAreaLights),M.push(y.numDirLightShadows),M.push(y.numPointLightShadows),M.push(y.numSpotLightShadows),M.push(y.numSpotLightShadowsWithMaps),M.push(y.numLightProbes),M.push(y.shadowMapType),M.push(y.toneMapping),M.push(y.numClippingPlanes),M.push(y.numClipIntersection),M.push(y.depthPacking)}function _(M,y){o.disableAll(),y.supportsVertexTextures&&o.enable(0),y.instancing&&o.enable(1),y.instancingColor&&o.enable(2),y.instancingMorph&&o.enable(3),y.matcap&&o.enable(4),y.envMap&&o.enable(5),y.normalMapObjectSpace&&o.enable(6),y.normalMapTangentSpace&&o.enable(7),y.clearcoat&&o.enable(8),y.iridescence&&o.enable(9),y.alphaTest&&o.enable(10),y.vertexColors&&o.enable(11),y.vertexAlphas&&o.enable(12),y.vertexUv1s&&o.enable(13),y.vertexUv2s&&o.enable(14),y.vertexUv3s&&o.enable(15),y.vertexTangents&&o.enable(16),y.anisotropy&&o.enable(17),y.alphaHash&&o.enable(18),y.batching&&o.enable(19),y.dispersion&&o.enable(20),y.batchingColor&&o.enable(21),y.gradientMap&&o.enable(22),M.push(o.mask),o.disableAll(),y.fog&&o.enable(0),y.useFog&&o.enable(1),y.flatShading&&o.enable(2),y.logarithmicDepthBuffer&&o.enable(3),y.reversedDepthBuffer&&o.enable(4),y.skinning&&o.enable(5),y.morphTargets&&o.enable(6),y.morphNormals&&o.enable(7),y.morphColors&&o.enable(8),y.premultipliedAlpha&&o.enable(9),y.shadowMapEnabled&&o.enable(10),y.doubleSided&&o.enable(11),y.flipSided&&o.enable(12),y.useDepthPacking&&o.enable(13),y.dithering&&o.enable(14),y.transmission&&o.enable(15),y.sheen&&o.enable(16),y.opaque&&o.enable(17),y.pointsUvs&&o.enable(18),y.decodeVideoTexture&&o.enable(19),y.decodeVideoTextureEmissive&&o.enable(20),y.alphaToCoverage&&o.enable(21),M.push(o.mask)}function x(M){const y=g[M.type];let A;if(y){const R=ii[y];A=Gl.clone(R.uniforms)}else A=M.uniforms;return A}function S(M,y){let A;for(let R=0,C=h.length;R<C;R++){const N=h[R];if(N.cacheKey===y){A=N,++A.usedTimes;break}}return A===void 0&&(A=new Dv(i,y,M,r),h.push(A)),A}function w(M){if(--M.usedTimes===0){const y=h.indexOf(M);h[y]=h[h.length-1],h.pop(),M.destroy()}}function E(M){l.remove(M)}function T(){l.dispose()}return{getParameters:m,getProgramCacheKey:d,getUniforms:x,acquireProgram:S,releaseProgram:w,releaseShaderCache:E,programs:h,dispose:T}}function Fv(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function Ov(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function Nf(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function kf(){const i=[];let e=0;const t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(f,u,p,g,b,m){let d=i[e];return d===void 0?(d={id:f.id,object:f,geometry:u,material:p,groupOrder:g,renderOrder:f.renderOrder,z:b,group:m},i[e]=d):(d.id=f.id,d.object=f,d.geometry=u,d.material=p,d.groupOrder=g,d.renderOrder=f.renderOrder,d.z=b,d.group=m),e++,d}function o(f,u,p,g,b,m){const d=a(f,u,p,g,b,m);p.transmission>0?n.push(d):p.transparent===!0?s.push(d):t.push(d)}function l(f,u,p,g,b,m){const d=a(f,u,p,g,b,m);p.transmission>0?n.unshift(d):p.transparent===!0?s.unshift(d):t.unshift(d)}function c(f,u){t.length>1&&t.sort(f||Ov),n.length>1&&n.sort(u||Nf),s.length>1&&s.sort(u||Nf)}function h(){for(let f=e,u=i.length;f<u;f++){const p=i[f];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:o,unshift:l,finish:h,sort:c}}function zv(){let i=new WeakMap;function e(n,s){const r=i.get(n);let a;return r===void 0?(a=new kf,i.set(n,[a])):s>=r.length?(a=new kf,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function Bv(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new F,color:new Ce};break;case"SpotLight":t={position:new F,direction:new F,color:new Ce,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new F,color:new Ce,distance:0,decay:0};break;case"HemisphereLight":t={direction:new F,skyColor:new Ce,groundColor:new Ce};break;case"RectAreaLight":t={color:new Ce,position:new F,halfWidth:new F,halfHeight:new F};break}return i[e.id]=t,t}}}function Hv(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Re};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Re};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Re,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}let Vv=0;function Gv(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Wv(i){const e=new Bv,t=Hv(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new F);const s=new F,r=new We,a=new We;function o(c){let h=0,f=0,u=0;for(let M=0;M<9;M++)n.probe[M].set(0,0,0);let p=0,g=0,b=0,m=0,d=0,v=0,_=0,x=0,S=0,w=0,E=0;c.sort(Gv);for(let M=0,y=c.length;M<y;M++){const A=c[M],R=A.color,C=A.intensity,N=A.distance,k=A.shadow&&A.shadow.map?A.shadow.map.texture:null;if(A.isAmbientLight)h+=R.r*C,f+=R.g*C,u+=R.b*C;else if(A.isLightProbe){for(let D=0;D<9;D++)n.probe[D].addScaledVector(A.sh.coefficients[D],C);E++}else if(A.isDirectionalLight){const D=e.get(A);if(D.color.copy(A.color).multiplyScalar(A.intensity),A.castShadow){const O=A.shadow,I=t.get(A);I.shadowIntensity=O.intensity,I.shadowBias=O.bias,I.shadowNormalBias=O.normalBias,I.shadowRadius=O.radius,I.shadowMapSize=O.mapSize,n.directionalShadow[p]=I,n.directionalShadowMap[p]=k,n.directionalShadowMatrix[p]=A.shadow.matrix,v++}n.directional[p]=D,p++}else if(A.isSpotLight){const D=e.get(A);D.position.setFromMatrixPosition(A.matrixWorld),D.color.copy(R).multiplyScalar(C),D.distance=N,D.coneCos=Math.cos(A.angle),D.penumbraCos=Math.cos(A.angle*(1-A.penumbra)),D.decay=A.decay,n.spot[b]=D;const O=A.shadow;if(A.map&&(n.spotLightMap[S]=A.map,S++,O.updateMatrices(A),A.castShadow&&w++),n.spotLightMatrix[b]=O.matrix,A.castShadow){const I=t.get(A);I.shadowIntensity=O.intensity,I.shadowBias=O.bias,I.shadowNormalBias=O.normalBias,I.shadowRadius=O.radius,I.shadowMapSize=O.mapSize,n.spotShadow[b]=I,n.spotShadowMap[b]=k,x++}b++}else if(A.isRectAreaLight){const D=e.get(A);D.color.copy(R).multiplyScalar(C),D.halfWidth.set(A.width*.5,0,0),D.halfHeight.set(0,A.height*.5,0),n.rectArea[m]=D,m++}else if(A.isPointLight){const D=e.get(A);if(D.color.copy(A.color).multiplyScalar(A.intensity),D.distance=A.distance,D.decay=A.decay,A.castShadow){const O=A.shadow,I=t.get(A);I.shadowIntensity=O.intensity,I.shadowBias=O.bias,I.shadowNormalBias=O.normalBias,I.shadowRadius=O.radius,I.shadowMapSize=O.mapSize,I.shadowCameraNear=O.camera.near,I.shadowCameraFar=O.camera.far,n.pointShadow[g]=I,n.pointShadowMap[g]=k,n.pointShadowMatrix[g]=A.shadow.matrix,_++}n.point[g]=D,g++}else if(A.isHemisphereLight){const D=e.get(A);D.skyColor.copy(A.color).multiplyScalar(C),D.groundColor.copy(A.groundColor).multiplyScalar(C),n.hemi[d]=D,d++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=_e.LTC_FLOAT_1,n.rectAreaLTC2=_e.LTC_FLOAT_2):(n.rectAreaLTC1=_e.LTC_HALF_1,n.rectAreaLTC2=_e.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=f,n.ambient[2]=u;const T=n.hash;(T.directionalLength!==p||T.pointLength!==g||T.spotLength!==b||T.rectAreaLength!==m||T.hemiLength!==d||T.numDirectionalShadows!==v||T.numPointShadows!==_||T.numSpotShadows!==x||T.numSpotMaps!==S||T.numLightProbes!==E)&&(n.directional.length=p,n.spot.length=b,n.rectArea.length=m,n.point.length=g,n.hemi.length=d,n.directionalShadow.length=v,n.directionalShadowMap.length=v,n.pointShadow.length=_,n.pointShadowMap.length=_,n.spotShadow.length=x,n.spotShadowMap.length=x,n.directionalShadowMatrix.length=v,n.pointShadowMatrix.length=_,n.spotLightMatrix.length=x+S-w,n.spotLightMap.length=S,n.numSpotLightShadowsWithMaps=w,n.numLightProbes=E,T.directionalLength=p,T.pointLength=g,T.spotLength=b,T.rectAreaLength=m,T.hemiLength=d,T.numDirectionalShadows=v,T.numPointShadows=_,T.numSpotShadows=x,T.numSpotMaps=S,T.numLightProbes=E,n.version=Vv++)}function l(c,h){let f=0,u=0,p=0,g=0,b=0;const m=h.matrixWorldInverse;for(let d=0,v=c.length;d<v;d++){const _=c[d];if(_.isDirectionalLight){const x=n.directional[f];x.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(m),f++}else if(_.isSpotLight){const x=n.spot[p];x.position.setFromMatrixPosition(_.matrixWorld),x.position.applyMatrix4(m),x.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),x.direction.sub(s),x.direction.transformDirection(m),p++}else if(_.isRectAreaLight){const x=n.rectArea[g];x.position.setFromMatrixPosition(_.matrixWorld),x.position.applyMatrix4(m),a.identity(),r.copy(_.matrixWorld),r.premultiply(m),a.extractRotation(r),x.halfWidth.set(_.width*.5,0,0),x.halfHeight.set(0,_.height*.5,0),x.halfWidth.applyMatrix4(a),x.halfHeight.applyMatrix4(a),g++}else if(_.isPointLight){const x=n.point[u];x.position.setFromMatrixPosition(_.matrixWorld),x.position.applyMatrix4(m),u++}else if(_.isHemisphereLight){const x=n.hemi[b];x.direction.setFromMatrixPosition(_.matrixWorld),x.direction.transformDirection(m),b++}}}return{setup:o,setupView:l,state:n}}function Ff(i){const e=new Wv(i),t=[],n=[];function s(h){c.camera=h,t.length=0,n.length=0}function r(h){t.push(h)}function a(h){n.push(h)}function o(){e.setup(t)}function l(h){e.setupView(t,h)}const c={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function Xv(i){let e=new WeakMap;function t(s,r=0){const a=e.get(s);let o;return a===void 0?(o=new Ff(i),e.set(s,[o])):r>=a.length?(o=new Ff(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}const jv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,qv=`uniform sampler2D shadow_pass;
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
}`;function Yv(i,e,t){let n=new Yl;const s=new Re,r=new Re,a=new lt,o=new jm({depthPacking:Sp}),l=new qm,c={},h=t.maxTextureSize,f={[li]:dn,[dn]:li,[Ot]:Ot},u=new an({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Re},radius:{value:4}},vertexShader:jv,fragmentShader:qv}),p=u.clone();p.defines.HORIZONTAL_PASS=1;const g=new ot;g.setAttribute("position",new Rt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const b=new ft(g,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=gu;let d=this.type;this.render=function(w,E,T){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||w.length===0)return;const M=i.getRenderTarget(),y=i.getActiveCubeFace(),A=i.getActiveMipmapLevel(),R=i.state;R.setBlending(Yi),R.buffers.depth.getReversed()===!0?R.buffers.color.setClear(0,0,0,0):R.buffers.color.setClear(1,1,1,1),R.buffers.depth.setTest(!0),R.setScissorTest(!1);const C=d!==yi&&this.type===yi,N=d===yi&&this.type!==yi;for(let k=0,D=w.length;k<D;k++){const O=w[k],I=O.shadow;if(I===void 0){console.warn("THREE.WebGLShadowMap:",O,"has no shadow.");continue}if(I.autoUpdate===!1&&I.needsUpdate===!1)continue;s.copy(I.mapSize);const W=I.getFrameExtents();if(s.multiply(W),r.copy(I.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/W.x),s.x=r.x*W.x,I.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/W.y),s.y=r.y*W.y,I.mapSize.y=r.y)),I.map===null||C===!0||N===!0){const X=this.type!==yi?{minFilter:Jt,magFilter:Jt}:{};I.map!==null&&I.map.dispose(),I.map=new Pi(s.x,s.y,X),I.map.texture.name=O.name+".shadowMap",I.camera.updateProjectionMatrix()}i.setRenderTarget(I.map),i.clear();const q=I.getViewportCount();for(let X=0;X<q;X++){const re=I.getViewport(X);a.set(r.x*re.x,r.y*re.y,r.x*re.z,r.y*re.w),R.viewport(a),I.updateMatrices(O,X),n=I.getFrustum(),x(E,T,I.camera,O,this.type)}I.isPointLightShadow!==!0&&this.type===yi&&v(I,T),I.needsUpdate=!1}d=this.type,m.needsUpdate=!1,i.setRenderTarget(M,y,A)};function v(w,E){const T=e.update(b);u.defines.VSM_SAMPLES!==w.blurSamples&&(u.defines.VSM_SAMPLES=w.blurSamples,p.defines.VSM_SAMPLES=w.blurSamples,u.needsUpdate=!0,p.needsUpdate=!0),w.mapPass===null&&(w.mapPass=new Pi(s.x,s.y)),u.uniforms.shadow_pass.value=w.map.texture,u.uniforms.resolution.value=w.mapSize,u.uniforms.radius.value=w.radius,i.setRenderTarget(w.mapPass),i.clear(),i.renderBufferDirect(E,null,T,u,b,null),p.uniforms.shadow_pass.value=w.mapPass.texture,p.uniforms.resolution.value=w.mapSize,p.uniforms.radius.value=w.radius,i.setRenderTarget(w.map),i.clear(),i.renderBufferDirect(E,null,T,p,b,null)}function _(w,E,T,M){let y=null;const A=T.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(A!==void 0)y=A;else if(y=T.isPointLight===!0?l:o,i.localClippingEnabled&&E.clipShadows===!0&&Array.isArray(E.clippingPlanes)&&E.clippingPlanes.length!==0||E.displacementMap&&E.displacementScale!==0||E.alphaMap&&E.alphaTest>0||E.map&&E.alphaTest>0||E.alphaToCoverage===!0){const R=y.uuid,C=E.uuid;let N=c[R];N===void 0&&(N={},c[R]=N);let k=N[C];k===void 0&&(k=y.clone(),N[C]=k,E.addEventListener("dispose",S)),y=k}if(y.visible=E.visible,y.wireframe=E.wireframe,M===yi?y.side=E.shadowSide!==null?E.shadowSide:E.side:y.side=E.shadowSide!==null?E.shadowSide:f[E.side],y.alphaMap=E.alphaMap,y.alphaTest=E.alphaToCoverage===!0?.5:E.alphaTest,y.map=E.map,y.clipShadows=E.clipShadows,y.clippingPlanes=E.clippingPlanes,y.clipIntersection=E.clipIntersection,y.displacementMap=E.displacementMap,y.displacementScale=E.displacementScale,y.displacementBias=E.displacementBias,y.wireframeLinewidth=E.wireframeLinewidth,y.linewidth=E.linewidth,T.isPointLight===!0&&y.isMeshDistanceMaterial===!0){const R=i.properties.get(y);R.light=T}return y}function x(w,E,T,M,y){if(w.visible===!1)return;if(w.layers.test(E.layers)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&y===yi)&&(!w.frustumCulled||n.intersectsObject(w))){w.modelViewMatrix.multiplyMatrices(T.matrixWorldInverse,w.matrixWorld);const C=e.update(w),N=w.material;if(Array.isArray(N)){const k=C.groups;for(let D=0,O=k.length;D<O;D++){const I=k[D],W=N[I.materialIndex];if(W&&W.visible){const q=_(w,W,M,y);w.onBeforeShadow(i,w,E,T,C,q,I),i.renderBufferDirect(T,null,C,q,w,I),w.onAfterShadow(i,w,E,T,C,q,I)}}}else if(N.visible){const k=_(w,N,M,y);w.onBeforeShadow(i,w,E,T,C,k,null),i.renderBufferDirect(T,null,C,k,w,null),w.onAfterShadow(i,w,E,T,C,k,null)}}const R=w.children;for(let C=0,N=R.length;C<N;C++)x(R[C],E,T,M,y)}function S(w){w.target.removeEventListener("dispose",S);for(const T in c){const M=c[T],y=w.target.uuid;y in M&&(M[y].dispose(),delete M[y])}}}const Kv={[Rc]:Cc,[Pc]:Ic,[Lc]:Uc,[Zs]:Dc,[Cc]:Rc,[Ic]:Pc,[Uc]:Lc,[Dc]:Zs};function $v(i,e){function t(){let B=!1;const me=new lt;let ve=null;const Ie=new lt(0,0,0,0);return{setMask:function(fe){ve!==fe&&!B&&(i.colorMask(fe,fe,fe,fe),ve=fe)},setLocked:function(fe){B=fe},setClear:function(fe,ie,ke,$e,wt){wt===!0&&(fe*=$e,ie*=$e,ke*=$e),me.set(fe,ie,ke,$e),Ie.equals(me)===!1&&(i.clearColor(fe,ie,ke,$e),Ie.copy(me))},reset:function(){B=!1,ve=null,Ie.set(-1,0,0,0)}}}function n(){let B=!1,me=!1,ve=null,Ie=null,fe=null;return{setReversed:function(ie){if(me!==ie){const ke=e.get("EXT_clip_control");ie?ke.clipControlEXT(ke.LOWER_LEFT_EXT,ke.ZERO_TO_ONE_EXT):ke.clipControlEXT(ke.LOWER_LEFT_EXT,ke.NEGATIVE_ONE_TO_ONE_EXT),me=ie;const $e=fe;fe=null,this.setClear($e)}},getReversed:function(){return me},setTest:function(ie){ie?J(i.DEPTH_TEST):oe(i.DEPTH_TEST)},setMask:function(ie){ve!==ie&&!B&&(i.depthMask(ie),ve=ie)},setFunc:function(ie){if(me&&(ie=Kv[ie]),Ie!==ie){switch(ie){case Rc:i.depthFunc(i.NEVER);break;case Cc:i.depthFunc(i.ALWAYS);break;case Pc:i.depthFunc(i.LESS);break;case Zs:i.depthFunc(i.LEQUAL);break;case Lc:i.depthFunc(i.EQUAL);break;case Dc:i.depthFunc(i.GEQUAL);break;case Ic:i.depthFunc(i.GREATER);break;case Uc:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Ie=ie}},setLocked:function(ie){B=ie},setClear:function(ie){fe!==ie&&(me&&(ie=1-ie),i.clearDepth(ie),fe=ie)},reset:function(){B=!1,ve=null,Ie=null,fe=null,me=!1}}}function s(){let B=!1,me=null,ve=null,Ie=null,fe=null,ie=null,ke=null,$e=null,wt=null;return{setTest:function(pt){B||(pt?J(i.STENCIL_TEST):oe(i.STENCIL_TEST))},setMask:function(pt){me!==pt&&!B&&(i.stencilMask(pt),me=pt)},setFunc:function(pt,ui,Zn){(ve!==pt||Ie!==ui||fe!==Zn)&&(i.stencilFunc(pt,ui,Zn),ve=pt,Ie=ui,fe=Zn)},setOp:function(pt,ui,Zn){(ie!==pt||ke!==ui||$e!==Zn)&&(i.stencilOp(pt,ui,Zn),ie=pt,ke=ui,$e=Zn)},setLocked:function(pt){B=pt},setClear:function(pt){wt!==pt&&(i.clearStencil(pt),wt=pt)},reset:function(){B=!1,me=null,ve=null,Ie=null,fe=null,ie=null,ke=null,$e=null,wt=null}}}const r=new t,a=new n,o=new s,l=new WeakMap,c=new WeakMap;let h={},f={},u=new WeakMap,p=[],g=null,b=!1,m=null,d=null,v=null,_=null,x=null,S=null,w=null,E=new Ce(0,0,0),T=0,M=!1,y=null,A=null,R=null,C=null,N=null;const k=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let D=!1,O=0;const I=i.getParameter(i.VERSION);I.indexOf("WebGL")!==-1?(O=parseFloat(/^WebGL (\d)/.exec(I)[1]),D=O>=1):I.indexOf("OpenGL ES")!==-1&&(O=parseFloat(/^OpenGL ES (\d)/.exec(I)[1]),D=O>=2);let W=null,q={};const X=i.getParameter(i.SCISSOR_BOX),re=i.getParameter(i.VIEWPORT),ce=new lt().fromArray(X),he=new lt().fromArray(re);function ue(B,me,ve,Ie){const fe=new Uint8Array(4),ie=i.createTexture();i.bindTexture(B,ie),i.texParameteri(B,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(B,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let ke=0;ke<ve;ke++)B===i.TEXTURE_3D||B===i.TEXTURE_2D_ARRAY?i.texImage3D(me,0,i.RGBA,1,1,Ie,0,i.RGBA,i.UNSIGNED_BYTE,fe):i.texImage2D(me+ke,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,fe);return ie}const j={};j[i.TEXTURE_2D]=ue(i.TEXTURE_2D,i.TEXTURE_2D,1),j[i.TEXTURE_CUBE_MAP]=ue(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),j[i.TEXTURE_2D_ARRAY]=ue(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),j[i.TEXTURE_3D]=ue(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),J(i.DEPTH_TEST),a.setFunc(Zs),le(!1),ee(xh),J(i.CULL_FACE),Se(Yi);function J(B){h[B]!==!0&&(i.enable(B),h[B]=!0)}function oe(B){h[B]!==!1&&(i.disable(B),h[B]=!1)}function Le(B,me){return f[B]!==me?(i.bindFramebuffer(B,me),f[B]=me,B===i.DRAW_FRAMEBUFFER&&(f[i.FRAMEBUFFER]=me),B===i.FRAMEBUFFER&&(f[i.DRAW_FRAMEBUFFER]=me),!0):!1}function ge(B,me){let ve=p,Ie=!1;if(B){ve=u.get(me),ve===void 0&&(ve=[],u.set(me,ve));const fe=B.textures;if(ve.length!==fe.length||ve[0]!==i.COLOR_ATTACHMENT0){for(let ie=0,ke=fe.length;ie<ke;ie++)ve[ie]=i.COLOR_ATTACHMENT0+ie;ve.length=fe.length,Ie=!0}}else ve[0]!==i.BACK&&(ve[0]=i.BACK,Ie=!0);Ie&&i.drawBuffers(ve)}function Ae(B){return g!==B?(i.useProgram(B),g=B,!0):!1}const ze={[ds]:i.FUNC_ADD,[Yd]:i.FUNC_SUBTRACT,[Kd]:i.FUNC_REVERSE_SUBTRACT};ze[$d]=i.MIN,ze[Jd]=i.MAX;const z={[Zd]:i.ZERO,[Qd]:i.ONE,[ep]:i.SRC_COLOR,[Tc]:i.SRC_ALPHA,[ap]:i.SRC_ALPHA_SATURATE,[sp]:i.DST_COLOR,[np]:i.DST_ALPHA,[tp]:i.ONE_MINUS_SRC_COLOR,[Ac]:i.ONE_MINUS_SRC_ALPHA,[rp]:i.ONE_MINUS_DST_COLOR,[ip]:i.ONE_MINUS_DST_ALPHA,[op]:i.CONSTANT_COLOR,[cp]:i.ONE_MINUS_CONSTANT_COLOR,[lp]:i.CONSTANT_ALPHA,[hp]:i.ONE_MINUS_CONSTANT_ALPHA};function Se(B,me,ve,Ie,fe,ie,ke,$e,wt,pt){if(B===Yi){b===!0&&(oe(i.BLEND),b=!1);return}if(b===!1&&(J(i.BLEND),b=!0),B!==qd){if(B!==m||pt!==M){if((d!==ds||x!==ds)&&(i.blendEquation(i.FUNC_ADD),d=ds,x=ds),pt)switch(B){case js:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case _h:i.blendFunc(i.ONE,i.ONE);break;case yh:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Mh:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",B);break}else switch(B){case js:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case _h:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case yh:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Mh:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",B);break}v=null,_=null,S=null,w=null,E.set(0,0,0),T=0,m=B,M=pt}return}fe=fe||me,ie=ie||ve,ke=ke||Ie,(me!==d||fe!==x)&&(i.blendEquationSeparate(ze[me],ze[fe]),d=me,x=fe),(ve!==v||Ie!==_||ie!==S||ke!==w)&&(i.blendFuncSeparate(z[ve],z[Ie],z[ie],z[ke]),v=ve,_=Ie,S=ie,w=ke),($e.equals(E)===!1||wt!==T)&&(i.blendColor($e.r,$e.g,$e.b,wt),E.copy($e),T=wt),m=B,M=!1}function te(B,me){B.side===Ot?oe(i.CULL_FACE):J(i.CULL_FACE);let ve=B.side===dn;me&&(ve=!ve),le(ve),B.blending===js&&B.transparent===!1?Se(Yi):Se(B.blending,B.blendEquation,B.blendSrc,B.blendDst,B.blendEquationAlpha,B.blendSrcAlpha,B.blendDstAlpha,B.blendColor,B.blendAlpha,B.premultipliedAlpha),a.setFunc(B.depthFunc),a.setTest(B.depthTest),a.setMask(B.depthWrite),r.setMask(B.colorWrite);const Ie=B.stencilWrite;o.setTest(Ie),Ie&&(o.setMask(B.stencilWriteMask),o.setFunc(B.stencilFunc,B.stencilRef,B.stencilFuncMask),o.setOp(B.stencilFail,B.stencilZFail,B.stencilZPass)),be(B.polygonOffset,B.polygonOffsetFactor,B.polygonOffsetUnits),B.alphaToCoverage===!0?J(i.SAMPLE_ALPHA_TO_COVERAGE):oe(i.SAMPLE_ALPHA_TO_COVERAGE)}function le(B){y!==B&&(B?i.frontFace(i.CW):i.frontFace(i.CCW),y=B)}function ee(B){B!==Xd?(J(i.CULL_FACE),B!==A&&(B===xh?i.cullFace(i.BACK):B===jd?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):oe(i.CULL_FACE),A=B}function He(B){B!==R&&(D&&i.lineWidth(B),R=B)}function be(B,me,ve){B?(J(i.POLYGON_OFFSET_FILL),(C!==me||N!==ve)&&(i.polygonOffset(me,ve),C=me,N=ve)):oe(i.POLYGON_OFFSET_FILL)}function we(B){B?J(i.SCISSOR_TEST):oe(i.SCISSOR_TEST)}function je(B){B===void 0&&(B=i.TEXTURE0+k-1),W!==B&&(i.activeTexture(B),W=B)}function ye(B,me,ve){ve===void 0&&(W===null?ve=i.TEXTURE0+k-1:ve=W);let Ie=q[ve];Ie===void 0&&(Ie={type:void 0,texture:void 0},q[ve]=Ie),(Ie.type!==B||Ie.texture!==me)&&(W!==ve&&(i.activeTexture(ve),W=ve),i.bindTexture(B,me||j[B]),Ie.type=B,Ie.texture=me)}function U(){const B=q[W];B!==void 0&&B.type!==void 0&&(i.bindTexture(B.type,null),B.type=void 0,B.texture=void 0)}function P(){try{i.compressedTexImage2D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function V(){try{i.compressedTexImage3D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function Z(){try{i.texSubImage2D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function Q(){try{i.texSubImage3D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function $(){try{i.compressedTexSubImage2D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function pe(){try{i.compressedTexSubImage3D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function ae(){try{i.texStorage2D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function Me(){try{i.texStorage3D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function Ee(){try{i.texImage2D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function ne(){try{i.texImage3D(...arguments)}catch(B){console.error("THREE.WebGLState:",B)}}function se(B){ce.equals(B)===!1&&(i.scissor(B.x,B.y,B.z,B.w),ce.copy(B))}function Pe(B){he.equals(B)===!1&&(i.viewport(B.x,B.y,B.z,B.w),he.copy(B))}function Ne(B,me){let ve=c.get(me);ve===void 0&&(ve=new WeakMap,c.set(me,ve));let Ie=ve.get(B);Ie===void 0&&(Ie=i.getUniformBlockIndex(me,B.name),ve.set(B,Ie))}function xe(B,me){const Ie=c.get(me).get(B);l.get(me)!==Ie&&(i.uniformBlockBinding(me,Ie,B.__bindingPointIndex),l.set(me,Ie))}function qe(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},W=null,q={},f={},u=new WeakMap,p=[],g=null,b=!1,m=null,d=null,v=null,_=null,x=null,S=null,w=null,E=new Ce(0,0,0),T=0,M=!1,y=null,A=null,R=null,C=null,N=null,ce.set(0,0,i.canvas.width,i.canvas.height),he.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:J,disable:oe,bindFramebuffer:Le,drawBuffers:ge,useProgram:Ae,setBlending:Se,setMaterial:te,setFlipSided:le,setCullFace:ee,setLineWidth:He,setPolygonOffset:be,setScissorTest:we,activeTexture:je,bindTexture:ye,unbindTexture:U,compressedTexImage2D:P,compressedTexImage3D:V,texImage2D:Ee,texImage3D:ne,updateUBOMapping:Ne,uniformBlockBinding:xe,texStorage2D:ae,texStorage3D:Me,texSubImage2D:Z,texSubImage3D:Q,compressedTexSubImage2D:$,compressedTexSubImage3D:pe,scissor:se,viewport:Pe,reset:qe}}function Jv(i,e,t,n,s,r,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Re,h=new WeakMap;let f;const u=new WeakMap;let p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(U,P){return p?new OffscreenCanvas(U,P):qr("canvas")}function b(U,P,V){let Z=1;const Q=ye(U);if((Q.width>V||Q.height>V)&&(Z=V/Math.max(Q.width,Q.height)),Z<1)if(typeof HTMLImageElement<"u"&&U instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&U instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&U instanceof ImageBitmap||typeof VideoFrame<"u"&&U instanceof VideoFrame){const $=Math.floor(Z*Q.width),pe=Math.floor(Z*Q.height);f===void 0&&(f=g($,pe));const ae=P?g($,pe):f;return ae.width=$,ae.height=pe,ae.getContext("2d").drawImage(U,0,0,$,pe),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+$+"x"+pe+")."),ae}else return"data"in U&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),U;return U}function m(U){return U.generateMipmaps}function d(U){i.generateMipmap(U)}function v(U){return U.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:U.isWebGL3DRenderTarget?i.TEXTURE_3D:U.isWebGLArrayRenderTarget||U.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function _(U,P,V,Z,Q=!1){if(U!==null){if(i[U]!==void 0)return i[U];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+U+"'")}let $=P;if(P===i.RED&&(V===i.FLOAT&&($=i.R32F),V===i.HALF_FLOAT&&($=i.R16F),V===i.UNSIGNED_BYTE&&($=i.R8)),P===i.RED_INTEGER&&(V===i.UNSIGNED_BYTE&&($=i.R8UI),V===i.UNSIGNED_SHORT&&($=i.R16UI),V===i.UNSIGNED_INT&&($=i.R32UI),V===i.BYTE&&($=i.R8I),V===i.SHORT&&($=i.R16I),V===i.INT&&($=i.R32I)),P===i.RG&&(V===i.FLOAT&&($=i.RG32F),V===i.HALF_FLOAT&&($=i.RG16F),V===i.UNSIGNED_BYTE&&($=i.RG8)),P===i.RG_INTEGER&&(V===i.UNSIGNED_BYTE&&($=i.RG8UI),V===i.UNSIGNED_SHORT&&($=i.RG16UI),V===i.UNSIGNED_INT&&($=i.RG32UI),V===i.BYTE&&($=i.RG8I),V===i.SHORT&&($=i.RG16I),V===i.INT&&($=i.RG32I)),P===i.RGB_INTEGER&&(V===i.UNSIGNED_BYTE&&($=i.RGB8UI),V===i.UNSIGNED_SHORT&&($=i.RGB16UI),V===i.UNSIGNED_INT&&($=i.RGB32UI),V===i.BYTE&&($=i.RGB8I),V===i.SHORT&&($=i.RGB16I),V===i.INT&&($=i.RGB32I)),P===i.RGBA_INTEGER&&(V===i.UNSIGNED_BYTE&&($=i.RGBA8UI),V===i.UNSIGNED_SHORT&&($=i.RGBA16UI),V===i.UNSIGNED_INT&&($=i.RGBA32UI),V===i.BYTE&&($=i.RGBA8I),V===i.SHORT&&($=i.RGBA16I),V===i.INT&&($=i.RGBA32I)),P===i.RGB&&(V===i.UNSIGNED_INT_5_9_9_9_REV&&($=i.RGB9_E5),V===i.UNSIGNED_INT_10F_11F_11F_REV&&($=i.R11F_G11F_B10F)),P===i.RGBA){const pe=Q?Ya:ct.getTransfer(Z);V===i.FLOAT&&($=i.RGBA32F),V===i.HALF_FLOAT&&($=i.RGBA16F),V===i.UNSIGNED_BYTE&&($=pe===_t?i.SRGB8_ALPHA8:i.RGBA8),V===i.UNSIGNED_SHORT_4_4_4_4&&($=i.RGBA4),V===i.UNSIGNED_SHORT_5_5_5_1&&($=i.RGB5_A1)}return($===i.R16F||$===i.R32F||$===i.RG16F||$===i.RG32F||$===i.RGBA16F||$===i.RGBA32F)&&e.get("EXT_color_buffer_float"),$}function x(U,P){let V;return U?P===null||P===Ji||P===Vr?V=i.DEPTH24_STENCIL8:P===Gn?V=i.DEPTH32F_STENCIL8:P===Hr&&(V=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):P===null||P===Ji||P===Vr?V=i.DEPTH_COMPONENT24:P===Gn?V=i.DEPTH_COMPONENT32F:P===Hr&&(V=i.DEPTH_COMPONENT16),V}function S(U,P){return m(U)===!0||U.isFramebufferTexture&&U.minFilter!==Jt&&U.minFilter!==zt?Math.log2(Math.max(P.width,P.height))+1:U.mipmaps!==void 0&&U.mipmaps.length>0?U.mipmaps.length:U.isCompressedTexture&&Array.isArray(U.image)?P.mipmaps.length:1}function w(U){const P=U.target;P.removeEventListener("dispose",w),T(P),P.isVideoTexture&&h.delete(P)}function E(U){const P=U.target;P.removeEventListener("dispose",E),y(P)}function T(U){const P=n.get(U);if(P.__webglInit===void 0)return;const V=U.source,Z=u.get(V);if(Z){const Q=Z[P.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&M(U),Object.keys(Z).length===0&&u.delete(V)}n.remove(U)}function M(U){const P=n.get(U);i.deleteTexture(P.__webglTexture);const V=U.source,Z=u.get(V);delete Z[P.__cacheKey],a.memory.textures--}function y(U){const P=n.get(U);if(U.depthTexture&&(U.depthTexture.dispose(),n.remove(U.depthTexture)),U.isWebGLCubeRenderTarget)for(let Z=0;Z<6;Z++){if(Array.isArray(P.__webglFramebuffer[Z]))for(let Q=0;Q<P.__webglFramebuffer[Z].length;Q++)i.deleteFramebuffer(P.__webglFramebuffer[Z][Q]);else i.deleteFramebuffer(P.__webglFramebuffer[Z]);P.__webglDepthbuffer&&i.deleteRenderbuffer(P.__webglDepthbuffer[Z])}else{if(Array.isArray(P.__webglFramebuffer))for(let Z=0;Z<P.__webglFramebuffer.length;Z++)i.deleteFramebuffer(P.__webglFramebuffer[Z]);else i.deleteFramebuffer(P.__webglFramebuffer);if(P.__webglDepthbuffer&&i.deleteRenderbuffer(P.__webglDepthbuffer),P.__webglMultisampledFramebuffer&&i.deleteFramebuffer(P.__webglMultisampledFramebuffer),P.__webglColorRenderbuffer)for(let Z=0;Z<P.__webglColorRenderbuffer.length;Z++)P.__webglColorRenderbuffer[Z]&&i.deleteRenderbuffer(P.__webglColorRenderbuffer[Z]);P.__webglDepthRenderbuffer&&i.deleteRenderbuffer(P.__webglDepthRenderbuffer)}const V=U.textures;for(let Z=0,Q=V.length;Z<Q;Z++){const $=n.get(V[Z]);$.__webglTexture&&(i.deleteTexture($.__webglTexture),a.memory.textures--),n.remove(V[Z])}n.remove(U)}let A=0;function R(){A=0}function C(){const U=A;return U>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+U+" texture units while this GPU supports only "+s.maxTextures),A+=1,U}function N(U){const P=[];return P.push(U.wrapS),P.push(U.wrapT),P.push(U.wrapR||0),P.push(U.magFilter),P.push(U.minFilter),P.push(U.anisotropy),P.push(U.internalFormat),P.push(U.format),P.push(U.type),P.push(U.generateMipmaps),P.push(U.premultiplyAlpha),P.push(U.flipY),P.push(U.unpackAlignment),P.push(U.colorSpace),P.join()}function k(U,P){const V=n.get(U);if(U.isVideoTexture&&we(U),U.isRenderTargetTexture===!1&&U.isExternalTexture!==!0&&U.version>0&&V.__version!==U.version){const Z=U.image;if(Z===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Z.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{j(V,U,P);return}}else U.isExternalTexture&&(V.__webglTexture=U.sourceTexture?U.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,V.__webglTexture,i.TEXTURE0+P)}function D(U,P){const V=n.get(U);if(U.isRenderTargetTexture===!1&&U.version>0&&V.__version!==U.version){j(V,U,P);return}t.bindTexture(i.TEXTURE_2D_ARRAY,V.__webglTexture,i.TEXTURE0+P)}function O(U,P){const V=n.get(U);if(U.isRenderTargetTexture===!1&&U.version>0&&V.__version!==U.version){j(V,U,P);return}t.bindTexture(i.TEXTURE_3D,V.__webglTexture,i.TEXTURE0+P)}function I(U,P){const V=n.get(U);if(U.version>0&&V.__version!==U.version){J(V,U,P);return}t.bindTexture(i.TEXTURE_CUBE_MAP,V.__webglTexture,i.TEXTURE0+P)}const W={[Un]:i.REPEAT,[Xi]:i.CLAMP_TO_EDGE,[qa]:i.MIRRORED_REPEAT},q={[Jt]:i.NEAREST,[_u]:i.NEAREST_MIPMAP_NEAREST,[Ar]:i.NEAREST_MIPMAP_LINEAR,[zt]:i.LINEAR,[Na]:i.LINEAR_MIPMAP_NEAREST,[fn]:i.LINEAR_MIPMAP_LINEAR},X={[Ep]:i.NEVER,[Lp]:i.ALWAYS,[Tp]:i.LESS,[Cu]:i.LEQUAL,[Ap]:i.EQUAL,[Pp]:i.GEQUAL,[Rp]:i.GREATER,[Cp]:i.NOTEQUAL};function re(U,P){if(P.type===Gn&&e.has("OES_texture_float_linear")===!1&&(P.magFilter===zt||P.magFilter===Na||P.magFilter===Ar||P.magFilter===fn||P.minFilter===zt||P.minFilter===Na||P.minFilter===Ar||P.minFilter===fn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(U,i.TEXTURE_WRAP_S,W[P.wrapS]),i.texParameteri(U,i.TEXTURE_WRAP_T,W[P.wrapT]),(U===i.TEXTURE_3D||U===i.TEXTURE_2D_ARRAY)&&i.texParameteri(U,i.TEXTURE_WRAP_R,W[P.wrapR]),i.texParameteri(U,i.TEXTURE_MAG_FILTER,q[P.magFilter]),i.texParameteri(U,i.TEXTURE_MIN_FILTER,q[P.minFilter]),P.compareFunction&&(i.texParameteri(U,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(U,i.TEXTURE_COMPARE_FUNC,X[P.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(P.magFilter===Jt||P.minFilter!==Ar&&P.minFilter!==fn||P.type===Gn&&e.has("OES_texture_float_linear")===!1)return;if(P.anisotropy>1||n.get(P).__currentAnisotropy){const V=e.get("EXT_texture_filter_anisotropic");i.texParameterf(U,V.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(P.anisotropy,s.getMaxAnisotropy())),n.get(P).__currentAnisotropy=P.anisotropy}}}function ce(U,P){let V=!1;U.__webglInit===void 0&&(U.__webglInit=!0,P.addEventListener("dispose",w));const Z=P.source;let Q=u.get(Z);Q===void 0&&(Q={},u.set(Z,Q));const $=N(P);if($!==U.__cacheKey){Q[$]===void 0&&(Q[$]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,V=!0),Q[$].usedTimes++;const pe=Q[U.__cacheKey];pe!==void 0&&(Q[U.__cacheKey].usedTimes--,pe.usedTimes===0&&M(P)),U.__cacheKey=$,U.__webglTexture=Q[$].texture}return V}function he(U,P,V){return Math.floor(Math.floor(U/V)/P)}function ue(U,P,V,Z){const $=U.updateRanges;if($.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,P.width,P.height,V,Z,P.data);else{$.sort((ne,se)=>ne.start-se.start);let pe=0;for(let ne=1;ne<$.length;ne++){const se=$[pe],Pe=$[ne],Ne=se.start+se.count,xe=he(Pe.start,P.width,4),qe=he(se.start,P.width,4);Pe.start<=Ne+1&&xe===qe&&he(Pe.start+Pe.count-1,P.width,4)===xe?se.count=Math.max(se.count,Pe.start+Pe.count-se.start):(++pe,$[pe]=Pe)}$.length=pe+1;const ae=i.getParameter(i.UNPACK_ROW_LENGTH),Me=i.getParameter(i.UNPACK_SKIP_PIXELS),Ee=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,P.width);for(let ne=0,se=$.length;ne<se;ne++){const Pe=$[ne],Ne=Math.floor(Pe.start/4),xe=Math.ceil(Pe.count/4),qe=Ne%P.width,B=Math.floor(Ne/P.width),me=xe,ve=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,qe),i.pixelStorei(i.UNPACK_SKIP_ROWS,B),t.texSubImage2D(i.TEXTURE_2D,0,qe,B,me,ve,V,Z,P.data)}U.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,ae),i.pixelStorei(i.UNPACK_SKIP_PIXELS,Me),i.pixelStorei(i.UNPACK_SKIP_ROWS,Ee)}}function j(U,P,V){let Z=i.TEXTURE_2D;(P.isDataArrayTexture||P.isCompressedArrayTexture)&&(Z=i.TEXTURE_2D_ARRAY),P.isData3DTexture&&(Z=i.TEXTURE_3D);const Q=ce(U,P),$=P.source;t.bindTexture(Z,U.__webglTexture,i.TEXTURE0+V);const pe=n.get($);if($.version!==pe.__version||Q===!0){t.activeTexture(i.TEXTURE0+V);const ae=ct.getPrimaries(ct.workingColorSpace),Me=P.colorSpace===Gi?null:ct.getPrimaries(P.colorSpace),Ee=P.colorSpace===Gi||ae===Me?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,P.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,P.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,P.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ee);let ne=b(P.image,!1,s.maxTextureSize);ne=je(P,ne);const se=r.convert(P.format,P.colorSpace),Pe=r.convert(P.type);let Ne=_(P.internalFormat,se,Pe,P.colorSpace,P.isVideoTexture);re(Z,P);let xe;const qe=P.mipmaps,B=P.isVideoTexture!==!0,me=pe.__version===void 0||Q===!0,ve=$.dataReady,Ie=S(P,ne);if(P.isDepthTexture)Ne=x(P.format===Wr,P.type),me&&(B?t.texStorage2D(i.TEXTURE_2D,1,Ne,ne.width,ne.height):t.texImage2D(i.TEXTURE_2D,0,Ne,ne.width,ne.height,0,se,Pe,null));else if(P.isDataTexture)if(qe.length>0){B&&me&&t.texStorage2D(i.TEXTURE_2D,Ie,Ne,qe[0].width,qe[0].height);for(let fe=0,ie=qe.length;fe<ie;fe++)xe=qe[fe],B?ve&&t.texSubImage2D(i.TEXTURE_2D,fe,0,0,xe.width,xe.height,se,Pe,xe.data):t.texImage2D(i.TEXTURE_2D,fe,Ne,xe.width,xe.height,0,se,Pe,xe.data);P.generateMipmaps=!1}else B?(me&&t.texStorage2D(i.TEXTURE_2D,Ie,Ne,ne.width,ne.height),ve&&ue(P,ne,se,Pe)):t.texImage2D(i.TEXTURE_2D,0,Ne,ne.width,ne.height,0,se,Pe,ne.data);else if(P.isCompressedTexture)if(P.isCompressedArrayTexture){B&&me&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ie,Ne,qe[0].width,qe[0].height,ne.depth);for(let fe=0,ie=qe.length;fe<ie;fe++)if(xe=qe[fe],P.format!==bn)if(se!==null)if(B){if(ve)if(P.layerUpdates.size>0){const ke=pf(xe.width,xe.height,P.format,P.type);for(const $e of P.layerUpdates){const wt=xe.data.subarray($e*ke/xe.data.BYTES_PER_ELEMENT,($e+1)*ke/xe.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,fe,0,0,$e,xe.width,xe.height,1,se,wt)}P.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,fe,0,0,0,xe.width,xe.height,ne.depth,se,xe.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,fe,Ne,xe.width,xe.height,ne.depth,0,xe.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else B?ve&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,fe,0,0,0,xe.width,xe.height,ne.depth,se,Pe,xe.data):t.texImage3D(i.TEXTURE_2D_ARRAY,fe,Ne,xe.width,xe.height,ne.depth,0,se,Pe,xe.data)}else{B&&me&&t.texStorage2D(i.TEXTURE_2D,Ie,Ne,qe[0].width,qe[0].height);for(let fe=0,ie=qe.length;fe<ie;fe++)xe=qe[fe],P.format!==bn?se!==null?B?ve&&t.compressedTexSubImage2D(i.TEXTURE_2D,fe,0,0,xe.width,xe.height,se,xe.data):t.compressedTexImage2D(i.TEXTURE_2D,fe,Ne,xe.width,xe.height,0,xe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):B?ve&&t.texSubImage2D(i.TEXTURE_2D,fe,0,0,xe.width,xe.height,se,Pe,xe.data):t.texImage2D(i.TEXTURE_2D,fe,Ne,xe.width,xe.height,0,se,Pe,xe.data)}else if(P.isDataArrayTexture)if(B){if(me&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ie,Ne,ne.width,ne.height,ne.depth),ve)if(P.layerUpdates.size>0){const fe=pf(ne.width,ne.height,P.format,P.type);for(const ie of P.layerUpdates){const ke=ne.data.subarray(ie*fe/ne.data.BYTES_PER_ELEMENT,(ie+1)*fe/ne.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ie,ne.width,ne.height,1,se,Pe,ke)}P.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,ne.width,ne.height,ne.depth,se,Pe,ne.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Ne,ne.width,ne.height,ne.depth,0,se,Pe,ne.data);else if(P.isData3DTexture)B?(me&&t.texStorage3D(i.TEXTURE_3D,Ie,Ne,ne.width,ne.height,ne.depth),ve&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,ne.width,ne.height,ne.depth,se,Pe,ne.data)):t.texImage3D(i.TEXTURE_3D,0,Ne,ne.width,ne.height,ne.depth,0,se,Pe,ne.data);else if(P.isFramebufferTexture){if(me)if(B)t.texStorage2D(i.TEXTURE_2D,Ie,Ne,ne.width,ne.height);else{let fe=ne.width,ie=ne.height;for(let ke=0;ke<Ie;ke++)t.texImage2D(i.TEXTURE_2D,ke,Ne,fe,ie,0,se,Pe,null),fe>>=1,ie>>=1}}else if(qe.length>0){if(B&&me){const fe=ye(qe[0]);t.texStorage2D(i.TEXTURE_2D,Ie,Ne,fe.width,fe.height)}for(let fe=0,ie=qe.length;fe<ie;fe++)xe=qe[fe],B?ve&&t.texSubImage2D(i.TEXTURE_2D,fe,0,0,se,Pe,xe):t.texImage2D(i.TEXTURE_2D,fe,Ne,se,Pe,xe);P.generateMipmaps=!1}else if(B){if(me){const fe=ye(ne);t.texStorage2D(i.TEXTURE_2D,Ie,Ne,fe.width,fe.height)}ve&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,se,Pe,ne)}else t.texImage2D(i.TEXTURE_2D,0,Ne,se,Pe,ne);m(P)&&d(Z),pe.__version=$.version,P.onUpdate&&P.onUpdate(P)}U.__version=P.version}function J(U,P,V){if(P.image.length!==6)return;const Z=ce(U,P),Q=P.source;t.bindTexture(i.TEXTURE_CUBE_MAP,U.__webglTexture,i.TEXTURE0+V);const $=n.get(Q);if(Q.version!==$.__version||Z===!0){t.activeTexture(i.TEXTURE0+V);const pe=ct.getPrimaries(ct.workingColorSpace),ae=P.colorSpace===Gi?null:ct.getPrimaries(P.colorSpace),Me=P.colorSpace===Gi||pe===ae?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,P.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,P.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,P.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Me);const Ee=P.isCompressedTexture||P.image[0].isCompressedTexture,ne=P.image[0]&&P.image[0].isDataTexture,se=[];for(let ie=0;ie<6;ie++)!Ee&&!ne?se[ie]=b(P.image[ie],!0,s.maxCubemapSize):se[ie]=ne?P.image[ie].image:P.image[ie],se[ie]=je(P,se[ie]);const Pe=se[0],Ne=r.convert(P.format,P.colorSpace),xe=r.convert(P.type),qe=_(P.internalFormat,Ne,xe,P.colorSpace),B=P.isVideoTexture!==!0,me=$.__version===void 0||Z===!0,ve=Q.dataReady;let Ie=S(P,Pe);re(i.TEXTURE_CUBE_MAP,P);let fe;if(Ee){B&&me&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Ie,qe,Pe.width,Pe.height);for(let ie=0;ie<6;ie++){fe=se[ie].mipmaps;for(let ke=0;ke<fe.length;ke++){const $e=fe[ke];P.format!==bn?Ne!==null?B?ve&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,ke,0,0,$e.width,$e.height,Ne,$e.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,ke,qe,$e.width,$e.height,0,$e.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):B?ve&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,ke,0,0,$e.width,$e.height,Ne,xe,$e.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,ke,qe,$e.width,$e.height,0,Ne,xe,$e.data)}}}else{if(fe=P.mipmaps,B&&me){fe.length>0&&Ie++;const ie=ye(se[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Ie,qe,ie.width,ie.height)}for(let ie=0;ie<6;ie++)if(ne){B?ve&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,0,0,0,se[ie].width,se[ie].height,Ne,xe,se[ie].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,0,qe,se[ie].width,se[ie].height,0,Ne,xe,se[ie].data);for(let ke=0;ke<fe.length;ke++){const wt=fe[ke].image[ie].image;B?ve&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,ke+1,0,0,wt.width,wt.height,Ne,xe,wt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,ke+1,qe,wt.width,wt.height,0,Ne,xe,wt.data)}}else{B?ve&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,0,0,0,Ne,xe,se[ie]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,0,qe,Ne,xe,se[ie]);for(let ke=0;ke<fe.length;ke++){const $e=fe[ke];B?ve&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,ke+1,0,0,Ne,xe,$e.image[ie]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ie,ke+1,qe,Ne,xe,$e.image[ie])}}}m(P)&&d(i.TEXTURE_CUBE_MAP),$.__version=Q.version,P.onUpdate&&P.onUpdate(P)}U.__version=P.version}function oe(U,P,V,Z,Q,$){const pe=r.convert(V.format,V.colorSpace),ae=r.convert(V.type),Me=_(V.internalFormat,pe,ae,V.colorSpace),Ee=n.get(P),ne=n.get(V);if(ne.__renderTarget=P,!Ee.__hasExternalTextures){const se=Math.max(1,P.width>>$),Pe=Math.max(1,P.height>>$);Q===i.TEXTURE_3D||Q===i.TEXTURE_2D_ARRAY?t.texImage3D(Q,$,Me,se,Pe,P.depth,0,pe,ae,null):t.texImage2D(Q,$,Me,se,Pe,0,pe,ae,null)}t.bindFramebuffer(i.FRAMEBUFFER,U),be(P)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Z,Q,ne.__webglTexture,0,He(P)):(Q===i.TEXTURE_2D||Q>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,Z,Q,ne.__webglTexture,$),t.bindFramebuffer(i.FRAMEBUFFER,null)}function Le(U,P,V){if(i.bindRenderbuffer(i.RENDERBUFFER,U),P.depthBuffer){const Z=P.depthTexture,Q=Z&&Z.isDepthTexture?Z.type:null,$=x(P.stencilBuffer,Q),pe=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ae=He(P);be(P)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ae,$,P.width,P.height):V?i.renderbufferStorageMultisample(i.RENDERBUFFER,ae,$,P.width,P.height):i.renderbufferStorage(i.RENDERBUFFER,$,P.width,P.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,pe,i.RENDERBUFFER,U)}else{const Z=P.textures;for(let Q=0;Q<Z.length;Q++){const $=Z[Q],pe=r.convert($.format,$.colorSpace),ae=r.convert($.type),Me=_($.internalFormat,pe,ae,$.colorSpace),Ee=He(P);V&&be(P)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ee,Me,P.width,P.height):be(P)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ee,Me,P.width,P.height):i.renderbufferStorage(i.RENDERBUFFER,Me,P.width,P.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function ge(U,P){if(P&&P.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,U),!(P.depthTexture&&P.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const Z=n.get(P.depthTexture);Z.__renderTarget=P,(!Z.__webglTexture||P.depthTexture.image.width!==P.width||P.depthTexture.image.height!==P.height)&&(P.depthTexture.image.width=P.width,P.depthTexture.image.height=P.height,P.depthTexture.needsUpdate=!0),k(P.depthTexture,0);const Q=Z.__webglTexture,$=He(P);if(P.depthTexture.format===Gr)be(P)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Q,0,$):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Q,0);else if(P.depthTexture.format===Wr)be(P)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Q,0,$):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Q,0);else throw new Error("Unknown depthTexture format")}function Ae(U){const P=n.get(U),V=U.isWebGLCubeRenderTarget===!0;if(P.__boundDepthTexture!==U.depthTexture){const Z=U.depthTexture;if(P.__depthDisposeCallback&&P.__depthDisposeCallback(),Z){const Q=()=>{delete P.__boundDepthTexture,delete P.__depthDisposeCallback,Z.removeEventListener("dispose",Q)};Z.addEventListener("dispose",Q),P.__depthDisposeCallback=Q}P.__boundDepthTexture=Z}if(U.depthTexture&&!P.__autoAllocateDepthBuffer){if(V)throw new Error("target.depthTexture not supported in Cube render targets");const Z=U.texture.mipmaps;Z&&Z.length>0?ge(P.__webglFramebuffer[0],U):ge(P.__webglFramebuffer,U)}else if(V){P.__webglDepthbuffer=[];for(let Z=0;Z<6;Z++)if(t.bindFramebuffer(i.FRAMEBUFFER,P.__webglFramebuffer[Z]),P.__webglDepthbuffer[Z]===void 0)P.__webglDepthbuffer[Z]=i.createRenderbuffer(),Le(P.__webglDepthbuffer[Z],U,!1);else{const Q=U.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,$=P.__webglDepthbuffer[Z];i.bindRenderbuffer(i.RENDERBUFFER,$),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,$)}}else{const Z=U.texture.mipmaps;if(Z&&Z.length>0?t.bindFramebuffer(i.FRAMEBUFFER,P.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,P.__webglFramebuffer),P.__webglDepthbuffer===void 0)P.__webglDepthbuffer=i.createRenderbuffer(),Le(P.__webglDepthbuffer,U,!1);else{const Q=U.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,$=P.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,$),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,$)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function ze(U,P,V){const Z=n.get(U);P!==void 0&&oe(Z.__webglFramebuffer,U,U.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),V!==void 0&&Ae(U)}function z(U){const P=U.texture,V=n.get(U),Z=n.get(P);U.addEventListener("dispose",E);const Q=U.textures,$=U.isWebGLCubeRenderTarget===!0,pe=Q.length>1;if(pe||(Z.__webglTexture===void 0&&(Z.__webglTexture=i.createTexture()),Z.__version=P.version,a.memory.textures++),$){V.__webglFramebuffer=[];for(let ae=0;ae<6;ae++)if(P.mipmaps&&P.mipmaps.length>0){V.__webglFramebuffer[ae]=[];for(let Me=0;Me<P.mipmaps.length;Me++)V.__webglFramebuffer[ae][Me]=i.createFramebuffer()}else V.__webglFramebuffer[ae]=i.createFramebuffer()}else{if(P.mipmaps&&P.mipmaps.length>0){V.__webglFramebuffer=[];for(let ae=0;ae<P.mipmaps.length;ae++)V.__webglFramebuffer[ae]=i.createFramebuffer()}else V.__webglFramebuffer=i.createFramebuffer();if(pe)for(let ae=0,Me=Q.length;ae<Me;ae++){const Ee=n.get(Q[ae]);Ee.__webglTexture===void 0&&(Ee.__webglTexture=i.createTexture(),a.memory.textures++)}if(U.samples>0&&be(U)===!1){V.__webglMultisampledFramebuffer=i.createFramebuffer(),V.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let ae=0;ae<Q.length;ae++){const Me=Q[ae];V.__webglColorRenderbuffer[ae]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,V.__webglColorRenderbuffer[ae]);const Ee=r.convert(Me.format,Me.colorSpace),ne=r.convert(Me.type),se=_(Me.internalFormat,Ee,ne,Me.colorSpace,U.isXRRenderTarget===!0),Pe=He(U);i.renderbufferStorageMultisample(i.RENDERBUFFER,Pe,se,U.width,U.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ae,i.RENDERBUFFER,V.__webglColorRenderbuffer[ae])}i.bindRenderbuffer(i.RENDERBUFFER,null),U.depthBuffer&&(V.__webglDepthRenderbuffer=i.createRenderbuffer(),Le(V.__webglDepthRenderbuffer,U,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if($){t.bindTexture(i.TEXTURE_CUBE_MAP,Z.__webglTexture),re(i.TEXTURE_CUBE_MAP,P);for(let ae=0;ae<6;ae++)if(P.mipmaps&&P.mipmaps.length>0)for(let Me=0;Me<P.mipmaps.length;Me++)oe(V.__webglFramebuffer[ae][Me],U,P,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ae,Me);else oe(V.__webglFramebuffer[ae],U,P,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ae,0);m(P)&&d(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(pe){for(let ae=0,Me=Q.length;ae<Me;ae++){const Ee=Q[ae],ne=n.get(Ee);let se=i.TEXTURE_2D;(U.isWebGL3DRenderTarget||U.isWebGLArrayRenderTarget)&&(se=U.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(se,ne.__webglTexture),re(se,Ee),oe(V.__webglFramebuffer,U,Ee,i.COLOR_ATTACHMENT0+ae,se,0),m(Ee)&&d(se)}t.unbindTexture()}else{let ae=i.TEXTURE_2D;if((U.isWebGL3DRenderTarget||U.isWebGLArrayRenderTarget)&&(ae=U.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ae,Z.__webglTexture),re(ae,P),P.mipmaps&&P.mipmaps.length>0)for(let Me=0;Me<P.mipmaps.length;Me++)oe(V.__webglFramebuffer[Me],U,P,i.COLOR_ATTACHMENT0,ae,Me);else oe(V.__webglFramebuffer,U,P,i.COLOR_ATTACHMENT0,ae,0);m(P)&&d(ae),t.unbindTexture()}U.depthBuffer&&Ae(U)}function Se(U){const P=U.textures;for(let V=0,Z=P.length;V<Z;V++){const Q=P[V];if(m(Q)){const $=v(U),pe=n.get(Q).__webglTexture;t.bindTexture($,pe),d($),t.unbindTexture()}}}const te=[],le=[];function ee(U){if(U.samples>0){if(be(U)===!1){const P=U.textures,V=U.width,Z=U.height;let Q=i.COLOR_BUFFER_BIT;const $=U.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,pe=n.get(U),ae=P.length>1;if(ae)for(let Ee=0;Ee<P.length;Ee++)t.bindFramebuffer(i.FRAMEBUFFER,pe.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ee,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,pe.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ee,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,pe.__webglMultisampledFramebuffer);const Me=U.texture.mipmaps;Me&&Me.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,pe.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,pe.__webglFramebuffer);for(let Ee=0;Ee<P.length;Ee++){if(U.resolveDepthBuffer&&(U.depthBuffer&&(Q|=i.DEPTH_BUFFER_BIT),U.stencilBuffer&&U.resolveStencilBuffer&&(Q|=i.STENCIL_BUFFER_BIT)),ae){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,pe.__webglColorRenderbuffer[Ee]);const ne=n.get(P[Ee]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,ne,0)}i.blitFramebuffer(0,0,V,Z,0,0,V,Z,Q,i.NEAREST),l===!0&&(te.length=0,le.length=0,te.push(i.COLOR_ATTACHMENT0+Ee),U.depthBuffer&&U.resolveDepthBuffer===!1&&(te.push($),le.push($),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,le)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,te))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ae)for(let Ee=0;Ee<P.length;Ee++){t.bindFramebuffer(i.FRAMEBUFFER,pe.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ee,i.RENDERBUFFER,pe.__webglColorRenderbuffer[Ee]);const ne=n.get(P[Ee]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,pe.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Ee,i.TEXTURE_2D,ne,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,pe.__webglMultisampledFramebuffer)}else if(U.depthBuffer&&U.resolveDepthBuffer===!1&&l){const P=U.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[P])}}}function He(U){return Math.min(s.maxSamples,U.samples)}function be(U){const P=n.get(U);return U.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&P.__useRenderToTexture!==!1}function we(U){const P=a.render.frame;h.get(U)!==P&&(h.set(U,P),U.update())}function je(U,P){const V=U.colorSpace,Z=U.format,Q=U.type;return U.isCompressedTexture===!0||U.isVideoTexture===!0||V!==rn&&V!==Gi&&(ct.getTransfer(V)===_t?(Z!==bn||Q!==hi)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",V)),P}function ye(U){return typeof HTMLImageElement<"u"&&U instanceof HTMLImageElement?(c.width=U.naturalWidth||U.width,c.height=U.naturalHeight||U.height):typeof VideoFrame<"u"&&U instanceof VideoFrame?(c.width=U.displayWidth,c.height=U.displayHeight):(c.width=U.width,c.height=U.height),c}this.allocateTextureUnit=C,this.resetTextureUnits=R,this.setTexture2D=k,this.setTexture2DArray=D,this.setTexture3D=O,this.setTextureCube=I,this.rebindTextures=ze,this.setupRenderTarget=z,this.updateRenderTargetMipmap=Se,this.updateMultisampleRenderTarget=ee,this.setupDepthRenderbuffer=Ae,this.setupFrameBufferTexture=oe,this.useMultisampledRTT=be}function Zv(i,e){function t(n,s=Gi){let r;const a=ct.getTransfer(s);if(n===hi)return i.UNSIGNED_BYTE;if(n===Ul)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Nl)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Su)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===wu)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===yu)return i.BYTE;if(n===Mu)return i.SHORT;if(n===Hr)return i.UNSIGNED_SHORT;if(n===Il)return i.INT;if(n===Ji)return i.UNSIGNED_INT;if(n===Gn)return i.FLOAT;if(n===Zi)return i.HALF_FLOAT;if(n===Eu)return i.ALPHA;if(n===Tu)return i.RGB;if(n===bn)return i.RGBA;if(n===Gr)return i.DEPTH_COMPONENT;if(n===Wr)return i.DEPTH_STENCIL;if(n===lo)return i.RED;if(n===kl)return i.RED_INTEGER;if(n===Au)return i.RG;if(n===Fl)return i.RG_INTEGER;if(n===Ol)return i.RGBA_INTEGER;if(n===ka||n===Fa||n===Oa||n===za)if(a===_t)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===ka)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Fa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Oa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===za)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===ka)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Fa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Oa)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===za)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===kc||n===Fc||n===Oc||n===zc)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===kc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Fc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Oc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===zc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Bc||n===Hc||n===Vc)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Bc||n===Hc)return a===_t?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Vc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Gc||n===Wc||n===Xc||n===jc||n===qc||n===Yc||n===Kc||n===$c||n===Jc||n===Zc||n===Qc||n===el||n===tl||n===nl)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Gc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Wc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Xc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===jc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===qc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Yc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Kc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===$c)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Jc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Zc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Qc)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===el)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===tl)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===nl)return a===_t?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===il||n===sl||n===rl)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===il)return a===_t?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===sl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===rl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===al||n===ol||n===cl||n===ll)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===al)return r.COMPRESSED_RED_RGTC1_EXT;if(n===ol)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===cl)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===ll)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Vr?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}const Qv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,ex=`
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

}`;class tx{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){const n=new zu(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new an({vertexShader:Qv,fragmentShader:ex,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new ft(new $n(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class nx extends cr{constructor(e,t){super();const n=this;let s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,f=null,u=null,p=null,g=null;const b=typeof XRWebGLBinding<"u",m=new tx,d={},v=t.getContextAttributes();let _=null,x=null;const S=[],w=[],E=new Re;let T=null;const M=new tn;M.viewport=new lt;const y=new tn;y.viewport=new lt;const A=[M,y],R=new p0;let C=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(j){let J=S[j];return J===void 0&&(J=new Go,S[j]=J),J.getTargetRaySpace()},this.getControllerGrip=function(j){let J=S[j];return J===void 0&&(J=new Go,S[j]=J),J.getGripSpace()},this.getHand=function(j){let J=S[j];return J===void 0&&(J=new Go,S[j]=J),J.getHandSpace()};function k(j){const J=w.indexOf(j.inputSource);if(J===-1)return;const oe=S[J];oe!==void 0&&(oe.update(j.inputSource,j.frame,c||a),oe.dispatchEvent({type:j.type,data:j.inputSource}))}function D(){s.removeEventListener("select",k),s.removeEventListener("selectstart",k),s.removeEventListener("selectend",k),s.removeEventListener("squeeze",k),s.removeEventListener("squeezestart",k),s.removeEventListener("squeezeend",k),s.removeEventListener("end",D),s.removeEventListener("inputsourceschange",O);for(let j=0;j<S.length;j++){const J=w[j];J!==null&&(w[j]=null,S[j].disconnect(J))}C=null,N=null,m.reset();for(const j in d)delete d[j];e.setRenderTarget(_),p=null,u=null,f=null,s=null,x=null,ue.stop(),n.isPresenting=!1,e.setPixelRatio(T),e.setSize(E.width,E.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(j){r=j,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(j){o=j,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(j){c=j},this.getBaseLayer=function(){return u!==null?u:p},this.getBinding=function(){return f===null&&b&&(f=new XRWebGLBinding(s,t)),f},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(j){if(s=j,s!==null){if(_=e.getRenderTarget(),s.addEventListener("select",k),s.addEventListener("selectstart",k),s.addEventListener("selectend",k),s.addEventListener("squeeze",k),s.addEventListener("squeezestart",k),s.addEventListener("squeezeend",k),s.addEventListener("end",D),s.addEventListener("inputsourceschange",O),v.xrCompatible!==!0&&await t.makeXRCompatible(),T=e.getPixelRatio(),e.getSize(E),b&&"createProjectionLayer"in XRWebGLBinding.prototype){let oe=null,Le=null,ge=null;v.depth&&(ge=v.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,oe=v.stencil?Wr:Gr,Le=v.stencil?Vr:Ji);const Ae={colorFormat:t.RGBA8,depthFormat:ge,scaleFactor:r};f=this.getBinding(),u=f.createProjectionLayer(Ae),s.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),x=new Pi(u.textureWidth,u.textureHeight,{format:bn,type:hi,depthTexture:new Ql(u.textureWidth,u.textureHeight,Le,void 0,void 0,void 0,void 0,void 0,void 0,oe),stencilBuffer:v.stencil,colorSpace:e.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1})}else{const oe={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,t,oe),s.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),x=new Pi(p.framebufferWidth,p.framebufferHeight,{format:bn,type:hi,colorSpace:e.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),ue.setContext(s),ue.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function O(j){for(let J=0;J<j.removed.length;J++){const oe=j.removed[J],Le=w.indexOf(oe);Le>=0&&(w[Le]=null,S[Le].disconnect(oe))}for(let J=0;J<j.added.length;J++){const oe=j.added[J];let Le=w.indexOf(oe);if(Le===-1){for(let Ae=0;Ae<S.length;Ae++)if(Ae>=w.length){w.push(oe),Le=Ae;break}else if(w[Ae]===null){w[Ae]=oe,Le=Ae;break}if(Le===-1)break}const ge=S[Le];ge&&ge.connect(oe)}}const I=new F,W=new F;function q(j,J,oe){I.setFromMatrixPosition(J.matrixWorld),W.setFromMatrixPosition(oe.matrixWorld);const Le=I.distanceTo(W),ge=J.projectionMatrix.elements,Ae=oe.projectionMatrix.elements,ze=ge[14]/(ge[10]-1),z=ge[14]/(ge[10]+1),Se=(ge[9]+1)/ge[5],te=(ge[9]-1)/ge[5],le=(ge[8]-1)/ge[0],ee=(Ae[8]+1)/Ae[0],He=ze*le,be=ze*ee,we=Le/(-le+ee),je=we*-le;if(J.matrixWorld.decompose(j.position,j.quaternion,j.scale),j.translateX(je),j.translateZ(we),j.matrixWorld.compose(j.position,j.quaternion,j.scale),j.matrixWorldInverse.copy(j.matrixWorld).invert(),ge[10]===-1)j.projectionMatrix.copy(J.projectionMatrix),j.projectionMatrixInverse.copy(J.projectionMatrixInverse);else{const ye=ze+we,U=z+we,P=He-je,V=be+(Le-je),Z=Se*z/U*ye,Q=te*z/U*ye;j.projectionMatrix.makePerspective(P,V,Z,Q,ye,U),j.projectionMatrixInverse.copy(j.projectionMatrix).invert()}}function X(j,J){J===null?j.matrixWorld.copy(j.matrix):j.matrixWorld.multiplyMatrices(J.matrixWorld,j.matrix),j.matrixWorldInverse.copy(j.matrixWorld).invert()}this.updateCamera=function(j){if(s===null)return;let J=j.near,oe=j.far;m.texture!==null&&(m.depthNear>0&&(J=m.depthNear),m.depthFar>0&&(oe=m.depthFar)),R.near=y.near=M.near=J,R.far=y.far=M.far=oe,(C!==R.near||N!==R.far)&&(s.updateRenderState({depthNear:R.near,depthFar:R.far}),C=R.near,N=R.far),R.layers.mask=j.layers.mask|6,M.layers.mask=R.layers.mask&3,y.layers.mask=R.layers.mask&5;const Le=j.parent,ge=R.cameras;X(R,Le);for(let Ae=0;Ae<ge.length;Ae++)X(ge[Ae],Le);ge.length===2?q(R,M,y):R.projectionMatrix.copy(M.projectionMatrix),re(j,R,Le)};function re(j,J,oe){oe===null?j.matrix.copy(J.matrixWorld):(j.matrix.copy(oe.matrixWorld),j.matrix.invert(),j.matrix.multiply(J.matrixWorld)),j.matrix.decompose(j.position,j.quaternion,j.scale),j.updateMatrixWorld(!0),j.projectionMatrix.copy(J.projectionMatrix),j.projectionMatrixInverse.copy(J.projectionMatrixInverse),j.isPerspectiveCamera&&(j.fov=tr*2*Math.atan(1/j.projectionMatrix.elements[5]),j.zoom=1)}this.getCamera=function(){return R},this.getFoveation=function(){if(!(u===null&&p===null))return l},this.setFoveation=function(j){l=j,u!==null&&(u.fixedFoveation=j),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=j)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(R)},this.getCameraTexture=function(j){return d[j]};let ce=null;function he(j,J){if(h=J.getViewerPose(c||a),g=J,h!==null){const oe=h.views;p!==null&&(e.setRenderTargetFramebuffer(x,p.framebuffer),e.setRenderTarget(x));let Le=!1;oe.length!==R.cameras.length&&(R.cameras.length=0,Le=!0);for(let z=0;z<oe.length;z++){const Se=oe[z];let te=null;if(p!==null)te=p.getViewport(Se);else{const ee=f.getViewSubImage(u,Se);te=ee.viewport,z===0&&(e.setRenderTargetTextures(x,ee.colorTexture,ee.depthStencilTexture),e.setRenderTarget(x))}let le=A[z];le===void 0&&(le=new tn,le.layers.enable(z),le.viewport=new lt,A[z]=le),le.matrix.fromArray(Se.transform.matrix),le.matrix.decompose(le.position,le.quaternion,le.scale),le.projectionMatrix.fromArray(Se.projectionMatrix),le.projectionMatrixInverse.copy(le.projectionMatrix).invert(),le.viewport.set(te.x,te.y,te.width,te.height),z===0&&(R.matrix.copy(le.matrix),R.matrix.decompose(R.position,R.quaternion,R.scale)),Le===!0&&R.cameras.push(le)}const ge=s.enabledFeatures;if(ge&&ge.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&b){f=n.getBinding();const z=f.getDepthInformation(oe[0]);z&&z.isValid&&z.texture&&m.init(z,s.renderState)}if(ge&&ge.includes("camera-access")&&b){e.state.unbindTexture(),f=n.getBinding();for(let z=0;z<oe.length;z++){const Se=oe[z].camera;if(Se){let te=d[Se];te||(te=new zu,d[Se]=te);const le=f.getCameraImage(Se);te.sourceTexture=le}}}}for(let oe=0;oe<S.length;oe++){const Le=w[oe],ge=S[oe];Le!==null&&ge!==void 0&&ge.update(Le,J,c||a)}ce&&ce(j,J),J.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:J}),g=null}const ue=new Yu;ue.setAnimationLoop(he),this.setAnimationLoop=function(j){ce=j},this.dispose=function(){}}}const os=new Yn,ix=new We;function sx(i,e){function t(m,d){m.matrixAutoUpdate===!0&&m.updateMatrix(),d.value.copy(m.matrix)}function n(m,d){d.color.getRGB(m.fogColor.value,Nu(i)),d.isFog?(m.fogNear.value=d.near,m.fogFar.value=d.far):d.isFogExp2&&(m.fogDensity.value=d.density)}function s(m,d,v,_,x){d.isMeshBasicMaterial||d.isMeshLambertMaterial?r(m,d):d.isMeshToonMaterial?(r(m,d),f(m,d)):d.isMeshPhongMaterial?(r(m,d),h(m,d)):d.isMeshStandardMaterial?(r(m,d),u(m,d),d.isMeshPhysicalMaterial&&p(m,d,x)):d.isMeshMatcapMaterial?(r(m,d),g(m,d)):d.isMeshDepthMaterial?r(m,d):d.isMeshDistanceMaterial?(r(m,d),b(m,d)):d.isMeshNormalMaterial?r(m,d):d.isLineBasicMaterial?(a(m,d),d.isLineDashedMaterial&&o(m,d)):d.isPointsMaterial?l(m,d,v,_):d.isSpriteMaterial?c(m,d):d.isShadowMaterial?(m.color.value.copy(d.color),m.opacity.value=d.opacity):d.isShaderMaterial&&(d.uniformsNeedUpdate=!1)}function r(m,d){m.opacity.value=d.opacity,d.color&&m.diffuse.value.copy(d.color),d.emissive&&m.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity),d.map&&(m.map.value=d.map,t(d.map,m.mapTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,t(d.alphaMap,m.alphaMapTransform)),d.bumpMap&&(m.bumpMap.value=d.bumpMap,t(d.bumpMap,m.bumpMapTransform),m.bumpScale.value=d.bumpScale,d.side===dn&&(m.bumpScale.value*=-1)),d.normalMap&&(m.normalMap.value=d.normalMap,t(d.normalMap,m.normalMapTransform),m.normalScale.value.copy(d.normalScale),d.side===dn&&m.normalScale.value.negate()),d.displacementMap&&(m.displacementMap.value=d.displacementMap,t(d.displacementMap,m.displacementMapTransform),m.displacementScale.value=d.displacementScale,m.displacementBias.value=d.displacementBias),d.emissiveMap&&(m.emissiveMap.value=d.emissiveMap,t(d.emissiveMap,m.emissiveMapTransform)),d.specularMap&&(m.specularMap.value=d.specularMap,t(d.specularMap,m.specularMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest);const v=e.get(d),_=v.envMap,x=v.envMapRotation;_&&(m.envMap.value=_,os.copy(x),os.x*=-1,os.y*=-1,os.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(os.y*=-1,os.z*=-1),m.envMapRotation.value.setFromMatrix4(ix.makeRotationFromEuler(os)),m.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=d.reflectivity,m.ior.value=d.ior,m.refractionRatio.value=d.refractionRatio),d.lightMap&&(m.lightMap.value=d.lightMap,m.lightMapIntensity.value=d.lightMapIntensity,t(d.lightMap,m.lightMapTransform)),d.aoMap&&(m.aoMap.value=d.aoMap,m.aoMapIntensity.value=d.aoMapIntensity,t(d.aoMap,m.aoMapTransform))}function a(m,d){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,d.map&&(m.map.value=d.map,t(d.map,m.mapTransform))}function o(m,d){m.dashSize.value=d.dashSize,m.totalSize.value=d.dashSize+d.gapSize,m.scale.value=d.scale}function l(m,d,v,_){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,m.size.value=d.size*v,m.scale.value=_*.5,d.map&&(m.map.value=d.map,t(d.map,m.uvTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,t(d.alphaMap,m.alphaMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest)}function c(m,d){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,m.rotation.value=d.rotation,d.map&&(m.map.value=d.map,t(d.map,m.mapTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,t(d.alphaMap,m.alphaMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest)}function h(m,d){m.specular.value.copy(d.specular),m.shininess.value=Math.max(d.shininess,1e-4)}function f(m,d){d.gradientMap&&(m.gradientMap.value=d.gradientMap)}function u(m,d){m.metalness.value=d.metalness,d.metalnessMap&&(m.metalnessMap.value=d.metalnessMap,t(d.metalnessMap,m.metalnessMapTransform)),m.roughness.value=d.roughness,d.roughnessMap&&(m.roughnessMap.value=d.roughnessMap,t(d.roughnessMap,m.roughnessMapTransform)),d.envMap&&(m.envMapIntensity.value=d.envMapIntensity)}function p(m,d,v){m.ior.value=d.ior,d.sheen>0&&(m.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen),m.sheenRoughness.value=d.sheenRoughness,d.sheenColorMap&&(m.sheenColorMap.value=d.sheenColorMap,t(d.sheenColorMap,m.sheenColorMapTransform)),d.sheenRoughnessMap&&(m.sheenRoughnessMap.value=d.sheenRoughnessMap,t(d.sheenRoughnessMap,m.sheenRoughnessMapTransform))),d.clearcoat>0&&(m.clearcoat.value=d.clearcoat,m.clearcoatRoughness.value=d.clearcoatRoughness,d.clearcoatMap&&(m.clearcoatMap.value=d.clearcoatMap,t(d.clearcoatMap,m.clearcoatMapTransform)),d.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=d.clearcoatRoughnessMap,t(d.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),d.clearcoatNormalMap&&(m.clearcoatNormalMap.value=d.clearcoatNormalMap,t(d.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(d.clearcoatNormalScale),d.side===dn&&m.clearcoatNormalScale.value.negate())),d.dispersion>0&&(m.dispersion.value=d.dispersion),d.iridescence>0&&(m.iridescence.value=d.iridescence,m.iridescenceIOR.value=d.iridescenceIOR,m.iridescenceThicknessMinimum.value=d.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=d.iridescenceThicknessRange[1],d.iridescenceMap&&(m.iridescenceMap.value=d.iridescenceMap,t(d.iridescenceMap,m.iridescenceMapTransform)),d.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=d.iridescenceThicknessMap,t(d.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),d.transmission>0&&(m.transmission.value=d.transmission,m.transmissionSamplerMap.value=v.texture,m.transmissionSamplerSize.value.set(v.width,v.height),d.transmissionMap&&(m.transmissionMap.value=d.transmissionMap,t(d.transmissionMap,m.transmissionMapTransform)),m.thickness.value=d.thickness,d.thicknessMap&&(m.thicknessMap.value=d.thicknessMap,t(d.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=d.attenuationDistance,m.attenuationColor.value.copy(d.attenuationColor)),d.anisotropy>0&&(m.anisotropyVector.value.set(d.anisotropy*Math.cos(d.anisotropyRotation),d.anisotropy*Math.sin(d.anisotropyRotation)),d.anisotropyMap&&(m.anisotropyMap.value=d.anisotropyMap,t(d.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=d.specularIntensity,m.specularColor.value.copy(d.specularColor),d.specularColorMap&&(m.specularColorMap.value=d.specularColorMap,t(d.specularColorMap,m.specularColorMapTransform)),d.specularIntensityMap&&(m.specularIntensityMap.value=d.specularIntensityMap,t(d.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,d){d.matcap&&(m.matcap.value=d.matcap)}function b(m,d){const v=e.get(d).light;m.referencePosition.value.setFromMatrixPosition(v.matrixWorld),m.nearDistance.value=v.shadow.camera.near,m.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function rx(i,e,t,n){let s={},r={},a=[];const o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(v,_){const x=_.program;n.uniformBlockBinding(v,x)}function c(v,_){let x=s[v.id];x===void 0&&(g(v),x=h(v),s[v.id]=x,v.addEventListener("dispose",m));const S=_.program;n.updateUBOMapping(v,S);const w=e.render.frame;r[v.id]!==w&&(u(v),r[v.id]=w)}function h(v){const _=f();v.__bindingPointIndex=_;const x=i.createBuffer(),S=v.__size,w=v.usage;return i.bindBuffer(i.UNIFORM_BUFFER,x),i.bufferData(i.UNIFORM_BUFFER,S,w),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,_,x),x}function f(){for(let v=0;v<o;v++)if(a.indexOf(v)===-1)return a.push(v),v;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(v){const _=s[v.id],x=v.uniforms,S=v.__cache;i.bindBuffer(i.UNIFORM_BUFFER,_);for(let w=0,E=x.length;w<E;w++){const T=Array.isArray(x[w])?x[w]:[x[w]];for(let M=0,y=T.length;M<y;M++){const A=T[M];if(p(A,w,M,S)===!0){const R=A.__offset,C=Array.isArray(A.value)?A.value:[A.value];let N=0;for(let k=0;k<C.length;k++){const D=C[k],O=b(D);typeof D=="number"||typeof D=="boolean"?(A.__data[0]=D,i.bufferSubData(i.UNIFORM_BUFFER,R+N,A.__data)):D.isMatrix3?(A.__data[0]=D.elements[0],A.__data[1]=D.elements[1],A.__data[2]=D.elements[2],A.__data[3]=0,A.__data[4]=D.elements[3],A.__data[5]=D.elements[4],A.__data[6]=D.elements[5],A.__data[7]=0,A.__data[8]=D.elements[6],A.__data[9]=D.elements[7],A.__data[10]=D.elements[8],A.__data[11]=0):(D.toArray(A.__data,N),N+=O.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,R,A.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function p(v,_,x,S){const w=v.value,E=_+"_"+x;if(S[E]===void 0)return typeof w=="number"||typeof w=="boolean"?S[E]=w:S[E]=w.clone(),!0;{const T=S[E];if(typeof w=="number"||typeof w=="boolean"){if(T!==w)return S[E]=w,!0}else if(T.equals(w)===!1)return T.copy(w),!0}return!1}function g(v){const _=v.uniforms;let x=0;const S=16;for(let E=0,T=_.length;E<T;E++){const M=Array.isArray(_[E])?_[E]:[_[E]];for(let y=0,A=M.length;y<A;y++){const R=M[y],C=Array.isArray(R.value)?R.value:[R.value];for(let N=0,k=C.length;N<k;N++){const D=C[N],O=b(D),I=x%S,W=I%O.boundary,q=I+W;x+=W,q!==0&&S-q<O.storage&&(x+=S-q),R.__data=new Float32Array(O.storage/Float32Array.BYTES_PER_ELEMENT),R.__offset=x,x+=O.storage}}}const w=x%S;return w>0&&(x+=S-w),v.__size=x,v.__cache={},this}function b(v){const _={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(_.boundary=4,_.storage=4):v.isVector2?(_.boundary=8,_.storage=8):v.isVector3||v.isColor?(_.boundary=16,_.storage=12):v.isVector4?(_.boundary=16,_.storage=16):v.isMatrix3?(_.boundary=48,_.storage=48):v.isMatrix4?(_.boundary=64,_.storage=64):v.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",v),_}function m(v){const _=v.target;_.removeEventListener("dispose",m);const x=a.indexOf(_.__bindingPointIndex);a.splice(x,1),i.deleteBuffer(s[_.id]),delete s[_.id],delete r[_.id]}function d(){for(const v in s)i.deleteBuffer(s[v]);a=[],s={},r={}}return{bind:l,update:c,dispose:d}}class ax{constructor(e={}){const{canvas:t=Yp(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:u=!1}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;const g=new Uint32Array(4),b=new Int32Array(4);let m=null,d=null;const v=[],_=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Ki,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const x=this;let S=!1;this._outputColorSpace=Pt;let w=0,E=0,T=null,M=-1,y=null;const A=new lt,R=new lt;let C=null;const N=new Ce(0);let k=0,D=t.width,O=t.height,I=1,W=null,q=null;const X=new lt(0,0,D,O),re=new lt(0,0,D,O);let ce=!1;const he=new Yl;let ue=!1,j=!1;const J=new We,oe=new F,Le=new lt,ge={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Ae=!1;function ze(){return T===null?I:1}let z=n;function Se(L,H){return t.getContext(L,H)}try{const L={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:f};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Ll}`),t.addEventListener("webglcontextlost",ve,!1),t.addEventListener("webglcontextrestored",Ie,!1),t.addEventListener("webglcontextcreationerror",fe,!1),z===null){const H="webgl2";if(z=Se(H,L),z===null)throw Se(H)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(L){throw console.error("THREE.WebGLRenderer: "+L.message),L}let te,le,ee,He,be,we,je,ye,U,P,V,Z,Q,$,pe,ae,Me,Ee,ne,se,Pe,Ne,xe,qe;function B(){te=new gb(z),te.init(),Ne=new Zv(z,te),le=new lb(z,te,e,Ne),ee=new $v(z,te),le.reversedDepthBuffer&&u&&ee.buffers.depth.setReversed(!0),He=new xb(z),be=new Fv,we=new Jv(z,te,ee,be,le,Ne,He),je=new fb(x),ye=new mb(x),U=new E0(z),xe=new ob(z,U),P=new bb(z,U,He,xe),V=new yb(z,P,U,He),ne=new _b(z,le,we),ae=new hb(be),Z=new kv(x,je,ye,te,le,xe,ae),Q=new sx(x,be),$=new zv,pe=new Xv(te),Ee=new ab(x,je,ye,ee,V,p,l),Me=new Yv(x,V,le),qe=new rx(z,He,le,ee),se=new cb(z,te,He),Pe=new vb(z,te,He),He.programs=Z.programs,x.capabilities=le,x.extensions=te,x.properties=be,x.renderLists=$,x.shadowMap=Me,x.state=ee,x.info=He}B();const me=new nx(x,z);this.xr=me,this.getContext=function(){return z},this.getContextAttributes=function(){return z.getContextAttributes()},this.forceContextLoss=function(){const L=te.get("WEBGL_lose_context");L&&L.loseContext()},this.forceContextRestore=function(){const L=te.get("WEBGL_lose_context");L&&L.restoreContext()},this.getPixelRatio=function(){return I},this.setPixelRatio=function(L){L!==void 0&&(I=L,this.setSize(D,O,!1))},this.getSize=function(L){return L.set(D,O)},this.setSize=function(L,H,Y=!0){if(me.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}D=L,O=H,t.width=Math.floor(L*I),t.height=Math.floor(H*I),Y===!0&&(t.style.width=L+"px",t.style.height=H+"px"),this.setViewport(0,0,L,H)},this.getDrawingBufferSize=function(L){return L.set(D*I,O*I).floor()},this.setDrawingBufferSize=function(L,H,Y){D=L,O=H,I=Y,t.width=Math.floor(L*Y),t.height=Math.floor(H*Y),this.setViewport(0,0,L,H)},this.getCurrentViewport=function(L){return L.copy(A)},this.getViewport=function(L){return L.copy(X)},this.setViewport=function(L,H,Y,K){L.isVector4?X.set(L.x,L.y,L.z,L.w):X.set(L,H,Y,K),ee.viewport(A.copy(X).multiplyScalar(I).round())},this.getScissor=function(L){return L.copy(re)},this.setScissor=function(L,H,Y,K){L.isVector4?re.set(L.x,L.y,L.z,L.w):re.set(L,H,Y,K),ee.scissor(R.copy(re).multiplyScalar(I).round())},this.getScissorTest=function(){return ce},this.setScissorTest=function(L){ee.setScissorTest(ce=L)},this.setOpaqueSort=function(L){W=L},this.setTransparentSort=function(L){q=L},this.getClearColor=function(L){return L.copy(Ee.getClearColor())},this.setClearColor=function(){Ee.setClearColor(...arguments)},this.getClearAlpha=function(){return Ee.getClearAlpha()},this.setClearAlpha=function(){Ee.setClearAlpha(...arguments)},this.clear=function(L=!0,H=!0,Y=!0){let K=0;if(L){let G=!1;if(T!==null){const de=T.texture.format;G=de===Ol||de===Fl||de===kl}if(G){const de=T.texture.type,Te=de===hi||de===Ji||de===Hr||de===Vr||de===Ul||de===Nl,Ue=Ee.getClearColor(),De=Ee.getClearAlpha(),Ve=Ue.r,Xe=Ue.g,Oe=Ue.b;Te?(g[0]=Ve,g[1]=Xe,g[2]=Oe,g[3]=De,z.clearBufferuiv(z.COLOR,0,g)):(b[0]=Ve,b[1]=Xe,b[2]=Oe,b[3]=De,z.clearBufferiv(z.COLOR,0,b))}else K|=z.COLOR_BUFFER_BIT}H&&(K|=z.DEPTH_BUFFER_BIT),Y&&(K|=z.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),z.clear(K)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",ve,!1),t.removeEventListener("webglcontextrestored",Ie,!1),t.removeEventListener("webglcontextcreationerror",fe,!1),Ee.dispose(),$.dispose(),pe.dispose(),be.dispose(),je.dispose(),ye.dispose(),V.dispose(),xe.dispose(),qe.dispose(),Z.dispose(),me.dispose(),me.removeEventListener("sessionstart",Zn),me.removeEventListener("sessionend",uh),es.stop()};function ve(L){L.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),S=!0}function Ie(){console.log("THREE.WebGLRenderer: Context Restored."),S=!1;const L=He.autoReset,H=Me.enabled,Y=Me.autoUpdate,K=Me.needsUpdate,G=Me.type;B(),He.autoReset=L,Me.enabled=H,Me.autoUpdate=Y,Me.needsUpdate=K,Me.type=G}function fe(L){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",L.statusMessage)}function ie(L){const H=L.target;H.removeEventListener("dispose",ie),ke(H)}function ke(L){$e(L),be.remove(L)}function $e(L){const H=be.get(L).programs;H!==void 0&&(H.forEach(function(Y){Z.releaseProgram(Y)}),L.isShaderMaterial&&Z.releaseShaderCache(L))}this.renderBufferDirect=function(L,H,Y,K,G,de){H===null&&(H=ge);const Te=G.isMesh&&G.matrixWorld.determinant()<0,Ue=Rd(L,H,Y,K,G);ee.setMaterial(K,Te);let De=Y.index,Ve=1;if(K.wireframe===!0){if(De=P.getWireframeAttribute(Y),De===void 0)return;Ve=2}const Xe=Y.drawRange,Oe=Y.attributes.position;let st=Xe.start*Ve,xt=(Xe.start+Xe.count)*Ve;de!==null&&(st=Math.max(st,de.start*Ve),xt=Math.min(xt,(de.start+de.count)*Ve)),De!==null?(st=Math.max(st,0),xt=Math.min(xt,De.count)):Oe!=null&&(st=Math.max(st,0),xt=Math.min(xt,Oe.count));const Nt=xt-st;if(Nt<0||Nt===1/0)return;xe.setup(G,K,Ue,Y,De);let At,Mt=se;if(De!==null&&(At=U.get(De),Mt=Pe,Mt.setIndex(At)),G.isMesh)K.wireframe===!0?(ee.setLineWidth(K.wireframeLinewidth*ze()),Mt.setMode(z.LINES)):Mt.setMode(z.TRIANGLES);else if(G.isLine){let Be=K.linewidth;Be===void 0&&(Be=1),ee.setLineWidth(Be*ze()),G.isLineSegments?Mt.setMode(z.LINES):G.isLineLoop?Mt.setMode(z.LINE_LOOP):Mt.setMode(z.LINE_STRIP)}else G.isPoints?Mt.setMode(z.POINTS):G.isSprite&&Mt.setMode(z.TRIANGLES);if(G.isBatchedMesh)if(G._multiDrawInstances!==null)Yr("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),Mt.renderMultiDrawInstances(G._multiDrawStarts,G._multiDrawCounts,G._multiDrawCount,G._multiDrawInstances);else if(te.get("WEBGL_multi_draw"))Mt.renderMultiDraw(G._multiDrawStarts,G._multiDrawCounts,G._multiDrawCount);else{const Be=G._multiDrawStarts,Lt=G._multiDrawCounts,ht=G._multiDrawCount,_n=De?U.get(De).bytesPerElement:1,xs=be.get(K).currentProgram.getUniforms();for(let yn=0;yn<ht;yn++)xs.setValue(z,"_gl_DrawID",yn),Mt.render(Be[yn]/_n,Lt[yn])}else if(G.isInstancedMesh)Mt.renderInstances(st,Nt,G.count);else if(Y.isInstancedBufferGeometry){const Be=Y._maxInstanceCount!==void 0?Y._maxInstanceCount:1/0,Lt=Math.min(Y.instanceCount,Be);Mt.renderInstances(st,Nt,Lt)}else Mt.render(st,Nt)};function wt(L,H,Y){L.transparent===!0&&L.side===Ot&&L.forceSinglePass===!1?(L.side=dn,L.needsUpdate=!0,ta(L,H,Y),L.side=li,L.needsUpdate=!0,ta(L,H,Y),L.side=Ot):ta(L,H,Y)}this.compile=function(L,H,Y=null){Y===null&&(Y=L),d=pe.get(Y),d.init(H),_.push(d),Y.traverseVisible(function(G){G.isLight&&G.layers.test(H.layers)&&(d.pushLight(G),G.castShadow&&d.pushShadow(G))}),L!==Y&&L.traverseVisible(function(G){G.isLight&&G.layers.test(H.layers)&&(d.pushLight(G),G.castShadow&&d.pushShadow(G))}),d.setupLights();const K=new Set;return L.traverse(function(G){if(!(G.isMesh||G.isPoints||G.isLine||G.isSprite))return;const de=G.material;if(de)if(Array.isArray(de))for(let Te=0;Te<de.length;Te++){const Ue=de[Te];wt(Ue,Y,G),K.add(Ue)}else wt(de,Y,G),K.add(de)}),d=_.pop(),K},this.compileAsync=function(L,H,Y=null){const K=this.compile(L,H,Y);return new Promise(G=>{function de(){if(K.forEach(function(Te){be.get(Te).currentProgram.isReady()&&K.delete(Te)}),K.size===0){G(L);return}setTimeout(de,10)}te.get("KHR_parallel_shader_compile")!==null?de():setTimeout(de,10)})};let pt=null;function ui(L){pt&&pt(L)}function Zn(){es.stop()}function uh(){es.start()}const es=new Yu;es.setAnimationLoop(ui),typeof self<"u"&&es.setContext(self),this.setAnimationLoop=function(L){pt=L,me.setAnimationLoop(L),L===null?es.stop():es.start()},me.addEventListener("sessionstart",Zn),me.addEventListener("sessionend",uh),this.render=function(L,H){if(H!==void 0&&H.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(S===!0)return;if(L.matrixWorldAutoUpdate===!0&&L.updateMatrixWorld(),H.parent===null&&H.matrixWorldAutoUpdate===!0&&H.updateMatrixWorld(),me.enabled===!0&&me.isPresenting===!0&&(me.cameraAutoUpdate===!0&&me.updateCamera(H),H=me.getCamera()),L.isScene===!0&&L.onBeforeRender(x,L,H,T),d=pe.get(L,_.length),d.init(H),_.push(d),J.multiplyMatrices(H.projectionMatrix,H.matrixWorldInverse),he.setFromProjectionMatrix(J,ai,H.reversedDepth),j=this.localClippingEnabled,ue=ae.init(this.clippingPlanes,j),m=$.get(L,v.length),m.init(),v.push(m),me.enabled===!0&&me.isPresenting===!0){const de=x.xr.getDepthSensingMesh();de!==null&&xo(de,H,-1/0,x.sortObjects)}xo(L,H,0,x.sortObjects),m.finish(),x.sortObjects===!0&&m.sort(W,q),Ae=me.enabled===!1||me.isPresenting===!1||me.hasDepthSensing()===!1,Ae&&Ee.addToRenderList(m,L),this.info.render.frame++,ue===!0&&ae.beginShadows();const Y=d.state.shadowsArray;Me.render(Y,L,H),ue===!0&&ae.endShadows(),this.info.autoReset===!0&&this.info.reset();const K=m.opaque,G=m.transmissive;if(d.setupLights(),H.isArrayCamera){const de=H.cameras;if(G.length>0)for(let Te=0,Ue=de.length;Te<Ue;Te++){const De=de[Te];ph(K,G,L,De)}Ae&&Ee.render(L);for(let Te=0,Ue=de.length;Te<Ue;Te++){const De=de[Te];dh(m,L,De,De.viewport)}}else G.length>0&&ph(K,G,L,H),Ae&&Ee.render(L),dh(m,L,H);T!==null&&E===0&&(we.updateMultisampleRenderTarget(T),we.updateRenderTargetMipmap(T)),L.isScene===!0&&L.onAfterRender(x,L,H),xe.resetDefaultState(),M=-1,y=null,_.pop(),_.length>0?(d=_[_.length-1],ue===!0&&ae.setGlobalState(x.clippingPlanes,d.state.camera)):d=null,v.pop(),v.length>0?m=v[v.length-1]:m=null};function xo(L,H,Y,K){if(L.visible===!1)return;if(L.layers.test(H.layers)){if(L.isGroup)Y=L.renderOrder;else if(L.isLOD)L.autoUpdate===!0&&L.update(H);else if(L.isLight)d.pushLight(L),L.castShadow&&d.pushShadow(L);else if(L.isSprite){if(!L.frustumCulled||he.intersectsSprite(L)){K&&Le.setFromMatrixPosition(L.matrixWorld).applyMatrix4(J);const Te=V.update(L),Ue=L.material;Ue.visible&&m.push(L,Te,Ue,Y,Le.z,null)}}else if((L.isMesh||L.isLine||L.isPoints)&&(!L.frustumCulled||he.intersectsObject(L))){const Te=V.update(L),Ue=L.material;if(K&&(L.boundingSphere!==void 0?(L.boundingSphere===null&&L.computeBoundingSphere(),Le.copy(L.boundingSphere.center)):(Te.boundingSphere===null&&Te.computeBoundingSphere(),Le.copy(Te.boundingSphere.center)),Le.applyMatrix4(L.matrixWorld).applyMatrix4(J)),Array.isArray(Ue)){const De=Te.groups;for(let Ve=0,Xe=De.length;Ve<Xe;Ve++){const Oe=De[Ve],st=Ue[Oe.materialIndex];st&&st.visible&&m.push(L,Te,st,Y,Le.z,Oe)}}else Ue.visible&&m.push(L,Te,Ue,Y,Le.z,null)}}const de=L.children;for(let Te=0,Ue=de.length;Te<Ue;Te++)xo(de[Te],H,Y,K)}function dh(L,H,Y,K){const G=L.opaque,de=L.transmissive,Te=L.transparent;d.setupLightsView(Y),ue===!0&&ae.setGlobalState(x.clippingPlanes,Y),K&&ee.viewport(A.copy(K)),G.length>0&&ea(G,H,Y),de.length>0&&ea(de,H,Y),Te.length>0&&ea(Te,H,Y),ee.buffers.depth.setTest(!0),ee.buffers.depth.setMask(!0),ee.buffers.color.setMask(!0),ee.setPolygonOffset(!1)}function ph(L,H,Y,K){if((Y.isScene===!0?Y.overrideMaterial:null)!==null)return;d.state.transmissionRenderTarget[K.id]===void 0&&(d.state.transmissionRenderTarget[K.id]=new Pi(1,1,{generateMipmaps:!0,type:te.has("EXT_color_buffer_half_float")||te.has("EXT_color_buffer_float")?Zi:hi,minFilter:fn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ct.workingColorSpace}));const de=d.state.transmissionRenderTarget[K.id],Te=K.viewport||A;de.setSize(Te.z*x.transmissionResolutionScale,Te.w*x.transmissionResolutionScale);const Ue=x.getRenderTarget(),De=x.getActiveCubeFace(),Ve=x.getActiveMipmapLevel();x.setRenderTarget(de),x.getClearColor(N),k=x.getClearAlpha(),k<1&&x.setClearColor(16777215,.5),x.clear(),Ae&&Ee.render(Y);const Xe=x.toneMapping;x.toneMapping=Ki;const Oe=K.viewport;if(K.viewport!==void 0&&(K.viewport=void 0),d.setupLightsView(K),ue===!0&&ae.setGlobalState(x.clippingPlanes,K),ea(L,Y,K),we.updateMultisampleRenderTarget(de),we.updateRenderTargetMipmap(de),te.has("WEBGL_multisampled_render_to_texture")===!1){let st=!1;for(let xt=0,Nt=H.length;xt<Nt;xt++){const At=H[xt],Mt=At.object,Be=At.geometry,Lt=At.material,ht=At.group;if(Lt.side===Ot&&Mt.layers.test(K.layers)){const _n=Lt.side;Lt.side=dn,Lt.needsUpdate=!0,mh(Mt,Y,K,Be,Lt,ht),Lt.side=_n,Lt.needsUpdate=!0,st=!0}}st===!0&&(we.updateMultisampleRenderTarget(de),we.updateRenderTargetMipmap(de))}x.setRenderTarget(Ue,De,Ve),x.setClearColor(N,k),Oe!==void 0&&(K.viewport=Oe),x.toneMapping=Xe}function ea(L,H,Y){const K=H.isScene===!0?H.overrideMaterial:null;for(let G=0,de=L.length;G<de;G++){const Te=L[G],Ue=Te.object,De=Te.geometry,Ve=Te.group;let Xe=Te.material;Xe.allowOverride===!0&&K!==null&&(Xe=K),Ue.layers.test(Y.layers)&&mh(Ue,H,Y,De,Xe,Ve)}}function mh(L,H,Y,K,G,de){L.onBeforeRender(x,H,Y,K,G,de),L.modelViewMatrix.multiplyMatrices(Y.matrixWorldInverse,L.matrixWorld),L.normalMatrix.getNormalMatrix(L.modelViewMatrix),G.onBeforeRender(x,H,Y,K,L,de),G.transparent===!0&&G.side===Ot&&G.forceSinglePass===!1?(G.side=dn,G.needsUpdate=!0,x.renderBufferDirect(Y,H,K,G,L,de),G.side=li,G.needsUpdate=!0,x.renderBufferDirect(Y,H,K,G,L,de),G.side=Ot):x.renderBufferDirect(Y,H,K,G,L,de),L.onAfterRender(x,H,Y,K,G,de)}function ta(L,H,Y){H.isScene!==!0&&(H=ge);const K=be.get(L),G=d.state.lights,de=d.state.shadowsArray,Te=G.state.version,Ue=Z.getParameters(L,G.state,de,H,Y),De=Z.getProgramCacheKey(Ue);let Ve=K.programs;K.environment=L.isMeshStandardMaterial?H.environment:null,K.fog=H.fog,K.envMap=(L.isMeshStandardMaterial?ye:je).get(L.envMap||K.environment),K.envMapRotation=K.environment!==null&&L.envMap===null?H.environmentRotation:L.envMapRotation,Ve===void 0&&(L.addEventListener("dispose",ie),Ve=new Map,K.programs=Ve);let Xe=Ve.get(De);if(Xe!==void 0){if(K.currentProgram===Xe&&K.lightsStateVersion===Te)return bh(L,Ue),Xe}else Ue.uniforms=Z.getUniforms(L),L.onBeforeCompile(Ue,x),Xe=Z.acquireProgram(Ue,De),Ve.set(De,Xe),K.uniforms=Ue.uniforms;const Oe=K.uniforms;return(!L.isShaderMaterial&&!L.isRawShaderMaterial||L.clipping===!0)&&(Oe.clippingPlanes=ae.uniform),bh(L,Ue),K.needsLights=Pd(L),K.lightsStateVersion=Te,K.needsLights&&(Oe.ambientLightColor.value=G.state.ambient,Oe.lightProbe.value=G.state.probe,Oe.directionalLights.value=G.state.directional,Oe.directionalLightShadows.value=G.state.directionalShadow,Oe.spotLights.value=G.state.spot,Oe.spotLightShadows.value=G.state.spotShadow,Oe.rectAreaLights.value=G.state.rectArea,Oe.ltc_1.value=G.state.rectAreaLTC1,Oe.ltc_2.value=G.state.rectAreaLTC2,Oe.pointLights.value=G.state.point,Oe.pointLightShadows.value=G.state.pointShadow,Oe.hemisphereLights.value=G.state.hemi,Oe.directionalShadowMap.value=G.state.directionalShadowMap,Oe.directionalShadowMatrix.value=G.state.directionalShadowMatrix,Oe.spotShadowMap.value=G.state.spotShadowMap,Oe.spotLightMatrix.value=G.state.spotLightMatrix,Oe.spotLightMap.value=G.state.spotLightMap,Oe.pointShadowMap.value=G.state.pointShadowMap,Oe.pointShadowMatrix.value=G.state.pointShadowMatrix),K.currentProgram=Xe,K.uniformsList=null,Xe}function gh(L){if(L.uniformsList===null){const H=L.currentProgram.getUniforms();L.uniformsList=Ba.seqWithValue(H.seq,L.uniforms)}return L.uniformsList}function bh(L,H){const Y=be.get(L);Y.outputColorSpace=H.outputColorSpace,Y.batching=H.batching,Y.batchingColor=H.batchingColor,Y.instancing=H.instancing,Y.instancingColor=H.instancingColor,Y.instancingMorph=H.instancingMorph,Y.skinning=H.skinning,Y.morphTargets=H.morphTargets,Y.morphNormals=H.morphNormals,Y.morphColors=H.morphColors,Y.morphTargetsCount=H.morphTargetsCount,Y.numClippingPlanes=H.numClippingPlanes,Y.numIntersection=H.numClipIntersection,Y.vertexAlphas=H.vertexAlphas,Y.vertexTangents=H.vertexTangents,Y.toneMapping=H.toneMapping}function Rd(L,H,Y,K,G){H.isScene!==!0&&(H=ge),we.resetTextureUnits();const de=H.fog,Te=K.isMeshStandardMaterial?H.environment:null,Ue=T===null?x.outputColorSpace:T.isXRRenderTarget===!0?T.texture.colorSpace:rn,De=(K.isMeshStandardMaterial?ye:je).get(K.envMap||Te),Ve=K.vertexColors===!0&&!!Y.attributes.color&&Y.attributes.color.itemSize===4,Xe=!!Y.attributes.tangent&&(!!K.normalMap||K.anisotropy>0),Oe=!!Y.morphAttributes.position,st=!!Y.morphAttributes.normal,xt=!!Y.morphAttributes.color;let Nt=Ki;K.toneMapped&&(T===null||T.isXRRenderTarget===!0)&&(Nt=x.toneMapping);const At=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,Mt=At!==void 0?At.length:0,Be=be.get(K),Lt=d.state.lights;if(ue===!0&&(j===!0||L!==y)){const on=L===y&&K.id===M;ae.setState(K,L,on)}let ht=!1;K.version===Be.__version?(Be.needsLights&&Be.lightsStateVersion!==Lt.state.version||Be.outputColorSpace!==Ue||G.isBatchedMesh&&Be.batching===!1||!G.isBatchedMesh&&Be.batching===!0||G.isBatchedMesh&&Be.batchingColor===!0&&G.colorTexture===null||G.isBatchedMesh&&Be.batchingColor===!1&&G.colorTexture!==null||G.isInstancedMesh&&Be.instancing===!1||!G.isInstancedMesh&&Be.instancing===!0||G.isSkinnedMesh&&Be.skinning===!1||!G.isSkinnedMesh&&Be.skinning===!0||G.isInstancedMesh&&Be.instancingColor===!0&&G.instanceColor===null||G.isInstancedMesh&&Be.instancingColor===!1&&G.instanceColor!==null||G.isInstancedMesh&&Be.instancingMorph===!0&&G.morphTexture===null||G.isInstancedMesh&&Be.instancingMorph===!1&&G.morphTexture!==null||Be.envMap!==De||K.fog===!0&&Be.fog!==de||Be.numClippingPlanes!==void 0&&(Be.numClippingPlanes!==ae.numPlanes||Be.numIntersection!==ae.numIntersection)||Be.vertexAlphas!==Ve||Be.vertexTangents!==Xe||Be.morphTargets!==Oe||Be.morphNormals!==st||Be.morphColors!==xt||Be.toneMapping!==Nt||Be.morphTargetsCount!==Mt)&&(ht=!0):(ht=!0,Be.__version=K.version);let _n=Be.currentProgram;ht===!0&&(_n=ta(K,H,G));let xs=!1,yn=!1,pr=!1;const Dt=_n.getUniforms(),Rn=Be.uniforms;if(ee.useProgram(_n.program)&&(xs=!0,yn=!0,pr=!0),K.id!==M&&(M=K.id,yn=!0),xs||y!==L){ee.buffers.depth.getReversed()&&L.reversedDepth!==!0&&(L._reversedDepth=!0,L.updateProjectionMatrix()),Dt.setValue(z,"projectionMatrix",L.projectionMatrix),Dt.setValue(z,"viewMatrix",L.matrixWorldInverse);const pn=Dt.map.cameraPosition;pn!==void 0&&pn.setValue(z,oe.setFromMatrixPosition(L.matrixWorld)),le.logarithmicDepthBuffer&&Dt.setValue(z,"logDepthBufFC",2/(Math.log(L.far+1)/Math.LN2)),(K.isMeshPhongMaterial||K.isMeshToonMaterial||K.isMeshLambertMaterial||K.isMeshBasicMaterial||K.isMeshStandardMaterial||K.isShaderMaterial)&&Dt.setValue(z,"isOrthographic",L.isOrthographicCamera===!0),y!==L&&(y=L,yn=!0,pr=!0)}if(G.isSkinnedMesh){Dt.setOptional(z,G,"bindMatrix"),Dt.setOptional(z,G,"bindMatrixInverse");const on=G.skeleton;on&&(on.boneTexture===null&&on.computeBoneTexture(),Dt.setValue(z,"boneTexture",on.boneTexture,we))}G.isBatchedMesh&&(Dt.setOptional(z,G,"batchingTexture"),Dt.setValue(z,"batchingTexture",G._matricesTexture,we),Dt.setOptional(z,G,"batchingIdTexture"),Dt.setValue(z,"batchingIdTexture",G._indirectTexture,we),Dt.setOptional(z,G,"batchingColorTexture"),G._colorsTexture!==null&&Dt.setValue(z,"batchingColorTexture",G._colorsTexture,we));const Cn=Y.morphAttributes;if((Cn.position!==void 0||Cn.normal!==void 0||Cn.color!==void 0)&&ne.update(G,Y,_n),(yn||Be.receiveShadow!==G.receiveShadow)&&(Be.receiveShadow=G.receiveShadow,Dt.setValue(z,"receiveShadow",G.receiveShadow)),K.isMeshGouraudMaterial&&K.envMap!==null&&(Rn.envMap.value=De,Rn.flipEnvMap.value=De.isCubeTexture&&De.isRenderTargetTexture===!1?-1:1),K.isMeshStandardMaterial&&K.envMap===null&&H.environment!==null&&(Rn.envMapIntensity.value=H.environmentIntensity),yn&&(Dt.setValue(z,"toneMappingExposure",x.toneMappingExposure),Be.needsLights&&Cd(Rn,pr),de&&K.fog===!0&&Q.refreshFogUniforms(Rn,de),Q.refreshMaterialUniforms(Rn,K,I,O,d.state.transmissionRenderTarget[L.id]),Ba.upload(z,gh(Be),Rn,we)),K.isShaderMaterial&&K.uniformsNeedUpdate===!0&&(Ba.upload(z,gh(Be),Rn,we),K.uniformsNeedUpdate=!1),K.isSpriteMaterial&&Dt.setValue(z,"center",G.center),Dt.setValue(z,"modelViewMatrix",G.modelViewMatrix),Dt.setValue(z,"normalMatrix",G.normalMatrix),Dt.setValue(z,"modelMatrix",G.matrixWorld),K.isShaderMaterial||K.isRawShaderMaterial){const on=K.uniformsGroups;for(let pn=0,_o=on.length;pn<_o;pn++){const ts=on[pn];qe.update(ts,_n),qe.bind(ts,_n)}}return _n}function Cd(L,H){L.ambientLightColor.needsUpdate=H,L.lightProbe.needsUpdate=H,L.directionalLights.needsUpdate=H,L.directionalLightShadows.needsUpdate=H,L.pointLights.needsUpdate=H,L.pointLightShadows.needsUpdate=H,L.spotLights.needsUpdate=H,L.spotLightShadows.needsUpdate=H,L.rectAreaLights.needsUpdate=H,L.hemisphereLights.needsUpdate=H}function Pd(L){return L.isMeshLambertMaterial||L.isMeshToonMaterial||L.isMeshPhongMaterial||L.isMeshStandardMaterial||L.isShadowMaterial||L.isShaderMaterial&&L.lights===!0}this.getActiveCubeFace=function(){return w},this.getActiveMipmapLevel=function(){return E},this.getRenderTarget=function(){return T},this.setRenderTargetTextures=function(L,H,Y){const K=be.get(L);K.__autoAllocateDepthBuffer=L.resolveDepthBuffer===!1,K.__autoAllocateDepthBuffer===!1&&(K.__useRenderToTexture=!1),be.get(L.texture).__webglTexture=H,be.get(L.depthTexture).__webglTexture=K.__autoAllocateDepthBuffer?void 0:Y,K.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(L,H){const Y=be.get(L);Y.__webglFramebuffer=H,Y.__useDefaultFramebuffer=H===void 0};const Ld=z.createFramebuffer();this.setRenderTarget=function(L,H=0,Y=0){T=L,w=H,E=Y;let K=!0,G=null,de=!1,Te=!1;if(L){const De=be.get(L);if(De.__useDefaultFramebuffer!==void 0)ee.bindFramebuffer(z.FRAMEBUFFER,null),K=!1;else if(De.__webglFramebuffer===void 0)we.setupRenderTarget(L);else if(De.__hasExternalTextures)we.rebindTextures(L,be.get(L.texture).__webglTexture,be.get(L.depthTexture).__webglTexture);else if(L.depthBuffer){const Oe=L.depthTexture;if(De.__boundDepthTexture!==Oe){if(Oe!==null&&be.has(Oe)&&(L.width!==Oe.image.width||L.height!==Oe.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");we.setupDepthRenderbuffer(L)}}const Ve=L.texture;(Ve.isData3DTexture||Ve.isDataArrayTexture||Ve.isCompressedArrayTexture)&&(Te=!0);const Xe=be.get(L).__webglFramebuffer;L.isWebGLCubeRenderTarget?(Array.isArray(Xe[H])?G=Xe[H][Y]:G=Xe[H],de=!0):L.samples>0&&we.useMultisampledRTT(L)===!1?G=be.get(L).__webglMultisampledFramebuffer:Array.isArray(Xe)?G=Xe[Y]:G=Xe,A.copy(L.viewport),R.copy(L.scissor),C=L.scissorTest}else A.copy(X).multiplyScalar(I).floor(),R.copy(re).multiplyScalar(I).floor(),C=ce;if(Y!==0&&(G=Ld),ee.bindFramebuffer(z.FRAMEBUFFER,G)&&K&&ee.drawBuffers(L,G),ee.viewport(A),ee.scissor(R),ee.setScissorTest(C),de){const De=be.get(L.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_CUBE_MAP_POSITIVE_X+H,De.__webglTexture,Y)}else if(Te){const De=H;for(let Ve=0;Ve<L.textures.length;Ve++){const Xe=be.get(L.textures[Ve]);z.framebufferTextureLayer(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0+Ve,Xe.__webglTexture,Y,De)}}else if(L!==null&&Y!==0){const De=be.get(L.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,De.__webglTexture,Y)}M=-1},this.readRenderTargetPixels=function(L,H,Y,K,G,de,Te,Ue=0){if(!(L&&L.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let De=be.get(L).__webglFramebuffer;if(L.isWebGLCubeRenderTarget&&Te!==void 0&&(De=De[Te]),De){ee.bindFramebuffer(z.FRAMEBUFFER,De);try{const Ve=L.textures[Ue],Xe=Ve.format,Oe=Ve.type;if(!le.textureFormatReadable(Xe)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!le.textureTypeReadable(Oe)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}H>=0&&H<=L.width-K&&Y>=0&&Y<=L.height-G&&(L.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+Ue),z.readPixels(H,Y,K,G,Ne.convert(Xe),Ne.convert(Oe),de))}finally{const Ve=T!==null?be.get(T).__webglFramebuffer:null;ee.bindFramebuffer(z.FRAMEBUFFER,Ve)}}},this.readRenderTargetPixelsAsync=async function(L,H,Y,K,G,de,Te,Ue=0){if(!(L&&L.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let De=be.get(L).__webglFramebuffer;if(L.isWebGLCubeRenderTarget&&Te!==void 0&&(De=De[Te]),De)if(H>=0&&H<=L.width-K&&Y>=0&&Y<=L.height-G){ee.bindFramebuffer(z.FRAMEBUFFER,De);const Ve=L.textures[Ue],Xe=Ve.format,Oe=Ve.type;if(!le.textureFormatReadable(Xe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!le.textureTypeReadable(Oe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const st=z.createBuffer();z.bindBuffer(z.PIXEL_PACK_BUFFER,st),z.bufferData(z.PIXEL_PACK_BUFFER,de.byteLength,z.STREAM_READ),L.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+Ue),z.readPixels(H,Y,K,G,Ne.convert(Xe),Ne.convert(Oe),0);const xt=T!==null?be.get(T).__webglFramebuffer:null;ee.bindFramebuffer(z.FRAMEBUFFER,xt);const Nt=z.fenceSync(z.SYNC_GPU_COMMANDS_COMPLETE,0);return z.flush(),await Kp(z,Nt,4),z.bindBuffer(z.PIXEL_PACK_BUFFER,st),z.getBufferSubData(z.PIXEL_PACK_BUFFER,0,de),z.deleteBuffer(st),z.deleteSync(Nt),de}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(L,H=null,Y=0){const K=Math.pow(2,-Y),G=Math.floor(L.image.width*K),de=Math.floor(L.image.height*K),Te=H!==null?H.x:0,Ue=H!==null?H.y:0;we.setTexture2D(L,0),z.copyTexSubImage2D(z.TEXTURE_2D,Y,0,0,Te,Ue,G,de),ee.unbindTexture()};const Dd=z.createFramebuffer(),Id=z.createFramebuffer();this.copyTextureToTexture=function(L,H,Y=null,K=null,G=0,de=null){de===null&&(G!==0?(Yr("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),de=G,G=0):de=0);let Te,Ue,De,Ve,Xe,Oe,st,xt,Nt;const At=L.isCompressedTexture?L.mipmaps[de]:L.image;if(Y!==null)Te=Y.max.x-Y.min.x,Ue=Y.max.y-Y.min.y,De=Y.isBox3?Y.max.z-Y.min.z:1,Ve=Y.min.x,Xe=Y.min.y,Oe=Y.isBox3?Y.min.z:0;else{const Cn=Math.pow(2,-G);Te=Math.floor(At.width*Cn),Ue=Math.floor(At.height*Cn),L.isDataArrayTexture?De=At.depth:L.isData3DTexture?De=Math.floor(At.depth*Cn):De=1,Ve=0,Xe=0,Oe=0}K!==null?(st=K.x,xt=K.y,Nt=K.z):(st=0,xt=0,Nt=0);const Mt=Ne.convert(H.format),Be=Ne.convert(H.type);let Lt;H.isData3DTexture?(we.setTexture3D(H,0),Lt=z.TEXTURE_3D):H.isDataArrayTexture||H.isCompressedArrayTexture?(we.setTexture2DArray(H,0),Lt=z.TEXTURE_2D_ARRAY):(we.setTexture2D(H,0),Lt=z.TEXTURE_2D),z.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,H.flipY),z.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,H.premultiplyAlpha),z.pixelStorei(z.UNPACK_ALIGNMENT,H.unpackAlignment);const ht=z.getParameter(z.UNPACK_ROW_LENGTH),_n=z.getParameter(z.UNPACK_IMAGE_HEIGHT),xs=z.getParameter(z.UNPACK_SKIP_PIXELS),yn=z.getParameter(z.UNPACK_SKIP_ROWS),pr=z.getParameter(z.UNPACK_SKIP_IMAGES);z.pixelStorei(z.UNPACK_ROW_LENGTH,At.width),z.pixelStorei(z.UNPACK_IMAGE_HEIGHT,At.height),z.pixelStorei(z.UNPACK_SKIP_PIXELS,Ve),z.pixelStorei(z.UNPACK_SKIP_ROWS,Xe),z.pixelStorei(z.UNPACK_SKIP_IMAGES,Oe);const Dt=L.isDataArrayTexture||L.isData3DTexture,Rn=H.isDataArrayTexture||H.isData3DTexture;if(L.isDepthTexture){const Cn=be.get(L),on=be.get(H),pn=be.get(Cn.__renderTarget),_o=be.get(on.__renderTarget);ee.bindFramebuffer(z.READ_FRAMEBUFFER,pn.__webglFramebuffer),ee.bindFramebuffer(z.DRAW_FRAMEBUFFER,_o.__webglFramebuffer);for(let ts=0;ts<De;ts++)Dt&&(z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,be.get(L).__webglTexture,G,Oe+ts),z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,be.get(H).__webglTexture,de,Nt+ts)),z.blitFramebuffer(Ve,Xe,Te,Ue,st,xt,Te,Ue,z.DEPTH_BUFFER_BIT,z.NEAREST);ee.bindFramebuffer(z.READ_FRAMEBUFFER,null),ee.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else if(G!==0||L.isRenderTargetTexture||be.has(L)){const Cn=be.get(L),on=be.get(H);ee.bindFramebuffer(z.READ_FRAMEBUFFER,Dd),ee.bindFramebuffer(z.DRAW_FRAMEBUFFER,Id);for(let pn=0;pn<De;pn++)Dt?z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Cn.__webglTexture,G,Oe+pn):z.framebufferTexture2D(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,Cn.__webglTexture,G),Rn?z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,on.__webglTexture,de,Nt+pn):z.framebufferTexture2D(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,on.__webglTexture,de),G!==0?z.blitFramebuffer(Ve,Xe,Te,Ue,st,xt,Te,Ue,z.COLOR_BUFFER_BIT,z.NEAREST):Rn?z.copyTexSubImage3D(Lt,de,st,xt,Nt+pn,Ve,Xe,Te,Ue):z.copyTexSubImage2D(Lt,de,st,xt,Ve,Xe,Te,Ue);ee.bindFramebuffer(z.READ_FRAMEBUFFER,null),ee.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else Rn?L.isDataTexture||L.isData3DTexture?z.texSubImage3D(Lt,de,st,xt,Nt,Te,Ue,De,Mt,Be,At.data):H.isCompressedArrayTexture?z.compressedTexSubImage3D(Lt,de,st,xt,Nt,Te,Ue,De,Mt,At.data):z.texSubImage3D(Lt,de,st,xt,Nt,Te,Ue,De,Mt,Be,At):L.isDataTexture?z.texSubImage2D(z.TEXTURE_2D,de,st,xt,Te,Ue,Mt,Be,At.data):L.isCompressedTexture?z.compressedTexSubImage2D(z.TEXTURE_2D,de,st,xt,At.width,At.height,Mt,At.data):z.texSubImage2D(z.TEXTURE_2D,de,st,xt,Te,Ue,Mt,Be,At);z.pixelStorei(z.UNPACK_ROW_LENGTH,ht),z.pixelStorei(z.UNPACK_IMAGE_HEIGHT,_n),z.pixelStorei(z.UNPACK_SKIP_PIXELS,xs),z.pixelStorei(z.UNPACK_SKIP_ROWS,yn),z.pixelStorei(z.UNPACK_SKIP_IMAGES,pr),de===0&&H.generateMipmaps&&z.generateMipmap(Lt),ee.unbindTexture()},this.initRenderTarget=function(L){be.get(L).__webglFramebuffer===void 0&&we.setupRenderTarget(L)},this.initTexture=function(L){L.isCubeTexture?we.setTextureCube(L,0):L.isData3DTexture?we.setTexture3D(L,0):L.isDataArrayTexture||L.isCompressedArrayTexture?we.setTexture2DArray(L,0):we.setTexture2D(L,0),ee.unbindTexture()},this.resetState=function(){w=0,E=0,T=null,ee.reset(),xe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ai}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=ct._getDrawingBufferColorSpace(e),t.unpackColorSpace=ct._getUnpackColorSpace()}}function ox(i){const t=document.createElement("canvas");t.width=t.height=128;const n=t.getContext("2d"),s=sn(10091);n.save(),n.translate(64,65),n.lineCap="round";function r(m,d,v,_){n.strokeStyle=v,n.lineWidth=_,n.beginPath(),n.ellipse(0,d,m,m*1.14,0,2.37,7.04),n.stroke()}r(38,0,"#130c0688",20),r(43,2,"#936442ac",6),r(37,-1,"#24150cf5",9),r(31,-2,"#1c1009bb",4),n.beginPath(),n.moveTo(-22,25),n.lineTo(-4,-16),n.lineTo(0,14),n.lineTo(5,-16),n.lineTo(22,25),n.closePath(),n.fillStyle="#301f14a2",n.fill();for(let m=0;m<860;m++){const d=s()*6.283,v=34+s()*22;n.fillStyle=m%2?"#ae8c6b56":"#2a140d7c",n.fillRect(Math.cos(d)*v,Math.sin(d)*v*1.06,s()*3.2,s()*2.8)}n.restore();const a=new Qi(t);a.colorSpace=Pt,a.anisotropy=4;const o=new $n(.222,.247,2,2).rotateX(-Math.PI/2),l=new Kr(new Float32Array(116).fill(-100),1);o.setAttribute("birth",l);const c={imprint:{value:a},age:{value:0},rain:{value:0}},h=new an({uniforms:c,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,vertexShader:`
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
      }`}),f=new Zr(o,h,116);f.count=0,f.frustumCulled=!1,f.renderOrder=1,i.add(f);const u=new St,p=new F,g=new F(0,1,0);let b=0;return{age(m,d){c.age.value+=m*(1+3.7*d),c.rain.value=d},step(m,d,v,_){d<.038||Jr(m,v)||Math.abs(m-30)<1.46||v>98&&v<178&&Math.abs(m)>6.5&&Math.abs(m)<19||(p.set(dt(m-.081,v)-dt(m+.081,v),.162,dt(m,v-.081)-dt(m,v+.081)).normalize(),u.position.set(m,d+.009,v),u.quaternion.setFromUnitVectors(g,p),u.rotateY(-_+.14*(s()-.5)),u.scale.setScalar(.91+.145*s()),u.updateMatrix(),f.setMatrixAt(b,u.matrix),l.setX(b,c.age.value),l.needsUpdate=f.instanceMatrix.needsUpdate=!0,f.count=Math.min(116,f.count+1),b=(b+1)%116)}}}function cx(){const i=document.createElement("canvas");i.width=i.height=96;const e=i.getContext("2d"),t=e.createRadialGradient(48,48,1,48,48,48);for(const[n,s]of[[0,.93],[.3,.7],[.63,.23],[1,0]])t.addColorStop(n,"rgba(255,255,255,"+s+")");return e.fillStyle=t,e.fillRect(0,0,96,96),new Qi(i)}function ac(i,e,t,n,s,r){const a=new Xn;a.position.set(e,dt(e,t),t),a.rotation.y=s;const o=new ft(new Kn(.14,2.45,.16),new $t({color:5649961}));o.position.y=1.12,o.castShadow=!0,a.add(o);const l=document.createElement("canvas");l.width=640,l.height=128;const c=l.getContext("2d"),h=sn(981);c.fillStyle="#753322",c.fillRect(0,0,640,128),c.strokeStyle="#fff3d3",c.lineWidth=3,c.strokeRect(9,10,622,108),c.fillStyle="#f6e5b8",c.font="bold 64px Georgia",c.textAlign="center",c.fillText(n,320+r*36,86,490),c.save(),c.translate(r>0?70:570,64),c.scale(r,1),c.beginPath(),c.moveTo(-36,0),c.lineTo(5,-31),c.lineTo(5,-10),c.lineTo(43,-10),c.lineTo(43,10),c.lineTo(5,10),c.lineTo(5,31),c.fill(),c.restore();for(let p=0;p<900;p++)c.fillStyle=h()>.4?"#120c072d":"#fffac721",c.fillRect(h()*640,h()*128,h()*49,h()*3);const f=new Qi(l);f.colorSpace=Pt,f.anisotropy=4;const u=new ft(new Kn(2.34,.47,.085),new $t({map:f,roughness:.92}));u.position.set(-.1*r,r===1?2.09:1.53,.13),u.rotation.z=-.025*r,u.castShadow=!0,a.add(u),i.add(a)}function lx(i,e){ac(i,-24,-65,"SAW MILL",.7,-1),ac(i,9,-100,"RAIL BRIDGE",Math.PI,1),ac(i,1,-100,"WILLOW FORD",Math.PI,-1);const t=sn(1894),n=cx(),s=new St,r=["FL3","FR3","HL3","HR3"].map(w=>e.root.getObjectByName(w)),a=new Ei({color:1314573,map:n,transparent:!0,depthWrite:!1,opacity:.65,polygonOffset:!0,polygonOffsetFactor:-2}),o=new Zr(new $n(1,1).rotateX(-Math.PI/2),a,28);o.frustumCulled=!1,i.add(o);function l(w,E,T,M,y=0,A=dt(w,E)+.034){if(A<0)return;const R=(dt(w-.27,E)-dt(w+.27,E))/.54,C=(dt(w,E+.27)-dt(w,E-.27))/.54;s.position.set(w,A,E),s.rotation.set(Math.atan(C),-y,Math.atan(R),"ZXY"),s.scale.set(T,1,M),s.updateMatrix(),o.setMatrixAt(o.count++,s.matrix)}const c=ox(i),h=260,f=new F,u=new Float32Array(h*3),p=new Float32Array(h*3),g=new Float32Array(h),b=new ot,m=new Float32Array(3*h);b.setAttribute("life",new Rt(m,3)),b.setAttribute("position",new Rt(u,3)),b.setAttribute("shade",new Rt(p,3)),b.setAttribute("size",new Rt(g,1));const d=new Zl(b,new an({transparent:!0,depthWrite:!1,lights:!0,uniforms:{...Gl.clone(_e.lights),height:{value:900}},vertexShader:`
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
    }`}));d.onBeforeRender=w=>{d.material.uniforms.height.value=w.domElement.height},d.frustumCulled=!1,i.add(d);const v=Array.from({length:h},()=>({life:0})),_=[!1,!1,!1,!1],x=r.map(()=>new F(0,0,2));let S=0;return(w,E,T,M,y)=>{for(const N of x)N.z+=w;if(c.age(w,E.wet),o.count=0,!e.root.visible)return d.visible=!1,x;d.visible=!0;const{horseX:A,horseZ:R,horseYaw:C}=E;l(A,R,1.58,3.18,C),E.mounted||l(E.x,E.z,.96,.68);for(const{person:N}of T)if(N.root.visible){const k=N.root.position;l(k.x,k.z,.87,.82,0,k.y+.025)}for(const{mare:N,person:k}of M)if(N.root.visible){const D=N.root.position;l(D.x,D.z,1.58,3.18,-N.root.rotation.y),k.root.parent===i&&l(k.root.position.x,k.root.position.z,.82,.72)}for(const[N,k]of r.entries()){k.localToWorld(f.set(0,-.178,-.08));const D=dt(f.x,f.z),O=f.y-D<.057;if(O&&l(f.x,f.z,.39,.47,C),O&&!_[N]&&E.mounted&&Math.abs(E.speed)>.8&&!Jr(A,R)){const I=D<.035||E.wet>.4,W=I&&D>.035;I&&x[N].set(f.x,f.z,0),c.step(f.x,D,f.z,C);for(let q=0;q<(I?23:12);q++){const X=S++%h,re=!I&&q<5,ce=re?.49+t()*.42:.28+t()*.29,he=E.speed*t()*(re?.137:.217);v[X]={life:ce,total:ce,dust:re,floor:Math.max(0,D),diameter:re?.48+t()*.48:I?.013+.028*t():.007+.019*t(),x:(t()-.5)*1.95-Math.sin(C)*he,y:re?.28+t()*.52:.45+t()*2.7,z:(t()-.5)*1.73+Math.cos(C)*he},u.set([f.x,Math.max(0,D)+.032,f.z],X*3),p.set(I?W?[.23,.141,.074]:[1.05,1.22,1.44]:re?[.602,.423,.233]:[.19,.117,.061],X*3)}}_[N]=O}for(let N=0;N<h;N++){const k=v[N];if(k.life<=0){g[N]=0,u[N*3+1]=-100;continue}k.life-=w,u[N*3]+=k.x*w,u[N*3+1]+=k.y*w,u[N*3+2]+=k.z*w;const D=1-gt(k.life/k.total);k.dust?(k.x+=w*.5,k.y*=1-.58*w):k.y-=w*9.81;const O=u[N*3+1]-k.floor;O<-.06&&(k.life=0),g[N]=k.diameter*(k.dust?.19+Math.sqrt(D):1-.64*D),m.set([D,k.dust?0:1,O],N*3)}o.instanceMatrix.needsUpdate=!0;for(const N of Object.values(b.attributes))N.needsUpdate=!0;return x}}let Pa;function Of(i,e){const t=new Di(i,e,e);return t.wrapS=t.wrapT=Un,t.minFilter=fn,t.magFilter=zt,t.generateMipmaps=!0,t.anisotropy=4,t.needsUpdate=!0,t}function hx(){if(Pa)return Pa;const i=512,e=sn(1861),t=new Uint8Array(i*i*4),n=new Uint8Array(i*i*4),s=new Float32Array(i*i);for(let u=0;u<21500;u++){const p=e()*i,g=e()*i,b=7+e()**2*62,m=e()*2-1,d=(e()-.5)*.128,v=(e()-.5)*1.1;for(let _=0;_<b;_++){const x=_/b,S=g+_*d+m*x*(1-x)*5,w=S-Math.floor(S),E=p+_&511,T=v*(1-Math.abs(2*x-1)**3);s[E+(Math.floor(S)&511)*i]+=T*(1-w),s[E+(Math.floor(S+1)&511)*i]+=T*w}}const r=[4,8,16,32,64,128,256],a=r.map(u=>Float32Array.from({length:u*u},()=>e()-.5)),o=Float32Array.from({length:512},()=>e()*.84+.08),l=u=>gt(u)*255,{sin:c,cos:h,floor:f}=Math;for(let u=0;u<i;u++)for(let p=0;p<i;p++){const g=p+i*u,b=4*g;let m=0,d=0;for(let A=0;A<r.length;A++){const R=r[A],C=R-1,N=a[A],k=p*R/i,D=u*R/i,O=f(k),I=f(D),W=O+1&C,q=I+1&C,X=k-O,re=D-I,ce=X*X*(3-2*X),he=re*re*(3-2*re),ue=Tt(Tt(N[O+I*R],N[W+I*R],ce),Tt(N[O+q*R],N[W+q*R],ce),he);m+=ue*(.83*.64**A),d+=ue*(A<3?.06:A===3?.38:.52)}const v=p/32,_=u/32;let x=9,S=9;for(let A=f(_)-1;A<=f(_)+1;A++)for(let R=f(v)-1;R<=f(v)+1;R++){const C=2*((A&15)*16+(R&15)),N=(v-R-o[C])**2+(_-A-o[C+1])**2;N<x?(S=x,x=N):N<S&&(S=N)}const w=Math.sqrt(S)-Math.sqrt(x),E=e()-.5;n[b]=l(.5+m),n[b+1]=l(.5+d*.73+E*.083),n[b+2]=l(Math.sqrt(x)),n[b+3]=l(w*2.35);const T=h(1.570796*p+.38*m),M=h(1.570796*u+.38*d),y=c(.392699*(p+u)+m*.4);t[b]=l(.5+.47*s[g]+.1*E),t[b+1]=l(.5+E*.84+d*.23),t[b+2]=l(.47+.26*(y>0?T:M)+.19*y+.094*d+E*.21),t[b+3]=l(.39+.22*d+.36*E+.21*gt(w*7)-.38*gt(1-w*18))}return Pa={fibres:{value:Of(t,i)},marble:{value:Of(n,i)}},Pa}const zf=`
  varying vec3 vRest,vAxes,vComb;
  varying vec2 vRegion;
`,fx=`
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
`,ux=`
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
`,dx=`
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
  relief+=skin*.00012*speck+brass*.00016*pores+hair*(.000085*speck+.00042*tress);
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
`,px=`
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
`,mx=`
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
`;function Qu(i,e,t=!1){const n=i.clone();n.side=e?li:Ot,n.shadowSide=Ot,n.forceSinglePass=!0;const s=n.userData.rainOnCoat={value:0},r=n.userData.blink={value:0},a=hx();return n.customProgramCacheKey=()=>e?"groomed mare":"courier cloth",n.onBeforeCompile=o=>{Object.assign(o.uniforms,a,{rainOnCoat:s,stubble:{value:Number(t)},blink:r});const l=e?`
      vRegion=vec2(floor(uv.x*16.+.0001),uv.y);
      float mane=step(1.5,vRegion.x)*step(vRegion.x,3.5);
      float hang=max(mane,max(smoothstep(.12,.78,position.z),1.-smoothstep(.62,1.33,position.y)));
      hang=max(hang,1.-smoothstep(-1.21,-.66,position.z));
      vec3 hairDir=mix(vec3(.062,-.28,1.),vec3(.07,-1.,.23),hang);
    `:`
      vRegion=vec2(floor(uv.y*16.),fract(uv.y*16.)/.875);
      float swept=smoothstep(1.565,1.608,position.y)*smoothstep(.02,.061,abs(position.x));
      vec3 hairDir=mix(vec3(.015,-1.,.12),vec3(.08*sign(position.x),-.37,1.),swept);
    `;o.vertexShader=`uniform float blink;
`+zf+o.vertexShader.replace("#include <skinnormal_vertex>",`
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
    `)),o.fragmentShader=zf+fx+o.fragmentShader.replace("#include <color_fragment>",ux+(e?px:dx)+`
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
      `).replace("#include <opaque_fragment>",mx)},n}function gx(i){const{uv:e,position:t}=i.attributes,n=new Int32Array(e.count).fill(-1),s=i.index.array;function r(l){for(;n[l]!==l;)l=n[l];return l}for(let l=0;l<e.count;l++){const c=e.getX(l)*16;(c>2&&c<2.5||c>3&&c<3.5)&&(n[l]=l)}for(let l=0;l<s.length;l+=3){const c=s[l],h=s[l+1],f=s[l+2];if(n[c]<0||n[h]<0||n[f]<0)continue;const u=r(c);n[r(h)]=u,n[r(f)]=u}const a=new Map,o=new F;for(let l=0;l<e.count;l++){if(n[l]<0)continue;const c=r(l);let h=a.get(c);h||(h=[],a.set(c,h));const f=Math.round(e.getX(l)*16%1*64)-1,u=h[f]??={p:new F,id:l,n:0};u.n++,u.p.add(o.fromBufferAttribute(t,l))}for(const l of a.values())for(const c of l)c.p.divideScalar(c.n);return a}function bx(i,e){const{position:t,color:n,normal:s,skinIndex:r,skinWeight:a,uv:o}=i.attributes,l=sn(19377),c=Math.PI,h={position:[],normal:[],color:[],width:[],comb:[],fly:[],skinIndex:[],skinWeight:[]},f=[],u=new F,p=new F,g=new F,b=new F,m=new F,d=new F,v=new F,_=new F;function x(k,D,O,I=0,W=0){if(h.position.push(u.x,u.y,u.z),h.normal.push(p.x,p.y,p.z),h.comb.push(b.x,b.y,b.z),h.color.push(g.x,g.y,g.z),h.width.push(k,D),h.fly.push(I,W),typeof O=="number"){const q=O*4;for(let X=q;X<q+4;X++)h.skinIndex.push(r.array[X]),h.skinWeight.push(a.array[X])}else for(let q=0;q<4;q++)h.skinIndex.push(O[q]?.[0]??0),h.skinWeight.push(O[q]?.[1]??0)}const S=gx(i);let w=0;for(const k of S.values()){const D=k.length>12,O=k.length===9?22:D?11:7;w+=O;for(let I=0;I<O;I++){const W=l()*c*2,q=l()*c*2,X=(l()-.5)*(D?.073:.055),re=.002+l()*(D?.023:.017),ce=32e-5+l()*47e-5,he=.54+l()**2*2.03,ue=h.position.length/3;for(let j=0;j<k.length;j++){const J=k[j],oe=j/(k.length-1);b.subVectors(k[Math.min(j+1,k.length-1)].p,k[Math.max(j-1,0)].p).normalize(),v.set(Math.cos(W),0,Math.sin(W)).addScaledVector(b,-v.dot(b)).normalize(),p.copy(v);const Le=re*(1+.42*Math.sin(oe*10+q))*Math.min(1,oe*5);u.copy(J.p).addScaledVector(p,Le),u.x+=oe*oe*X,u.y-=oe**3*(.027+.022*Math.sin(q)),g.fromBufferAttribute(n,J.id).multiplyScalar(he*(.7+.3*oe));const ge=ce*(1-oe**3*.984),Ae=oe*oe*(D?1:.74);x(ge,1,J.id,Ae,q),x(-ge,1,J.id,Ae,q);const ze=ue+j*2;j&&f.push(ze-2,ze-1,ze,ze,ze-1,ze+1)}}}function E(k,D,O,I,W){const q=h.position.length/3;p.copy(k).normalize(),b.copy(p);for(let X=0;X<=3;X++){const re=X/3,ce=O*(1-.986*re*re);x(ce,1,W),x(-ce,1,W);const he=q+X*2;X&&f.push(he-2,he-1,he,he,he-1,he+1),u.addScaledVector(b,D/3),b.y-=I,b.normalize()}w++}const T=k=>e.findIndex(D=>D.name===k);for(const k of[-1,1]){const D=k<0?"L":"R",O=[[T("lid"+D),1]],I=T("nose"+D),W=T("head");for(let q=0;q<52;q++){const X=(q+l())/52,re=.043*X-.014,ce=.0292+.125*re-15.5*re*re;u.set(k*(.102+.515*re+.857*ce),1.874-.225*re-5.2*re*re,-1.289+.857*re-.515*ce),g.set(.072,.056,.045).multiplyScalar(.57+.83*l()),m.set(k*(.67+.55*X),.02+.21*l(),-.82+.76*X),E(m,.009+.006*l(),38e-5+23e-5*l(),.32,O)}for(let q=0;q<27;q++){const X=(q+l())/27,re=.009+.055*X,ce=1.442+.015*X+.021*l();u.set(k*re,ce,-1.564+9.2*re*re+.33*(1.452-ce)),g.set(.287,.212,.163).multiplyScalar(.47+.87*l()),m.set(k*(.35+.64*X),-.22-.51*l(),-.95+.57*X);const he=.31*X;E(m,.017+.014*l(),33e-5+18e-5*l(),.126,[[W,1-he],[I,he]])}}const M=f.length,y=i.index.array,A=(k,D)=>D[1]-k[1],R=new Map;let C=0;for(let k=0;k<y.length;k+=3){const D=Math.min(y[k],y[k+1],y[k+2]),O=y[k]===D?0:y[k+1]===D?1:2,I=D,W=y[k+(O+1)%3],q=y[k+(O+2)%3];if(o.getX(I)!==1/16||t.getY(I)<.56)continue;v.fromBufferAttribute(t,I),m.fromBufferAttribute(t,W).sub(v),d.fromBufferAttribute(t,q).sub(v);const X=_.crossVectors(m,d).length()*.5,re=Math.floor(X*8520+l());for(let ce=0;ce<re;ce++){let he=l(),ue=l();if(he+ue>1&&(he=1-he,ue=1-ue),u.copy(v).addScaledVector(m,he).addScaledVector(d,ue),Math.abs(u.z)<.49&&u.y>1.04||u.z<-1.32&&u.y<1.75||((u.z+1.302)/.046)**2+((u.y-1.877)/.039)**2<1)continue;const j=1-he-ue;p.set(0,0,0),g.set(0,0,0),R.clear();for(const Se of[I,W,q]){const te=Se===I?j:Se===W?he:ue;_.fromBufferAttribute(s,Se),p.addScaledVector(_,te),_.fromBufferAttribute(n,Se),g.addScaledVector(_,te);for(let le=0;le<4;le++){const ee=Se*4+le,He=r.array[ee],be=a.array[ee]*te;be>0&&R.set(He,(R.get(He)??0)+be)}}p.normalize();const J=Array.from(R).sort(A).slice(0,4),oe=J.reduce((Se,te)=>Se+te[1],0);for(const Se of J)Se[1]/=oe;g.multiplyScalar(.56+l()*.57);const Le=Math.max(1-ut(.69,1.24,u.y),ut(.16,.9,u.z),1-ut(-1.17,-.65,u.z));b.set(.23*(l()-.5)+.13*Math.sin(7*u.z),-.25-.82*Le+.075*Math.sin(8*u.y),1-.88*Le),b.addScaledVector(p,-p.dot(b)).normalize();const ge=ut(-1.34,-.97,u.z),Ae=(.009+l()*.013)*(.6+.4*ut(.56,1,u.y))*(.47+.53*ge),ze=(34e-5+4e-4*l())*(.64+.36*ge),z=h.position.length/3;u.addScaledVector(p,-51e-5),x(ze,0,J),x(-ze,0,J),u.addScaledVector(b,Ae).addScaledVector(p,Ae*(.16+.23*l())),x(0,0,J),f.push(z,z+1,z+2),C++}}const N=new ot;for(const[k,D]of Object.entries(h)){const O=k==="width"||k==="fly"?2:k.startsWith("skin")?4:3,I=k==="skinIndex"?Vl:Ye;N.setAttribute(k,new I(D,O))}return N.setIndex(f),N.userData={guides:S.size,strands:w,hairs:C,longIndices:M},N}function vx(i){const e=bx(i.geometry,i.skeleton.bones),t=new uo({vertexColors:!0,side:Ot}),n=i.material.userData.rainOnCoat,s=t.userData.breeze={value:new F};t.customProgramCacheKey=()=>"separate guard coat",t.onBeforeCompile=a=>{a.uniforms.squall=n,a.uniforms.breeze=s,a.vertexShader=`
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
      `)};const r=new jl(e,t);return r.name="Clove guard hairs",r.bind(i.skeleton,i.bindMatrix),r.boundingSphere=i.boundingSphere.clone(),r.receiveShadow=!0,i.add(r),r}const{smoothstep:Qe,lerp:Bf}=Wn;function xx(i,e,t,n,s){const r=i.getX(e),a=Math.abs(r),o=i.getY(e),l=i.getZ(e),c=Math.sign(r);if(t>2&&t<2.5){const E=((t-2)*64-1)/8,T=Math.sin(Math.PI*E),M=n*4781,y=.039*Qe(E,.14,.85)-.024*Qe(E,.65,1);i.setXYZ(e,r+y+.011*T*Math.sin(M),o+.013*T*Math.cos(M)-.012*Qe(a,.022,.058)+.01*Math.sin(6.28*E),l+.028*Qe(E,.1,.68)+.015*T*Math.sin(M+E*4));return}if(t!==0&&t!==4&&t!==7)return;const h=1-Qe(o,1.48,1.61),f=Qe(o,1.949,2.008),u=Qe(o,1.69,1.755)*(1-Qe(o,1.775,1.815));if(t===0&&n<.061&&(o<1.467||s.startsWith("grip"))){const E=Qe(-l,1.07,1.44);i.setXYZ(e,r-.016*c*E,o+.01*E,l+.031*E);return}const g=.01+.006*h-.006*u,b=.015*Qe(o,1.96,2.012),m=Qe(o,1.89,1.923)*(1-Qe(o,1.965,2.015))*Qe(-l,1.191,1.293),d=1-Qe(a,.035,.115),v=Qe(o,1.538,1.562)*(1-Qe(o,1.603,1.635))*(1-Qe(a,.091,.101))*Qe(-l,1.417,1.462),_=1-Qe(a,.049,.093);let x=Bf(-g,.018,f)-.021*Qe(o,2.007,2.024);x*=1-m*d,x+=.014*Qe(-l,1.148,1.182)*(1-Qe(-l,1.216,1.275))*Qe(o,1.88,1.911)*(1-Qe(o,1.968,2.01)),x-=.011*Qe(o,1.483,1.524)*(1-Qe(o,1.557,1.625)),x=Bf(x,-.022*Qe(a,.052,.106),v),x+=.005*v*Qe(a,.042,.058)*(1-Qe(a,.078,.094));const S=b+.01*h+.04*Qe(o,1.493,1.548)*(1-Qe(o,1.59,1.702)),w=m*(.013+.034*d+.65*(o-1.934)*d)+v*_*(-.034+.65*(o-1.578))+.043*Qe(o,1.971,2.024);i.setXYZ(e,r+c*x,o+S,l+w)}function _x(i){const e=i.geometry,t=new ot;for(const[d,v]of Object.entries(e.attributes))t.setAttribute(d,v);for(const d of["position","color","skinIndex","skinWeight"])t.setAttribute(d,e.attributes[d].clone());const n=i.skeleton.bones.map(d=>d.name),s=n.indexOf("neck"),r=n.indexOf("head"),a=n.indexOf("body"),{position:o,uv:l,skinIndex:c,skinWeight:h,color:f}=t.attributes,u=new Uint8Array(o.count).fill(1);for(let d=0;d<o.count;d++){const v=n[c.getX(d)];if(v.startsWith("ear")||v.startsWith("lid")){u[d]=0;continue}const _=l.getX(d)*16;if(_===1){let x=o.getZ(d);const S=o.getY(d);if(x<-1.16){u[d]=0;continue}const w=Qe(S,1.518,1.691)*(1-Qe(S,1.779,1.94))*Qe(-x,.766,.987)*(1-Qe(-x,.98,1.162));if(w>0){x-=.083*w,o.setZ(d,x);const T=Qe(-x+.12*(S-1.845),.954,1.16),M=Qe((S-1.292)*2.52+(-.64-x)*1.151,.003,1.07);c.setXYZW(d,a,s,r,0),h.setXYZW(d,(1-M)*(1-T),M*(1-T),T,0)}const E=Qe(-x,.87,1.113)*Qe(S,1.534,1.807);E>0&&(o.setX(d,o.getX(d)*(1+E*(.032-.142*Qe(-x,1.068,1.13)-.092*Qe(S,1.852,1.985)))),f.setXYZ(d,f.getX(d)+.105*E,f.getY(d)+.07*E,f.getZ(d)+.058*E))}else v==="head"&&(_===0&&f.getX(d)>.29?u[d]=0:xx(o,d,_,f.getX(d),n[c.getY(d)]))}const p=e.index.array,g=[];for(let d=0;d<p.length;d+=3)u[p[d]]&&u[p[d+1]]&&u[p[d+2]]&&g.push(p[d],p[d+1],p[d+2]);t.setIndex(g),t.deleteAttribute("normal"),t.computeVertexNormals();const b=t.attributes.normal,m=e.attributes.normal;for(let d=0;d<o.count;d++)(l.getX(d)!==1/16||o.getZ(d)>-.76||o.getY(d)<1.51||o.getZ(d)<-1.125)&&b.copyAt(d,m,d);return t}function yx(i,e){const t=i.clone();for(const n of[t.map,t.normalMap,t.roughnessMap])n&&(n.anisotropy=4);return t.onBeforeCompile=n=>{n.uniforms.coatRain=e,n.vertexShader=`varying vec3 skull;
`+n.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 skull=position;`),n.fragmentShader=`varying vec3 skull;
 uniform float coatRain;
`+n.fragmentShader.replace("#include <color_fragment>",`
        #include <color_fragment>
        // Meet the grey roan body at the jaw. The blaze, muzzle and iris
        // retain their own warmer colours from the baked map.
        float jaw=smoothstep(-1.335,-1.104,skull.z);
        diffuseColor.rgb*=mix(vec3(.955,.984,1.),vec3(.666,.785,.905),jaw);
        diffuseColor.rgb*=1.-.255*coatRain;
      `).replace("#include <roughnessmap_fragment>",`
        #include <roughnessmap_fragment>
        vec2 orbit=(skull.yz-vec2(1.86,-1.308))*vec2(31.,26.);
        float eye=(1.-smoothstep(.42,.64,roughnessFactor))*(1.-smoothstep(.72,1.15,length(orbit)));
        roughnessFactor=max(.15,roughnessFactor-.106-.198*coatRain);
      `).replace("#include <opaque_fragment>",`
        // Match the sky reflection and the grazing sheen on the neck.
        vec3 direction=normalize(vViewPosition);
        vec3 sky=reflect(-direction,normal)*mat3(viewMatrix);
        outgoingLight+=eye*vec3(.055,.071,.087)*smoothstep(.12,.52,sky.y)*(.97-.4*coatRain);
        float grazing=pow(1.-clamp(dot(normal,direction),0.,1.),3.);
        outgoingLight+=sqrt(diffuseColor.rgb)*vec3(.095,.116,.144)*grazing*
          (1.-eye)*(.95-.56*coatRain)*smoothstep(1.496,1.634,skull.y);
        #include <opaque_fragment>
      `)},t}function Mx(i,e){i.geometry=_x(i);const t=i.skeleton;t.boneInverses=t.boneInverses.slice();const n=e.skeleton.bones.map((a,o)=>{const l=t.getBoneByName(a.name);return a.name!=="neck"&&a.name!=="head"&&(l.position.copy(a.position),t.boneInverses[t.bones.indexOf(l)]=e.skeleton.boneInverses[o]),l}),s=new lr(n,e.skeleton.boneInverses),r=new jl(e.geometry,yx(e.material,i.material.userData.rainOnCoat));r.name="CloveHead",r.bind(s,e.bindMatrix),r.castShadow=r.receiveShadow=!0,r.boundingSphere=i.boundingSphere.clone(),i.add(r)}function Hf(i,e=!1){const t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},a={},o=i[0].morphTargetsRelative,l=new ot;let c=0;for(let h=0;h<i.length;++h){const f=i[h];let u=0;if(t!==(f.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const p in f.attributes){if(!n.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;r[p]===void 0&&(r[p]=[]),r[p].push(f.attributes[p]),u++}if(u!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==f.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const p in f.morphAttributes){if(!s.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;a[p]===void 0&&(a[p]=[]),a[p].push(f.morphAttributes[p])}if(e){let p;if(t)p=f.index.count;else if(f.attributes.position!==void 0)p=f.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,p,h),c+=p}}if(t){let h=0;const f=[];for(let u=0;u<i.length;++u){const p=i[u].index;for(let g=0;g<p.count;++g)f.push(p.getX(g)+h);h+=i[u].attributes.position.count}l.setIndex(f)}for(const h in r){const f=Vf(r[h]);if(!f)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,f)}for(const h in a){const f=a[h][0].length;if(f===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let u=0;u<f;++u){const p=[];for(let b=0;b<a[h].length;++b)p.push(a[h][b][u]);const g=Vf(p);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(g)}}return l}function Vf(i){let e,t,n,s=-1,r=0;for(let c=0;c<i.length;++c){const h=i[c];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=h.gpuType),s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}const a=new e(r),o=new Rt(a,t,n);let l=0;for(let c=0;c<i.length;++c){const h=i[c];if(h.isInterleavedBufferAttribute){const f=l/t;for(let u=0,p=h.count;u<p;u++)for(let g=0;g<t;g++){const b=h.getComponent(u,g);o.setComponent(u+f,g,b)}}else a.set(h.array,l);l+=h.count*t}return s!==void 0&&(o.gpuType=s),o}function Gf(i,e){if(e===yp)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),i;if(e===hl||e===Ru){let t=i.getIndex();if(t===null){const a=[],o=i.getAttribute("position");if(o!==void 0){for(let l=0;l<o.count;l++)a.push(l);i.setIndex(a),t=i.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),i}const n=t.count-2,s=[];if(e===hl)for(let a=1;a<=n;a++)s.push(t.getX(0)),s.push(t.getX(a)),s.push(t.getX(a+1));else for(let a=0;a<n;a++)a%2===0?(s.push(t.getX(a)),s.push(t.getX(a+1)),s.push(t.getX(a+2))):(s.push(t.getX(a+2)),s.push(t.getX(a+1)),s.push(t.getX(a)));s.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");const r=i.clone();return r.setIndex(s),r.clearGroups(),r}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),i}class ed extends ur{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new Ax(t)}),this.register(function(t){return new Rx(t)}),this.register(function(t){return new Fx(t)}),this.register(function(t){return new Ox(t)}),this.register(function(t){return new zx(t)}),this.register(function(t){return new Px(t)}),this.register(function(t){return new Lx(t)}),this.register(function(t){return new Dx(t)}),this.register(function(t){return new Ix(t)}),this.register(function(t){return new Tx(t)}),this.register(function(t){return new Ux(t)}),this.register(function(t){return new Cx(t)}),this.register(function(t){return new kx(t)}),this.register(function(t){return new Nx(t)}),this.register(function(t){return new wx(t)}),this.register(function(t){return new Bx(t)}),this.register(function(t){return new Hx(t)})}load(e,t,n,s){const r=this;let a;if(this.resourcePath!=="")a=this.resourcePath;else if(this.path!==""){const c=Fr.extractUrlBase(e);a=Fr.resolveURL(c,this.path)}else a=Fr.extractUrlBase(e);this.manager.itemStart(e);const o=function(c){s?s(c):console.error(c),r.manager.itemError(e),r.manager.itemEnd(e)},l=new Xu(this.manager);l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{r.parse(c,a,function(h){t(h),r.manager.itemEnd(e)},o)}catch(h){o(h)}},n,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,s){let r;const a={},o={},l=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===td){try{a[it.KHR_BINARY_GLTF]=new Vx(e)}catch(f){s&&s(f);return}r=JSON.parse(a[it.KHR_BINARY_GLTF].content)}else r=JSON.parse(l.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}const c=new t_(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){const f=this.pluginCallbacks[h](c);f.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[f.name]=f,a[f.name]=!0}if(r.extensionsUsed)for(let h=0;h<r.extensionsUsed.length;++h){const f=r.extensionsUsed[h],u=r.extensionsRequired||[];switch(f){case it.KHR_MATERIALS_UNLIT:a[f]=new Ex;break;case it.KHR_DRACO_MESH_COMPRESSION:a[f]=new Gx(r,this.dracoLoader);break;case it.KHR_TEXTURE_TRANSFORM:a[f]=new Wx;break;case it.KHR_MESH_QUANTIZATION:a[f]=new Xx;break;default:u.indexOf(f)>=0&&o[f]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+f+'".')}}c.setExtensions(a),c.setPlugins(o),c.parse(n,s)}parseAsync(e,t){const n=this;return new Promise(function(s,r){n.parse(e,t,s,r)})}}function Sx(){let i={};return{get:function(e){return i[e]},add:function(e,t){i[e]=t},remove:function(e){delete i[e]},removeAll:function(){i={}}}}const it={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"};class wx{constructor(e){this.parser=e,this.name=it.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){const e=this.parser,t=this.parser.json.nodes||[];for(let n=0,s=t.length;n<s;n++){const r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){const t=this.parser,n="light:"+e;let s=t.cache.get(n);if(s)return s;const r=t.json,l=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e];let c;const h=new Ce(16777215);l.color!==void 0&&h.setRGB(l.color[0],l.color[1],l.color[2],rn);const f=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new qu(h),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new f0(h),c.distance=f;break;case"spot":c=new l0(h),c.distance=f,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),ti(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),s=Promise.resolve(c),t.cache.add(n,s),s}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){const t=this,n=this.parser,r=n.json.nodes[e],o=(r.extensions&&r.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(l){return n._getNodeRef(t.cache,o,l)})}}class Ex{constructor(){this.name=it.KHR_MATERIALS_UNLIT}getMaterialType(){return Ei}extendParams(e,t,n){const s=[];e.color=new Ce(1,1,1),e.opacity=1;const r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){const a=r.baseColorFactor;e.color.setRGB(a[0],a[1],a[2],rn),e.opacity=a[3]}r.baseColorTexture!==void 0&&s.push(n.assignTexture(e,"map",r.baseColorTexture,Pt))}return Promise.all(s)}}class Tx{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){const s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=s.extensions[this.name].emissiveStrength;return r!==void 0&&(t.emissiveIntensity=r),Promise.resolve()}}class Ax{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:fi}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],a=s.extensions[this.name];if(a.clearcoatFactor!==void 0&&(t.clearcoat=a.clearcoatFactor),a.clearcoatTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatMap",a.clearcoatTexture)),a.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=a.clearcoatRoughnessFactor),a.clearcoatRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"clearcoatRoughnessMap",a.clearcoatRoughnessTexture)),a.clearcoatNormalTexture!==void 0&&(r.push(n.assignTexture(t,"clearcoatNormalMap",a.clearcoatNormalTexture)),a.clearcoatNormalTexture.scale!==void 0)){const o=a.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new Re(o,o)}return Promise.all(r)}}class Rx{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_DISPERSION}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:fi}extendMaterialParams(e,t){const s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=s.extensions[this.name];return t.dispersion=r.dispersion!==void 0?r.dispersion:0,Promise.resolve()}}class Cx{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:fi}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],a=s.extensions[this.name];return a.iridescenceFactor!==void 0&&(t.iridescence=a.iridescenceFactor),a.iridescenceTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceMap",a.iridescenceTexture)),a.iridescenceIor!==void 0&&(t.iridescenceIOR=a.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),a.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=a.iridescenceThicknessMinimum),a.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=a.iridescenceThicknessMaximum),a.iridescenceThicknessTexture!==void 0&&r.push(n.assignTexture(t,"iridescenceThicknessMap",a.iridescenceThicknessTexture)),Promise.all(r)}}class Px{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_SHEEN}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:fi}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[];t.sheenColor=new Ce(0,0,0),t.sheenRoughness=0,t.sheen=1;const a=s.extensions[this.name];if(a.sheenColorFactor!==void 0){const o=a.sheenColorFactor;t.sheenColor.setRGB(o[0],o[1],o[2],rn)}return a.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=a.sheenRoughnessFactor),a.sheenColorTexture!==void 0&&r.push(n.assignTexture(t,"sheenColorMap",a.sheenColorTexture,Pt)),a.sheenRoughnessTexture!==void 0&&r.push(n.assignTexture(t,"sheenRoughnessMap",a.sheenRoughnessTexture)),Promise.all(r)}}class Lx{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:fi}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],a=s.extensions[this.name];return a.transmissionFactor!==void 0&&(t.transmission=a.transmissionFactor),a.transmissionTexture!==void 0&&r.push(n.assignTexture(t,"transmissionMap",a.transmissionTexture)),Promise.all(r)}}class Dx{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_VOLUME}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:fi}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],a=s.extensions[this.name];t.thickness=a.thicknessFactor!==void 0?a.thicknessFactor:0,a.thicknessTexture!==void 0&&r.push(n.assignTexture(t,"thicknessMap",a.thicknessTexture)),t.attenuationDistance=a.attenuationDistance||1/0;const o=a.attenuationColor||[1,1,1];return t.attenuationColor=new Ce().setRGB(o[0],o[1],o[2],rn),Promise.all(r)}}class Ix{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_IOR}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:fi}extendMaterialParams(e,t){const s=this.parser.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=s.extensions[this.name];return t.ior=r.ior!==void 0?r.ior:1.5,Promise.resolve()}}class Ux{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_SPECULAR}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:fi}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],a=s.extensions[this.name];t.specularIntensity=a.specularFactor!==void 0?a.specularFactor:1,a.specularTexture!==void 0&&r.push(n.assignTexture(t,"specularIntensityMap",a.specularTexture));const o=a.specularColorFactor||[1,1,1];return t.specularColor=new Ce().setRGB(o[0],o[1],o[2],rn),a.specularColorTexture!==void 0&&r.push(n.assignTexture(t,"specularColorMap",a.specularColorTexture,Pt)),Promise.all(r)}}class Nx{constructor(e){this.parser=e,this.name=it.EXT_MATERIALS_BUMP}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:fi}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],a=s.extensions[this.name];return t.bumpScale=a.bumpFactor!==void 0?a.bumpFactor:1,a.bumpTexture!==void 0&&r.push(n.assignTexture(t,"bumpMap",a.bumpTexture)),Promise.all(r)}}class kx{constructor(e){this.parser=e,this.name=it.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:fi}extendMaterialParams(e,t){const n=this.parser,s=n.json.materials[e];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const r=[],a=s.extensions[this.name];return a.anisotropyStrength!==void 0&&(t.anisotropy=a.anisotropyStrength),a.anisotropyRotation!==void 0&&(t.anisotropyRotation=a.anisotropyRotation),a.anisotropyTexture!==void 0&&r.push(n.assignTexture(t,"anisotropyMap",a.anisotropyTexture)),Promise.all(r)}}class Fx{constructor(e){this.parser=e,this.name=it.KHR_TEXTURE_BASISU}loadTexture(e){const t=this.parser,n=t.json,s=n.textures[e];if(!s.extensions||!s.extensions[this.name])return null;const r=s.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,a)}}class Ox{constructor(e){this.parser=e,this.name=it.EXT_TEXTURE_WEBP}loadTexture(e){const t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;const a=r.extensions[t],o=s.images[a.source];let l=n.textureLoader;if(o.uri){const c=n.options.manager.getHandler(o.uri);c!==null&&(l=c)}return n.loadTextureImage(e,a.source,l)}}class zx{constructor(e){this.parser=e,this.name=it.EXT_TEXTURE_AVIF}loadTexture(e){const t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;const a=r.extensions[t],o=s.images[a.source];let l=n.textureLoader;if(o.uri){const c=n.options.manager.getHandler(o.uri);c!==null&&(l=c)}return n.loadTextureImage(e,a.source,l)}}class Bx{constructor(e){this.name=it.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){const t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){const s=n.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),a=this.parser.options.meshoptDecoder;if(!a||!a.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(o){const l=s.byteOffset||0,c=s.byteLength||0,h=s.count,f=s.byteStride,u=new Uint8Array(o,l,c);return a.decodeGltfBufferAsync?a.decodeGltfBufferAsync(h,f,u,s.mode,s.filter).then(function(p){return p.buffer}):a.ready.then(function(){const p=new ArrayBuffer(h*f);return a.decodeGltfBuffer(new Uint8Array(p),h,f,u,s.mode,s.filter),p})})}else return null}}class Hx{constructor(e){this.name=it.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){const t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;const s=t.meshes[n.mesh];for(const c of s.primitives)if(c.mode!==Dn.TRIANGLES&&c.mode!==Dn.TRIANGLE_STRIP&&c.mode!==Dn.TRIANGLE_FAN&&c.mode!==void 0)return null;const a=n.extensions[this.name].attributes,o=[],l={};for(const c in a)o.push(this.parser.getDependency("accessor",a[c]).then(h=>(l[c]=h,l[c])));return o.length<1?null:(o.push(this.parser.createNodeMesh(e)),Promise.all(o).then(c=>{const h=c.pop(),f=h.isGroup?h.children:[h],u=c[0].count,p=[];for(const g of f){const b=new We,m=new F,d=new Yt,v=new F(1,1,1),_=new Zr(g.geometry,g.material,u);for(let x=0;x<u;x++)l.TRANSLATION&&m.fromBufferAttribute(l.TRANSLATION,x),l.ROTATION&&d.fromBufferAttribute(l.ROTATION,x),l.SCALE&&v.fromBufferAttribute(l.SCALE,x),_.setMatrixAt(x,b.compose(m,d,v));for(const x in l)if(x==="_COLOR_0"){const S=l[x];_.instanceColor=new Kr(S.array,S.itemSize,S.normalized)}else x!=="TRANSLATION"&&x!=="ROTATION"&&x!=="SCALE"&&g.geometry.setAttribute(x,l[x]);St.prototype.copy.call(_,g),this.parser.assignFinalMaterial(_),p.push(_)}return h.isGroup?(h.clear(),h.add(...p),h):p[0]}))}}const td="glTF",Sr=12,Wf={JSON:1313821514,BIN:5130562};class Vx{constructor(e){this.name=it.KHR_BINARY_GLTF,this.content=null,this.body=null;const t=new DataView(e,0,Sr),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==td)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");const s=this.header.length-Sr,r=new DataView(e,Sr);let a=0;for(;a<s;){const o=r.getUint32(a,!0);a+=4;const l=r.getUint32(a,!0);if(a+=4,l===Wf.JSON){const c=new Uint8Array(e,Sr+a,o);this.content=n.decode(c)}else if(l===Wf.BIN){const c=Sr+a;this.body=e.slice(c,c+o)}a+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}}class Gx{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=it.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){const n=this.json,s=this.dracoLoader,r=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},l={},c={};for(const h in a){const f=ml[h]||h.toLowerCase();o[f]=a[h]}for(const h in e.attributes){const f=ml[h]||h.toLowerCase();if(a[h]!==void 0){const u=n.accessors[e.attributes[h]],p=Ys[u.componentType];c[f]=p.name,l[f]=u.normalized===!0}}return t.getDependency("bufferView",r).then(function(h){return new Promise(function(f,u){s.decodeDracoFile(h,function(p){for(const g in p.attributes){const b=p.attributes[g],m=l[g];m!==void 0&&(b.normalized=m)}f(p)},o,c,rn,u)})})}}class Wx{constructor(){this.name=it.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){return(t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),e.needsUpdate=!0),e}}class Xx{constructor(){this.name=it.KHR_MESH_QUANTIZATION}}class nd extends Qr{constructor(e,t,n,s){super(e,t,n,s)}copySampleValue_(e){const t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s*3+s;for(let a=0;a!==s;a++)t[a]=n[r+a];return t}interpolate_(e,t,n,s){const r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=o*2,c=o*3,h=s-t,f=(n-t)/h,u=f*f,p=u*f,g=e*c,b=g-c,m=-2*p+3*u,d=p-u,v=1-m,_=d-u+f;for(let x=0;x!==o;x++){const S=a[b+x+o],w=a[b+x+l]*h,E=a[g+x+o],T=a[g+x]*h;r[x]=v*S+_*w+m*E+d*T}return r}}const jx=new Yt;class qx extends nd{interpolate_(e,t,n,s){const r=super.interpolate_(e,t,n,s);return jx.fromArray(r).normalize().toArray(r),r}}const Dn={POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6},Ys={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Xf={9728:Jt,9729:zt,9984:_u,9985:Na,9986:Ar,9987:fn},jf={33071:Xi,33648:qa,10497:Un},oc={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},ml={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Bi={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},Yx={CUBICSPLINE:void 0,LINEAR:jr,STEP:Xr},cc={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function Kx(i){return i.DefaultMaterial===void 0&&(i.DefaultMaterial=new $t({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:li})),i.DefaultMaterial}function cs(i,e,t){for(const n in t.extensions)i[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function ti(i,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(i.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function $x(i,e,t){let n=!1,s=!1,r=!1;for(let c=0,h=e.length;c<h;c++){const f=e[c];if(f.POSITION!==void 0&&(n=!0),f.NORMAL!==void 0&&(s=!0),f.COLOR_0!==void 0&&(r=!0),n&&s&&r)break}if(!n&&!s&&!r)return Promise.resolve(i);const a=[],o=[],l=[];for(let c=0,h=e.length;c<h;c++){const f=e[c];if(n){const u=f.POSITION!==void 0?t.getDependency("accessor",f.POSITION):i.attributes.position;a.push(u)}if(s){const u=f.NORMAL!==void 0?t.getDependency("accessor",f.NORMAL):i.attributes.normal;o.push(u)}if(r){const u=f.COLOR_0!==void 0?t.getDependency("accessor",f.COLOR_0):i.attributes.color;l.push(u)}}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l)]).then(function(c){const h=c[0],f=c[1],u=c[2];return n&&(i.morphAttributes.position=h),s&&(i.morphAttributes.normal=f),r&&(i.morphAttributes.color=u),i.morphTargetsRelative=!0,i})}function Jx(i,e){if(i.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)i.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){const t=e.extras.targetNames;if(i.morphTargetInfluences.length===t.length){i.morphTargetDictionary={};for(let n=0,s=t.length;n<s;n++)i.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function Zx(i){let e;const t=i.extensions&&i.extensions[it.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+lc(t.attributes):e=i.indices+":"+lc(i.attributes)+":"+i.mode,i.targets!==void 0)for(let n=0,s=i.targets.length;n<s;n++)e+=":"+lc(i.targets[n]);return e}function lc(i){let e="";const t=Object.keys(i).sort();for(let n=0,s=t.length;n<s;n++)e+=t[n]+":"+i[t[n]]+";";return e}function gl(i){switch(i){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function Qx(i){return i.search(/\.jpe?g($|\?)/i)>0||i.search(/^data\:image\/jpeg/)===0?"image/jpeg":i.search(/\.webp($|\?)/i)>0||i.search(/^data\:image\/webp/)===0?"image/webp":i.search(/\.ktx2($|\?)/i)>0||i.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}const e_=new We;class t_{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new Sx,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,s=-1,r=!1,a=-1;if(typeof navigator<"u"){const o=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(o)===!0;const l=o.match(/Version\/(\d+)/);s=n&&l?parseInt(l[1],10):-1,r=o.indexOf("Firefox")>-1,a=r?o.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&s<17||r&&a<98?this.textureLoader=new ju(this.options.manager):this.textureLoader=new d0(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Xu(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){const n=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(a){return a._markDefs&&a._markDefs()}),Promise.all(this._invokeAll(function(a){return a.beforeRoot&&a.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(a){const o={scene:a[0][s.scene||0],scenes:a[0],animations:a[1],cameras:a[2],asset:s.asset,parser:n,userData:{}};return cs(r,o,s),ti(o,s),Promise.all(n._invokeAll(function(l){return l.afterRoot&&l.afterRoot(o)})).then(function(){for(const l of o.scenes)l.updateMatrixWorld();e(o)})}).catch(t)}_markDefs(){const e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let s=0,r=t.length;s<r;s++){const a=t[s].joints;for(let o=0,l=a.length;o<l;o++)e[a[o]].isBone=!0}for(let s=0,r=e.length;s<r;s++){const a=e[s];a.mesh!==void 0&&(this._addNodeRef(this.meshCache,a.mesh),a.skin!==void 0&&(n[a.mesh].isSkinnedMesh=!0)),a.camera!==void 0&&this._addNodeRef(this.cameraCache,a.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;const s=n.clone(),r=(a,o)=>{const l=this.associations.get(a);l!=null&&this.associations.set(o,l);for(const[c,h]of a.children.entries())r(h,o.children[c])};return r(n,s),s.name+="_instance_"+e.uses[t]++,s}_invokeOne(e){const t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){const s=e(t[n]);if(s)return s}return null}_invokeAll(e){const t=Object.values(this.plugins);t.unshift(this);const n=[];for(let s=0;s<t.length;s++){const r=e(t[s]);r&&n.push(r)}return n}getDependency(e,t){const n=e+":"+t;let s=this.cache.get(n);if(!s){switch(e){case"scene":s=this.loadScene(t);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":s=this.loadAccessor(t);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":s=this.loadBuffer(t);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":s=this.loadSkin(t);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":s=this.loadCamera(t);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!s)throw new Error("Unknown type: "+e);break}this.cache.add(n,s)}return s}getDependencies(e){let t=this.cache.get(e);if(!t){const n=this,s=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(s.map(function(r,a){return n.getDependency(e,a)})),this.cache.add(e,t)}return t}loadBuffer(e){const t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[it.KHR_BINARY_GLTF].body);const s=this.options;return new Promise(function(r,a){n.load(Fr.resolveURL(t.uri,s.path),r,void 0,function(){a(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){const t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){const s=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+s)})}loadAccessor(e){const t=this,n=this.json,s=this.json.accessors[e];if(s.bufferView===void 0&&s.sparse===void 0){const a=oc[s.type],o=Ys[s.componentType],l=s.normalized===!0,c=new o(s.count*a);return Promise.resolve(new Rt(c,a,l))}const r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(a){const o=a[0],l=oc[s.type],c=Ys[s.componentType],h=c.BYTES_PER_ELEMENT,f=h*l,u=s.byteOffset||0,p=s.bufferView!==void 0?n.bufferViews[s.bufferView].byteStride:void 0,g=s.normalized===!0;let b,m;if(p&&p!==f){const d=Math.floor(u/p),v="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+d+":"+s.count;let _=t.cache.get(v);_||(b=new c(o,d*p,s.count*p/h),_=new Sm(b,p/h),t.cache.add(v,_)),m=new Xl(_,l,u%p/h,g)}else o===null?b=new c(s.count*l):b=new c(o,u,s.count*l),m=new Rt(b,l,g);if(s.sparse!==void 0){const d=oc.SCALAR,v=Ys[s.sparse.indices.componentType],_=s.sparse.indices.byteOffset||0,x=s.sparse.values.byteOffset||0,S=new v(a[1],_,s.sparse.count*d),w=new c(a[2],x,s.sparse.count*l);o!==null&&(m=new Rt(m.array.slice(),m.itemSize,m.normalized)),m.normalized=!1;for(let E=0,T=S.length;E<T;E++){const M=S[E];if(m.setX(M,w[E*l]),l>=2&&m.setY(M,w[E*l+1]),l>=3&&m.setZ(M,w[E*l+2]),l>=4&&m.setW(M,w[E*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}m.normalized=g}return m})}loadTexture(e){const t=this.json,n=this.options,r=t.textures[e].source,a=t.images[r];let o=this.textureLoader;if(a.uri){const l=n.manager.getHandler(a.uri);l!==null&&(o=l)}return this.loadTextureImage(e,r,o)}loadTextureImage(e,t,n){const s=this,r=this.json,a=r.textures[e],o=r.images[t],l=(o.uri||o.bufferView)+":"+a.sampler;if(this.textureCache[l])return this.textureCache[l];const c=this.loadImageSource(t,n).then(function(h){h.flipY=!1,h.name=a.name||o.name||"",h.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(h.name=o.uri);const u=(r.samplers||{})[a.sampler]||{};return h.magFilter=Xf[u.magFilter]||zt,h.minFilter=Xf[u.minFilter]||fn,h.wrapS=jf[u.wrapS]||Un,h.wrapT=jf[u.wrapT]||Un,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==Jt&&h.minFilter!==zt,s.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){const n=this,s=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(f=>f.clone());const a=s.images[e],o=self.URL||self.webkitURL;let l=a.uri||"",c=!1;if(a.bufferView!==void 0)l=n.getDependency("bufferView",a.bufferView).then(function(f){c=!0;const u=new Blob([f],{type:a.mimeType});return l=o.createObjectURL(u),l});else if(a.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");const h=Promise.resolve(l).then(function(f){return new Promise(function(u,p){let g=u;t.isImageBitmapLoader===!0&&(g=function(b){const m=new Wt(b);m.needsUpdate=!0,u(m)}),t.load(Fr.resolveURL(f,r.path),g,void 0,p)})}).then(function(f){return c===!0&&o.revokeObjectURL(l),ti(f,a),f.userData.mimeType=a.mimeType||Qx(a.uri),f}).catch(function(f){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),f});return this.sourceCache[e]=h,h}assignTexture(e,t,n,s){const r=this;return this.getDependency("texture",n.index).then(function(a){if(!a)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(a=a.clone(),a.channel=n.texCoord),r.extensions[it.KHR_TEXTURE_TRANSFORM]){const o=n.extensions!==void 0?n.extensions[it.KHR_TEXTURE_TRANSFORM]:void 0;if(o){const l=r.associations.get(a);a=r.extensions[it.KHR_TEXTURE_TRANSFORM].extendTexture(a,o),r.associations.set(a,l)}}return s!==void 0&&(a.colorSpace=s),e[t]=a,a})}assignFinalMaterial(e){const t=e.geometry;let n=e.material;const s=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){const o="PointsMaterial:"+n.uuid;let l=this.cache.get(o);l||(l=new Ou,qn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,l.sizeAttenuation=!1,this.cache.add(o,l)),n=l}else if(e.isLine){const o="LineBasicMaterial:"+n.uuid;let l=this.cache.get(o);l||(l=new Kl,qn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,this.cache.add(o,l)),n=l}if(s||r||a){let o="ClonedMaterial:"+n.uuid+":";s&&(o+="derivative-tangents:"),r&&(o+="vertex-colors:"),a&&(o+="flat-shading:");let l=this.cache.get(o);l||(l=n.clone(),r&&(l.vertexColors=!0),a&&(l.flatShading=!0),s&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(o,l),this.associations.set(l,this.associations.get(n))),n=l}e.material=n}getMaterialType(){return $t}loadMaterial(e){const t=this,n=this.json,s=this.extensions,r=n.materials[e];let a;const o={},l=r.extensions||{},c=[];if(l[it.KHR_MATERIALS_UNLIT]){const f=s[it.KHR_MATERIALS_UNLIT];a=f.getMaterialType(),c.push(f.extendParams(o,r,t))}else{const f=r.pbrMetallicRoughness||{};if(o.color=new Ce(1,1,1),o.opacity=1,Array.isArray(f.baseColorFactor)){const u=f.baseColorFactor;o.color.setRGB(u[0],u[1],u[2],rn),o.opacity=u[3]}f.baseColorTexture!==void 0&&c.push(t.assignTexture(o,"map",f.baseColorTexture,Pt)),o.metalness=f.metallicFactor!==void 0?f.metallicFactor:1,o.roughness=f.roughnessFactor!==void 0?f.roughnessFactor:1,f.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(o,"metalnessMap",f.metallicRoughnessTexture)),c.push(t.assignTexture(o,"roughnessMap",f.metallicRoughnessTexture))),a=this._invokeOne(function(u){return u.getMaterialType&&u.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(u){return u.extendMaterialParams&&u.extendMaterialParams(e,o)})))}r.doubleSided===!0&&(o.side=Ot);const h=r.alphaMode||cc.OPAQUE;if(h===cc.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,h===cc.MASK&&(o.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&a!==Ei&&(c.push(t.assignTexture(o,"normalMap",r.normalTexture)),o.normalScale=new Re(1,1),r.normalTexture.scale!==void 0)){const f=r.normalTexture.scale;o.normalScale.set(f,f)}if(r.occlusionTexture!==void 0&&a!==Ei&&(c.push(t.assignTexture(o,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&a!==Ei){const f=r.emissiveFactor;o.emissive=new Ce().setRGB(f[0],f[1],f[2],rn)}return r.emissiveTexture!==void 0&&a!==Ei&&c.push(t.assignTexture(o,"emissiveMap",r.emissiveTexture,Pt)),Promise.all(c).then(function(){const f=new a(o);return r.name&&(f.name=r.name),ti(f,r),t.associations.set(f,{materials:e}),r.extensions&&cs(s,f,r),f})}createUniqueName(e){const t=vt.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){const t=this,n=this.extensions,s=this.primitiveCache;function r(o){return n[it.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,t).then(function(l){return qf(l,o,t)})}const a=[];for(let o=0,l=e.length;o<l;o++){const c=e[o],h=Zx(c),f=s[h];if(f)a.push(f.promise);else{let u;c.extensions&&c.extensions[it.KHR_DRACO_MESH_COMPRESSION]?u=r(c):u=qf(new ot,c,t),s[h]={primitive:c,promise:u},a.push(u)}}return Promise.all(a)}loadMesh(e){const t=this,n=this.json,s=this.extensions,r=n.meshes[e],a=r.primitives,o=[];for(let l=0,c=a.length;l<c;l++){const h=a[l].material===void 0?Kx(this.cache):this.getDependency("material",a[l].material);o.push(h)}return o.push(t.loadGeometries(a)),Promise.all(o).then(function(l){const c=l.slice(0,l.length-1),h=l[l.length-1],f=[];for(let p=0,g=h.length;p<g;p++){const b=h[p],m=a[p];let d;const v=c[p];if(m.mode===Dn.TRIANGLES||m.mode===Dn.TRIANGLE_STRIP||m.mode===Dn.TRIANGLE_FAN||m.mode===void 0)d=r.isSkinnedMesh===!0?new jl(b,v):new ft(b,v),d.isSkinnedMesh===!0&&d.normalizeSkinWeights(),m.mode===Dn.TRIANGLE_STRIP?d.geometry=Gf(d.geometry,Ru):m.mode===Dn.TRIANGLE_FAN&&(d.geometry=Gf(d.geometry,hl));else if(m.mode===Dn.LINES)d=new Jl(b,v);else if(m.mode===Dn.LINE_STRIP)d=new $l(b,v);else if(m.mode===Dn.LINE_LOOP)d=new Pm(b,v);else if(m.mode===Dn.POINTS)d=new Zl(b,v);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+m.mode);Object.keys(d.geometry.morphAttributes).length>0&&Jx(d,r),d.name=t.createUniqueName(r.name||"mesh_"+e),ti(d,r),m.extensions&&cs(s,d,m),t.assignFinalMaterial(d),f.push(d)}for(let p=0,g=f.length;p<g;p++)t.associations.set(f[p],{meshes:e,primitives:p});if(f.length===1)return r.extensions&&cs(s,f[0],r),f[0];const u=new Xn;r.extensions&&cs(s,u,r),t.associations.set(u,{meshes:e});for(let p=0,g=f.length;p<g;p++)u.add(f[p]);return u})}loadCamera(e){let t;const n=this.json.cameras[e],s=n[n.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new tn(Wn.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):n.type==="orthographic"&&(t=new mo(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),ti(t,n),Promise.resolve(t)}loadSkin(e){const t=this.json.skins[e],n=[];for(let s=0,r=t.joints.length;s<r;s++)n.push(this._loadNodeShallow(t.joints[s]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(s){const r=s.pop(),a=s,o=[],l=[];for(let c=0,h=a.length;c<h;c++){const f=a[c];if(f){o.push(f);const u=new We;r!==null&&u.fromArray(r.array,c*16),l.push(u)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new lr(o,l)})}loadAnimation(e){const t=this.json,n=this,s=t.animations[e],r=s.name?s.name:"animation_"+e,a=[],o=[],l=[],c=[],h=[];for(let f=0,u=s.channels.length;f<u;f++){const p=s.channels[f],g=s.samplers[p.sampler],b=p.target,m=b.node,d=s.parameters!==void 0?s.parameters[g.input]:g.input,v=s.parameters!==void 0?s.parameters[g.output]:g.output;b.node!==void 0&&(a.push(this.getDependency("node",m)),o.push(this.getDependency("accessor",d)),l.push(this.getDependency("accessor",v)),c.push(g),h.push(b))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l),Promise.all(c),Promise.all(h)]).then(function(f){const u=f[0],p=f[1],g=f[2],b=f[3],m=f[4],d=[];for(let _=0,x=u.length;_<x;_++){const S=u[_],w=p[_],E=g[_],T=b[_],M=m[_];if(S===void 0)continue;S.updateMatrix&&S.updateMatrix();const y=n._createAnimationTracks(S,w,E,T,M);if(y)for(let A=0;A<y.length;A++)d.push(y[A])}const v=new e0(r,void 0,d);return ti(v,s),v})}createNodeMesh(e){const t=this.json,n=this,s=t.nodes[e];return s.mesh===void 0?null:n.getDependency("mesh",s.mesh).then(function(r){const a=n._getNodeRef(n.meshCache,s.mesh,r);return s.weights!==void 0&&a.traverse(function(o){if(o.isMesh)for(let l=0,c=s.weights.length;l<c;l++)o.morphTargetInfluences[l]=s.weights[l]}),a})}loadNode(e){const t=this.json,n=this,s=t.nodes[e],r=n._loadNodeShallow(e),a=[],o=s.children||[];for(let c=0,h=o.length;c<h;c++)a.push(n.getDependency("node",o[c]));const l=s.skin===void 0?Promise.resolve(null):n.getDependency("skin",s.skin);return Promise.all([r,Promise.all(a),l]).then(function(c){const h=c[0],f=c[1],u=c[2];u!==null&&h.traverse(function(p){p.isSkinnedMesh&&p.bind(u,e_)});for(let p=0,g=f.length;p<g;p++)h.add(f[p]);return h})}_loadNodeShallow(e){const t=this.json,n=this.extensions,s=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];const r=t.nodes[e],a=r.name?s.createUniqueName(r.name):"",o=[],l=s._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&o.push(l),r.camera!==void 0&&o.push(s.getDependency("camera",r.camera).then(function(c){return s._getNodeRef(s.cameraCache,r.camera,c)})),s._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){o.push(c)}),this.nodeCache[e]=Promise.all(o).then(function(c){let h;if(r.isBone===!0?h=new ql:c.length>1?h=new Xn:c.length===1?h=c[0]:h=new St,h!==c[0])for(let f=0,u=c.length;f<u;f++)h.add(c[f]);if(r.name&&(h.userData.name=r.name,h.name=a),ti(h,r),r.extensions&&cs(n,h,r),r.matrix!==void 0){const f=new We;f.fromArray(r.matrix),h.applyMatrix4(f)}else r.translation!==void 0&&h.position.fromArray(r.translation),r.rotation!==void 0&&h.quaternion.fromArray(r.rotation),r.scale!==void 0&&h.scale.fromArray(r.scale);if(!s.associations.has(h))s.associations.set(h,{});else if(r.mesh!==void 0&&s.meshCache.refs[r.mesh]>1){const f=s.associations.get(h);s.associations.set(h,{...f})}return s.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){const t=this.extensions,n=this.json.scenes[e],s=this,r=new Xn;n.name&&(r.name=s.createUniqueName(n.name)),ti(r,n),n.extensions&&cs(t,r,n);const a=n.nodes||[],o=[];for(let l=0,c=a.length;l<c;l++)o.push(s.getDependency("node",a[l]));return Promise.all(o).then(function(l){for(let h=0,f=l.length;h<f;h++)r.add(l[h]);const c=h=>{const f=new Map;for(const[u,p]of s.associations)(u instanceof qn||u instanceof Wt)&&f.set(u,p);return h.traverse(u=>{const p=s.associations.get(u);p!=null&&f.set(u,p)}),f};return s.associations=c(r),r})}_createAnimationTracks(e,t,n,s,r){const a=[],o=e.name?e.name:e.uuid,l=[];Bi[r.path]===Bi.weights?e.traverse(function(u){u.morphTargetInfluences&&l.push(u.name?u.name:u.uuid)}):l.push(o);let c;switch(Bi[r.path]){case Bi.weights:c=sr;break;case Bi.rotation:c=rr;break;case Bi.translation:case Bi.scale:c=ar;break;default:n.itemSize===1?c=sr:c=ar;break}const h=s.interpolation!==void 0?Yx[s.interpolation]:jr,f=this._getArrayFromAccessor(n);for(let u=0,p=l.length;u<p;u++){const g=new c(l[u]+"."+Bi[r.path],t.array,f,h);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(g),a.push(g)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){const n=gl(t.constructor),s=new Float32Array(t.length);for(let r=0,a=t.length;r<a;r++)s[r]=t[r]*n;t=s}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){const s=this instanceof rr?qx:nd;return new s(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}}function n_(i,e,t){const n=e.attributes,s=new Li;if(n.POSITION!==void 0){const o=t.json.accessors[n.POSITION],l=o.min,c=o.max;if(l!==void 0&&c!==void 0){if(s.set(new F(l[0],l[1],l[2]),new F(c[0],c[1],c[2])),o.normalized){const h=gl(Ys[o.componentType]);s.min.multiplyScalar(h),s.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;const r=e.targets;if(r!==void 0){const o=new F,l=new F;for(let c=0,h=r.length;c<h;c++){const f=r[c];if(f.POSITION!==void 0){const u=t.json.accessors[f.POSITION],p=u.min,g=u.max;if(p!==void 0&&g!==void 0){if(l.setX(Math.max(Math.abs(p[0]),Math.abs(g[0]))),l.setY(Math.max(Math.abs(p[1]),Math.abs(g[1]))),l.setZ(Math.max(Math.abs(p[2]),Math.abs(g[2]))),u.normalized){const b=gl(Ys[u.componentType]);l.multiplyScalar(b)}o.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(o)}i.boundingBox=s;const a=new xn;s.getCenter(a.center),a.radius=s.min.distanceTo(s.max)/2,i.boundingSphere=a}function qf(i,e,t){const n=e.attributes,s=[];function r(a,o){return t.getDependency("accessor",a).then(function(l){i.setAttribute(o,l)})}for(const a in n){const o=ml[a]||a.toLowerCase();o in i.attributes||s.push(r(n[a],o))}if(e.indices!==void 0&&!i.index){const a=t.getDependency("accessor",e.indices).then(function(o){i.setIndex(o)});s.push(a)}return ct.workingColorSpace!==rn&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${ct.workingColorSpace}" not supported.`),ti(i,e),n_(i,e,t),Promise.all(s).then(function(){return e.targets!==void 0?$x(i,e.targets,t):i})}var id=(function(){var i="b9H79Tebbbe8Fv9Gbb9Gvuuuuueu9Giuuub9Geueu9Giuuueuikqbeeedddillviebeoweuec:q:Odkr;leDo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbeY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVbdE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbiL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtblK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949Wbol79IV9Rbrq;w8Wqdbk;esezu8Jjjjjbcj;eb9Rgv8Kjjjjbc9:hodnadcefal0mbcuhoaiRbbc:Ge9hmbavaialfgrad9Radz1jjjbhwcj;abad9Uc;WFbGgocjdaocjd6EhDaicefhocbhqdnindndndnaeaq9nmbaDaeaq9RaqaDfae6Egkcsfglcl4cifcd4hxalc9WGgmTmecbhPawcjdfhsaohzinaraz9Rax6mvarazaxfgo9RcK6mvczhlcbhHinalgic9WfgOawcj;cbffhldndndndndnazaOco4fRbbaHcoG4ciGPlbedibkal9cb83ibalcwf9cb83ibxikalaoRblaoRbbgOco4gAaAciSgAE86bbawcj;cbfaifglcGfaoclfaAfgARbbaOcl4ciGgCaCciSgCE86bbalcVfaAaCfgARbbaOcd4ciGgCaCciSgCE86bbalc7faAaCfgARbbaOciGgOaOciSgOE86bbalctfaAaOfgARbbaoRbegOco4gCaCciSgCE86bbalc91faAaCfgARbbaOcl4ciGgCaCciSgCE86bbalc4faAaCfgARbbaOcd4ciGgCaCciSgCE86bbalc93faAaCfgARbbaOciGgOaOciSgOE86bbalc94faAaOfgARbbaoRbdgOco4gCaCciSgCE86bbalc95faAaCfgARbbaOcl4ciGgCaCciSgCE86bbalc96faAaCfgARbbaOcd4ciGgCaCciSgCE86bbalc97faAaCfgARbbaOciGgOaOciSgOE86bbalc98faAaOfgORbbaoRbigoco4gAaAciSgAE86bbalc99faOaAfgORbbaocl4ciGgAaAciSgAE86bbalc9:faOaAfgORbbaocd4ciGgAaAciSgAE86bbalcufaOaAfglRbbaociGgoaociSgoE86bbalaofhoxdkalaoRbwaoRbbgOcl4gAaAcsSgAE86bbawcj;cbfaifglcGfaocwfaAfgARbbaOcsGgOaOcsSgOE86bbalcVfaAaOfgORbbaoRbegAcl4gCaCcsSgCE86bbalc7faOaCfgORbbaAcsGgAaAcsSgAE86bbalctfaOaAfgORbbaoRbdgAcl4gCaCcsSgCE86bbalc91faOaCfgORbbaAcsGgAaAcsSgAE86bbalc4faOaAfgORbbaoRbigAcl4gCaCcsSgCE86bbalc93faOaCfgORbbaAcsGgAaAcsSgAE86bbalc94faOaAfgORbbaoRblgAcl4gCaCcsSgCE86bbalc95faOaCfgORbbaAcsGgAaAcsSgAE86bbalc96faOaAfgORbbaoRbvgAcl4gCaCcsSgCE86bbalc97faOaCfgORbbaAcsGgAaAcsSgAE86bbalc98faOaAfgORbbaoRbogAcl4gCaCcsSgCE86bbalc99faOaCfgORbbaAcsGgAaAcsSgAE86bbalc9:faOaAfgORbbaoRbrgocl4gAaAcsSgAE86bbalcufaOaAfglRbbaocsGgoaocsSgoE86bbalaofhoxekalao8Pbb83bbalcwfaocwf8Pbb83bbaoczfhokdnaiam9pmbaHcdfhHaiczfhlarao9RcL0mekkaiam6mvaoTmvdnakTmbawaPfRbbhHawcj;cbfhlashiakhOinaialRbbgzce4cbazceG9R7aHfgH86bbaiadfhialcefhlaOcufgOmbkkascefhsaohzaPcefgPad9hmbxikkcbc99arao9Radcaadca0ESEhoxlkaoaxad2fhCdnakmbadhlinaoTmlarao9Rax6mlaoaxfhoalcufglmbkaChoxekcbhmawcjdfhAinarao9Rax6miawamfRbbhHawcj;cbfhlaAhiakhOinaialRbbgzce4cbazceG9R7aHfgH86bbaiadfhialcefhlaOcufgOmbkaAcefhAaoaxfhoamcefgmad9hmbkaChokabaqad2fawcjdfakad2z1jjjb8Aawawcjdfakcufad2fadz1jjjb8Aakaqfhqaombkc9:hoxekc9:hokavcj;ebf8Kjjjjbaok;cseHu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnaeci9UgrcHfal0mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecjez:jjjjb8AavcUf9cu83ibavc8Wf9cu83ibavcyf9cu83ibavcaf9cu83ibavcKf9cu83ibavczf9cu83ibav9cu83iwav9cu83ibaialfc9WfhDaicefgqarfhidnaeTmbcmcsawceSEhkcbhxcbhmcbhPcbhwcbhlindnaiaD9nmbc9:hoxikdndnaqRbbgoc;Ve0mbavc;abfalaocu7gscl4fcsGcitfgzydlhrazydbhzdnaocsGgHak9pmbavawasfcsGcdtfydbaxaHEhoaHThsdndnadcd9hmbabaPcetfgHaz87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHazBdbaHcwfaoBdbaHclfarBdbkaxasfhxcdhHavawcdtfaoBdbawasfhwcehsalhOxdkdndnaHcsSmbaHc987aHamffcefhoxekaicefhoai8SbbgHcFeGhsdndnaHcu9mmbaohixekaicvfhiascFbGhscrhHdninao8SbbgOcFbGaHtasVhsaOcu9kmeaocefhoaHcrfgHc8J9hmbxdkkaocefhikasce4cbasceG9R7amfhokdndnadcd9hmbabaPcetfgHaz87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHazBdbaHcwfaoBdbaHclfarBdbkcdhHavawcdtfaoBdbcehsawcefhwalhOaohmxekdnaocpe0mbaxcefgHavawaDaocsGfRbbgocl49RcsGcdtfydbaocz6gzEhravawao9RcsGcdtfydbaHazfgAaocsGgHEhoaHThCdndnadcd9hmbabaPcetfgHax87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHaxBdbaHcwfaoBdbaHclfarBdbkcdhsavawcdtfaxBdbavawcefgwcsGcdtfarBdbcihHavc;abfalcitfgOaxBdlaOarBdbavawazfgwcsGcdtfaoBdbalcefcsGhOawaCfhwaxhzaAaCfhxxekaxcbaiRbbgOEgzaoc;:eSgHfhraOcsGhCaOcl4hAdndnaOcs0mbarcefhoxekarhoavawaA9RcsGcdtfydbhrkdndnaCmbaocefhxxekaohxavawaO9RcsGcdtfydbhokdndnaHTmbaicefhHxekaicdfhHai8SbegscFeGhzdnascu9kmbaicofhXazcFbGhzcrhidninaH8SbbgscFbGaitazVhzascu9kmeaHcefhHaicrfgic8J9hmbkaXhHxekaHcefhHkazce4cbazceG9R7amfgmhzkdndnaAcsSmbaHhsxekaHcefhsaH8SbbgicFeGhrdnaicu9kmbaHcvfhXarcFbGhrcrhidninas8SbbgHcFbGaitarVhraHcu9kmeascefhsaicrfgic8J9hmbkaXhsxekascefhskarce4cbarceG9R7amfgmhrkdndnaCcsSmbashixekascefhias8SbbgocFeGhHdnaocu9kmbascvfhXaHcFbGhHcrhodninai8SbbgscFbGaotaHVhHascu9kmeaicefhiaocrfgoc8J9hmbkaXhixekaicefhikaHce4cbaHceG9R7amfgmhokdndnadcd9hmbabaPcetfgHaz87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHazBdbaHcwfaoBdbaHclfarBdbkcdhsavawcdtfazBdbavawcefgwcsGcdtfarBdbcihHavc;abfalcitfgXazBdlaXarBdbavawaOcz6aAcsSVfgwcsGcdtfaoBdbawaCTaCcsSVfhwalcefcsGhOkaqcefhqavc;abfaOcitfgOarBdlaOaoBdbavc;abfalasfcsGcitfgraoBdlarazBdbawcsGhwalaHfcsGhlaPcifgPae6mbkkcbc99aiaDSEhokavc;aef8Kjjjjbaok:flevu8Jjjjjbcz9Rhvc9:hodnaecvfal0mbcuhoaiRbbc;:eGc;qe9hmbav9cb83iwaicefhraialfc98fhwdnaeTmbdnadcdSmbcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcdtfaic8Etc8F91aicd47avcwfaiceGcdtVgoydbfglBdbaoalBdbaDcefgDae9hmbxdkkcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcetfaic8Etc8F91aicd47avcwfaiceGcdtVgoydbfgl87ebaoalBdbaDcefgDae9hmbkkcbc99arawSEhokaok:Lvoeue99dud99eud99dndnadcl9hmbaeTmeindndnabcdfgd8Sbb:Yab8Sbbgi:Ygl:l:tabcefgv8Sbbgo:Ygr:l:tgwJbb;:9cawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai86bbdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad86bbdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad86bbabclfhbaecufgembxdkkaeTmbindndnabclfgd8Ueb:Yab8Uebgi:Ygl:l:tabcdfgv8Uebgo:Ygr:l:tgwJb;:FSawawNJbbbbawawJbbbb9GgDEgq:mgkaqaicb9iEalMgwawNakaqaocb9iEarMgqaqNMM:r:vglNJbbbZJbbb:;aDEMgr:lJbbb9p9DTmbar:Ohixekcjjjj94hikadai87ebdndnaqalNJbbbZJbbb:;aqJbbbb9GEMgq:lJbbb9p9DTmbaq:Ohdxekcjjjj94hdkavad87ebdndnawalNJbbbZJbbb:;awJbbbb9GEMgw:lJbbb9p9DTmbaw:Ohdxekcjjjj94hdkabad87ebabcwfhbaecufgembkkk;oiliui99iue99dnaeTmbcbhiabhlindndnJ;Zl81Zalcof8UebgvciV:Y:vgoal8Ueb:YNgrJb;:FSNJbbbZJbbb:;arJbbbb9GEMgw:lJbbb9p9DTmbaw:OhDxekcjjjj94hDkalclf8Uebhqalcdf8UebhkabaiavcefciGfcetfaD87ebdndnaoak:YNgwJb;:FSNJbbbZJbbb:;awJbbbb9GEMgx:lJbbb9p9DTmbax:OhDxekcjjjj94hDkabaiavciGfgkcd7cetfaD87ebdndnaoaq:YNgoJb;:FSNJbbbZJbbb:;aoJbbbb9GEMgx:lJbbb9p9DTmbax:OhDxekcjjjj94hDkabaiavcufciGfcetfaD87ebdndnJbbjZararN:tawawN:taoaoN:tgrJbbbbarJbbbb9GE:rJb;:FSNJbbbZMgr:lJbbb9p9DTmbar:Ohvxekcjjjj94hvkabakcetfav87ebalcwfhlaiclfhiaecufgembkkk9mbdnadcd4ae2gdTmbinababydbgecwtcw91:Yaece91cjjj98Gcjjj;8if::NUdbabclfhbadcufgdmbkkk9teiucbcbydj1jjbgeabcifc98GfgbBdj1jjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaik;LeeeudndnaeabVciGTmbabhixekdndnadcz9pmbabhixekabhiinaiaeydbBdbaiclfaeclfydbBdbaicwfaecwfydbBdbaicxfaecxfydbBdbaeczfheaiczfhiadc9Wfgdcs0mbkkadcl6mbinaiaeydbBdbaeclfheaiclfhiadc98fgdci0mbkkdnadTmbinaiaeRbb86bbaicefhiaecefheadcufgdmbkkabk;aeedudndnabciGTmbabhixekaecFeGc:b:c:ew2hldndnadcz9pmbabhixekabhiinaialBdbaicxfalBdbaicwfalBdbaiclfalBdbaiczfhiadc9Wfgdcs0mbkkadcl6mbinaialBdbaiclfhiadc98fgdci0mbkkdnadTmbinaiae86bbaicefhiadcufgdmbkkabkkkebcjwklzNbb",e="b9H79TebbbeKl9Gbb9Gvuuuuueu9Giuuub9Geueuikqbbebeedddilve9Weeeviebeoweuec:q:6dkr;leDo9TW9T9VV95dbH9F9F939H79T9F9J9H229F9Jt9VV7bb8A9TW79O9V9Wt9F9KW9J9V9KW9wWVtW949c919M9MWVbdY9TW79O9V9Wt9F9KW9J9V9KW69U9KW949c919M9MWVblE9TW79O9V9Wt9F9KW9J9V9KW69U9KW949tWG91W9U9JWbvL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9p9JtboK9TW79O9V9Wt9F9KW9J9V9KWS9P2tWV9r919HtbrL9TW79O9V9Wt9F9KW9J9V9KWS9P2tWVT949Wbwl79IV9RbDq:p9sqlbzik9:evu8Jjjjjbcz9Rhbcbheincbhdcbhiinabcwfadfaicjuaead4ceGglE86bbaialfhiadcefgdcw9hmbkaec:q:yjjbfai86bbaecitc:q1jjbfab8Piw83ibaecefgecjd9hmbkk:N8JlHud97euo978Jjjjjbcj;kb9Rgv8Kjjjjbc9:hodnadcefal0mbcuhoaiRbbc:Ge9hmbavaialfgrad9Rad;8qbbcj;abad9UhlaicefhodnaeTmbadTmbalc;WFbGglcjdalcjd6EhwcbhDinawaeaD9RaDawfae6Egqcsfglc9WGgkci2hxakcethmalcl4cifcd4hPabaDad2fhsakc;ab6hzcbhHincbhOaohAdndninaraA9RaP6meavcj;cbfaOak2fhCaAaPfhocbhidnazmbarao9Rc;Gb6mbcbhlinaCalfhidndndndndnaAalco4fRbbgXciGPlbedibkaipxbbbbbbbbbbbbbbbbpklbxikaiaopbblaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbaoclfaYpQbfaKc:q:yjjbfRbbfhoxdkaiaopbbwaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklbaocwfaYpQbfaKc:q:yjjbfRbbfhoxekaiaopbbbpklbaoczfhokdndndndndnaXcd4ciGPlbedibkaipxbbbbbbbbbbbbbbbbpklzxikaiaopbblaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklzaoclfaYpQbfaKc:q:yjjbfRbbfhoxdkaiaopbbwaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklzaocwfaYpQbfaKc:q:yjjbfRbbfhoxekaiaopbbbpklzaoczfhokdndndndndnaXcl4ciGPlbedibkaipxbbbbbbbbbbbbbbbbpklaxikaiaopbblaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklaaoclfaYpQbfaKc:q:yjjbfRbbfhoxdkaiaopbbwaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spklaaocwfaYpQbfaKc:q:yjjbfRbbfhoxekaiaopbbbpklaaoczfhokdndndndndnaXco4Plbedibkaipxbbbbbbbbbbbbbbbbpkl8WxikaiaopbblaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibaXc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkl8WaoclfaYpQbfaXc:q:yjjbfRbbfhoxdkaiaopbbwaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibaXc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgXcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkl8WaocwfaYpQbfaXc:q:yjjbfRbbfhoxekaiaopbbbpkl8Waoczfhokalc;abfhialcjefak0meaihlarao9Rc;Fb0mbkkdnaiak9pmbaici4hlinarao9RcK6miaCaifhXdndndndndnaAaico4fRbbalcoG4ciGPlbedibkaXpxbbbbbbbbbbbbbbbbpkbbxikaXaopbblaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLgQcdp:meaQpmbzeHdOiAlCvXoQrLpxiiiiiiiiiiiiiiiip9ogLpxiiiiiiiiiiiiiiiip8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkbbaoclfaYpQbfaKc:q:yjjbfRbbfhoxdkaXaopbbwaopbbbgQclp:meaQpmbzeHdOiAlCvXoQrLpxssssssssssssssssp9ogLpxssssssssssssssssp8JgQp5b9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibaKc:q:yjjbfpbbbgYaYpmbbbbbbbbbbbbbbbbaQp5e9cjF;8;4;W;G;ab9:9cU1:NgKcitc:q1jjbfpbibp9UpmbedilvorzHOACXQLpPaLaQp9spkbbaocwfaYpQbfaKc:q:yjjbfRbbfhoxekaXaopbbbpkbbaoczfhokalcdfhlaiczfgiak6mbkkaoTmeaohAaOcefgOclSmdxbkkc9:hoxlkdnakTmbavcjdfaHfhiavaHfpbdbhYcbhXinaiavcj;cbfaXfglpblbgLcep9TaLpxeeeeeeeeeeeeeeeegQp9op9Hp9rgLalakfpblbg8Acep9Ta8AaQp9op9Hp9rg8ApmbzeHdOiAlCvXoQrLgEalamfpblbg3cep9Ta3aQp9op9Hp9rg3alaxfpblbg5cep9Ta5aQp9op9Hp9rg5pmbzeHdOiAlCvXoQrLg8EpmbezHdiOAlvCXorQLgQaQpmbedibedibedibediaYp9UgYp9AdbbaiadfglaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaladfglaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaladfglaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaladfglaYaEa8EpmwDKYqk8AExm35Ps8E8FgQaQpmbedibedibedibedip9UgYp9AdbbaladfglaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaladfglaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaladfglaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaladfglaYaLa8ApmwKDYq8AkEx3m5P8Es8FgLa3a5pmwKDYq8AkEx3m5P8Es8Fg8ApmbezHdiOAlvCXorQLgQaQpmbedibedibedibedip9UgYp9AdbbaladfglaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaladfglaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaladfglaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaladfglaYaLa8ApmwDKYqk8AExm35Ps8E8FgQaQpmbedibedibedibedip9UgYp9AdbbaladfglaYaQaQpmlvorlvorlvorlvorp9UgYp9AdbbaladfglaYaQaQpmwDqkwDqkwDqkwDqkp9UgYp9AdbbaladfglaYaQaQpmxmPsxmPsxmPsxmPsp9UgYp9AdbbaladfhiaXczfgXak6mbkkaHclfgHad6mbkasavcjdfaqad2;8qbbavavcjdfaqcufad2fad;8qbbaqaDfgDae6mbkkcbc99arao9Radcaadca0ESEhokavcj;kbf8Kjjjjbaokwbz:bjjjbk::seHu8Jjjjjbc;ae9Rgv8Kjjjjbc9:hodnaeci9UgrcHfal0mbcuhoaiRbbgwc;WeGc;Ge9hmbawcsGgwce0mbavc;abfcFecje;8kbavcUf9cu83ibavc8Wf9cu83ibavcyf9cu83ibavcaf9cu83ibavcKf9cu83ibavczf9cu83ibav9cu83iwav9cu83ibaialfc9WfhDaicefgqarfhidnaeTmbcmcsawceSEhkcbhxcbhmcbhPcbhwcbhlindnaiaD9nmbc9:hoxikdndnaqRbbgoc;Ve0mbavc;abfalaocu7gscl4fcsGcitfgzydlhrazydbhzdnaocsGgHak9pmbavawasfcsGcdtfydbaxaHEhoaHThsdndnadcd9hmbabaPcetfgHaz87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHazBdbaHcwfaoBdbaHclfarBdbkaxasfhxcdhHavawcdtfaoBdbawasfhwcehsalhOxdkdndnaHcsSmbaHc987aHamffcefhoxekaicefhoai8SbbgHcFeGhsdndnaHcu9mmbaohixekaicvfhiascFbGhscrhHdninao8SbbgOcFbGaHtasVhsaOcu9kmeaocefhoaHcrfgHc8J9hmbxdkkaocefhikasce4cbasceG9R7amfhokdndnadcd9hmbabaPcetfgHaz87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHazBdbaHcwfaoBdbaHclfarBdbkcdhHavawcdtfaoBdbcehsawcefhwalhOaohmxekdnaocpe0mbaxcefgHavawaDaocsGfRbbgocl49RcsGcdtfydbaocz6gzEhravawao9RcsGcdtfydbaHazfgAaocsGgHEhoaHThCdndnadcd9hmbabaPcetfgHax87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHaxBdbaHcwfaoBdbaHclfarBdbkcdhsavawcdtfaxBdbavawcefgwcsGcdtfarBdbcihHavc;abfalcitfgOaxBdlaOarBdbavawazfgwcsGcdtfaoBdbalcefcsGhOawaCfhwaxhzaAaCfhxxekaxcbaiRbbgOEgzaoc;:eSgHfhraOcsGhCaOcl4hAdndnaOcs0mbarcefhoxekarhoavawaA9RcsGcdtfydbhrkdndnaCmbaocefhxxekaohxavawaO9RcsGcdtfydbhokdndnaHTmbaicefhHxekaicdfhHai8SbegscFeGhzdnascu9kmbaicofhXazcFbGhzcrhidninaH8SbbgscFbGaitazVhzascu9kmeaHcefhHaicrfgic8J9hmbkaXhHxekaHcefhHkazce4cbazceG9R7amfgmhzkdndnaAcsSmbaHhsxekaHcefhsaH8SbbgicFeGhrdnaicu9kmbaHcvfhXarcFbGhrcrhidninas8SbbgHcFbGaitarVhraHcu9kmeascefhsaicrfgic8J9hmbkaXhsxekascefhskarce4cbarceG9R7amfgmhrkdndnaCcsSmbashixekascefhias8SbbgocFeGhHdnaocu9kmbascvfhXaHcFbGhHcrhodninai8SbbgscFbGaotaHVhHascu9kmeaicefhiaocrfgoc8J9hmbkaXhixekaicefhikaHce4cbaHceG9R7amfgmhokdndnadcd9hmbabaPcetfgHaz87ebaHclfao87ebaHcdfar87ebxekabaPcdtfgHazBdbaHcwfaoBdbaHclfarBdbkcdhsavawcdtfazBdbavawcefgwcsGcdtfarBdbcihHavc;abfalcitfgXazBdlaXarBdbavawaOcz6aAcsSVfgwcsGcdtfaoBdbawaCTaCcsSVfhwalcefcsGhOkaqcefhqavc;abfaOcitfgOarBdlaOaoBdbavc;abfalasfcsGcitfgraoBdlarazBdbawcsGhwalaHfcsGhlaPcifgPae6mbkkcbc99aiaDSEhokavc;aef8Kjjjjbaok:flevu8Jjjjjbcz9Rhvc9:hodnaecvfal0mbcuhoaiRbbc;:eGc;qe9hmbav9cb83iwaicefhraialfc98fhwdnaeTmbdnadcdSmbcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcdtfaic8Etc8F91aicd47avcwfaiceGcdtVgoydbfglBdbaoalBdbaDcefgDae9hmbxdkkcbhDindnaraw6mbc9:skarcefhoar8SbbglcFeGhidndnalcu9mmbaohrxekarcvfhraicFbGhicrhldninao8SbbgdcFbGaltaiVhiadcu9kmeaocefhoalcrfglc8J9hmbxdkkaocefhrkabaDcetfaic8Etc8F91aicd47avcwfaiceGcdtVgoydbfgl87ebaoalBdbaDcefgDae9hmbkkcbc99arawSEhokaok:wPliuo97eue978Jjjjjbca9Rhiaec98Ghldndnadcl9hmbdnalTmbcbhvabhdinadadpbbbgocKp:RecKp:Sep;6egraocwp:RecKp:Sep;6earp;Geaoczp:RecKp:Sep;6egwp;Gep;Kep;LegDpxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgkp9op9rp;Kegrpxbb;:9cbb;:9cbb;:9cbb;:9cararp;MeaDaDp;Meawaqawakp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFbbbFbbbFbbbFbbbp9oaopxbbbFbbbFbbbFbbbFp9op9qarawp;Meaqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaDawp;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpkbbadczfhdavclfgval6mbkkalaeSmeaipxbbbbbbbbbbbbbbbbgqpklbaiabalcdtfgdaeciGglcdtgv;8qbbdnalTmbaiaipblbgocKp:RecKp:Sep;6egraocwp:RecKp:Sep;6earp;Geaoczp:RecKp:Sep;6egwp;Gep;Kep;LegDaqp:2egqarpxbbbjbbbjbbbjbbbjgkp9op9rp;Kegrpxbb;:9cbb;:9cbb;:9cbb;:9cararp;MeaDaDp;Meawaqawakp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFbbbFbbbFbbbFbbbp9oaopxbbbFbbbFbbbFbbbFp9op9qarawp;Meaqp;Kecwp:RepxbFbbbFbbbFbbbFbbp9op9qaDawp;Meaqp;Keczp:RepxbbFbbbFbbbFbbbFbp9op9qpklbkadaiav;8qbbskdnalTmbcbhvabhdinadczfgxaxpbbbgopxbbbbbbFFbbbbbbFFgkp9oadpbbbgDaopmbediwDqkzHOAKY8AEgwczp:Reczp:Sep;6egraDaopmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eawczp:Sep;6egwp;Gearp;Gep;Kep;Legopxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgmp9op9rp;Kegrpxb;:FSb;:FSb;:FSb;:FSararp;Meaoaop;Meawaqawamp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFFbbFFbbFFbbFFbbp9oaoawp;Meaqp;Keczp:Rep9qgoarawp;Meaqp;KepxFFbbFFbbFFbbFFbbp9ogrpmwDKYqk8AExm35Ps8E8Fp9qpkbbadaDakp9oaoarpmbezHdiOAlvCXorQLp9qpkbbadcafhdavclfgval6mbkkalaeSmbaiaeciGgvcitgdfcbcaad9R;8kbaiabalcitfglad;8qbbdnavTmbaiaipblzgopxbbbbbbFFbbbbbbFFgkp9oaipblbgDaopmbediwDqkzHOAKY8AEgwczp:Reczp:Sep;6egraDaopmlvorxmPsCXQL358E8FpxFubbFubbFubbFubbp9op;6eawczp:Sep;6egwp;Gearp;Gep;Kep;Legopxbbbbbbbbbbbbbbbbp:2egqarpxbbbjbbbjbbbjbbbjgmp9op9rp;Kegrpxb;:FSb;:FSb;:FSb;:FSararp;Meaoaop;Meawaqawamp9op9rp;Kegrarp;Mep;Kep;Kep;Jep;Negwp;Mepxbbn0bbn0bbn0bbn0gqp;KepxFFbbFFbbFFbbFFbbp9oaoawp;Meaqp;Keczp:Rep9qgoarawp;Meaqp;KepxFFbbFFbbFFbbFFbbp9ogrpmwDKYqk8AExm35Ps8E8Fp9qpklzaiaDakp9oaoarpmbezHdiOAlvCXorQLp9qpklbkalaiad;8qbbkk;4wllue97euv978Jjjjjbc8W9Rhidnaec98GglTmbcbhvabhoinaiaopbbbgraoczfgwpbbbgDpmlvorxmPsCXQL358E8Fgqczp:Segkclp:RepklbaopxbbjZbbjZbbjZbbjZpx;Zl81Z;Zl81Z;Zl81Z;Zl81Zakpxibbbibbbibbbibbbp9qp;6ep;NegkaraDpmbediwDqkzHOAKY8AEgrczp:Reczp:Sep;6ep;MegDaDp;Meakarczp:Sep;6ep;Megxaxp;Meakaqczp:Reczp:Sep;6ep;Megqaqp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jepxb;:FSb;:FSb;:FSb;:FSgkp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbgmp9oaxakp;Mearp;Keczp:Rep9qgxaDakp;Mearp;Keamp9oaqakp;Mearp;Keczp:Rep9qgkpmbezHdiOAlvCXorQLgrp5baipblbpEb:T:j83ibaocwfarp5eaipblbpEe:T:j83ibawaxakpmwDKYqk8AExm35Ps8E8Fgkp5baipblbpEd:T:j83ibaocKfakp5eaipblbpEi:T:j83ibaocafhoavclfgval6mbkkdnalaeSmbaiaeciGgvcitgofcbcaao9R;8kbaiabalcitfgwao;8qbbdnavTmbaiaipblbgraipblzgDpmlvorxmPsCXQL358E8Fgqczp:Segkclp:RepklaaipxbbjZbbjZbbjZbbjZpx;Zl81Z;Zl81Z;Zl81Z;Zl81Zakpxibbbibbbibbbibbbp9qp;6ep;NegkaraDpmbediwDqkzHOAKY8AEgrczp:Reczp:Sep;6ep;MegDaDp;Meakarczp:Sep;6ep;Megxaxp;Meakaqczp:Reczp:Sep;6ep;Megqaqp;Mep;Kep;Kep;Lepxbbbbbbbbbbbbbbbbp:4ep;Jepxb;:FSb;:FSb;:FSb;:FSgkp;Mepxbbn0bbn0bbn0bbn0grp;KepxFFbbFFbbFFbbFFbbgmp9oaxakp;Mearp;Keczp:Rep9qgxaDakp;Mearp;Keamp9oaqakp;Mearp;Keczp:Rep9qgkpmbezHdiOAlvCXorQLgrp5baipblapEb:T:j83ibaiarp5eaipblapEe:T:j83iwaiaxakpmwDKYqk8AExm35Ps8E8Fgkp5baipblapEd:T:j83izaiakp5eaipblapEi:T:j83iKkawaiao;8qbbkk:Pddiue978Jjjjjbc;ab9Rhidnadcd4ae2glc98GgvTmbcbheabhdinadadpbbbgocwp:Recwp:Sep;6eaocep:SepxbbjFbbjFbbjFbbjFp9opxbbjZbbjZbbjZbbjZp:Uep;Mepkbbadczfhdaeclfgeav6mbkkdnavalSmbaialciGgecdtgdVcbc;abad9R;8kbaiabavcdtfgvad;8qbbdnaeTmbaiaipblbgocwp:Recwp:Sep;6eaocep:SepxbbjFbbjFbbjFbbjFp9opxbbjZbbjZbbjZbbjZp:Uep;Mepklbkavaiad;8qbbkk9teiucbcbydj1jjbgeabcifc98GfgbBdj1jjbdndnabZbcztgd9nmbcuhiabad9RcFFifcz4nbcuSmekaehikaikkkebcjwklz:Dbb",t=new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,3,2,0,0,5,3,1,0,1,12,1,0,10,22,2,12,0,65,0,65,0,65,0,252,10,0,0,11,7,0,65,0,253,15,26,11]),n=new Uint8Array([32,0,65,2,1,106,34,33,3,128,11,4,13,64,6,253,10,7,15,116,127,5,8,12,40,16,19,54,20,9,27,255,113,17,42,67,24,23,146,148,18,14,22,45,70,69,56,114,101,21,25,63,75,136,108,28,118,29,73,115]);if(typeof WebAssembly!="object")return{supported:!1};var s=WebAssembly.validate(t)?o(e):o(i),r,a=WebAssembly.instantiate(s,{}).then(function(d){r=d.instance,r.exports.__wasm_call_ctors()});function o(d){for(var v=new Uint8Array(d.length),_=0;_<d.length;++_){var x=d.charCodeAt(_);v[_]=x>96?x-97:x>64?x-39:x+4}for(var S=0,_=0;_<d.length;++_)v[S++]=v[_]<60?n[v[_]]:(v[_]-60)*64+v[++_];return v.buffer.slice(0,S)}function l(d,v,_,x,S,w,E){var T=d.exports.sbrk,M=x+3&-4,y=T(M*S),A=T(w.length),R=new Uint8Array(d.exports.memory.buffer);R.set(w,A);var C=v(y,x,S,A,w.length);if(C==0&&E&&E(y,M,S),_.set(R.subarray(y,y+x*S)),T(y-T(0)),C!=0)throw new Error("Malformed buffer data: "+C)}var c={NONE:"",OCTAHEDRAL:"meshopt_decodeFilterOct",QUATERNION:"meshopt_decodeFilterQuat",EXPONENTIAL:"meshopt_decodeFilterExp"},h={ATTRIBUTES:"meshopt_decodeVertexBuffer",TRIANGLES:"meshopt_decodeIndexBuffer",INDICES:"meshopt_decodeIndexSequence"},f=[],u=0;function p(d){var v={object:new Worker(d),pending:0,requests:{}};return v.object.onmessage=function(_){var x=_.data;v.pending-=x.count,v.requests[x.id][x.action](x.value),delete v.requests[x.id]},v}function g(d){for(var v="self.ready = WebAssembly.instantiate(new Uint8Array(["+new Uint8Array(s)+"]), {}).then(function(result) { result.instance.exports.__wasm_call_ctors(); return result.instance; });self.onmessage = "+m.name+";"+l.toString()+m.toString(),_=new Blob([v],{type:"text/javascript"}),x=URL.createObjectURL(_),S=f.length;S<d;++S)f[S]=p(x);for(var S=d;S<f.length;++S)f[S].object.postMessage({});f.length=d,URL.revokeObjectURL(x)}function b(d,v,_,x,S){for(var w=f[0],E=1;E<f.length;++E)f[E].pending<w.pending&&(w=f[E]);return new Promise(function(T,M){var y=new Uint8Array(_),A=++u;w.pending+=d,w.requests[A]={resolve:T,reject:M},w.object.postMessage({id:A,count:d,size:v,source:y,mode:x,filter:S},[y.buffer])})}function m(d){var v=d.data;if(!v.id)return self.close();self.ready.then(function(_){try{var x=new Uint8Array(v.count*v.size);l(_,_.exports[v.mode],x,v.count,v.size,v.source,_.exports[v.filter]),self.postMessage({id:v.id,count:v.count,action:"resolve",value:x},[x.buffer])}catch(S){self.postMessage({id:v.id,count:v.count,action:"reject",value:S})}})}return{ready:a,supported:!0,useWorkers:function(d){g(d)},decodeVertexBuffer:function(d,v,_,x,S){l(r,r.exports.meshopt_decodeVertexBuffer,d,v,_,x,r.exports[c[S]])},decodeIndexBuffer:function(d,v,_,x){l(r,r.exports.meshopt_decodeIndexBuffer,d,v,_,x)},decodeIndexSequence:function(d,v,_,x){l(r,r.exports.meshopt_decodeIndexSequence,d,v,_,x)},decodeGltfBuffer:function(d,v,_,x,S,w){l(r,r.exports[h[S]],d,v,_,x,r.exports[c[w]])},decodeGltfBufferAsync:function(d,v,_,x,S){return f.length>0?b(d,v,_,h[x],c[S]):a.then(function(){var w=new Uint8Array(d*v);return l(r,r.exports[h[x]],w,d,v,_,r.exports[c[S]]),w})}}})();function sd(i){const e=new Map,t=new Map,n=i.clone();return rd(i,n,function(s,r){e.set(r,s),t.set(s,r)}),n.traverse(function(s){if(!s.isSkinnedMesh)return;const r=s,a=e.get(s),o=a.skeleton.bones;r.skeleton=a.skeleton.clone(),r.bindMatrix.copy(a.bindMatrix),r.skeleton.bones=o.map(function(l){return t.get(l)}),r.bind(r.skeleton,r.bindMatrix)}),n}function rd(i,e,t){t(i,e);for(let n=0;n<i.children.length;n++)rd(i.children[n],e.children[n],t)}const{sin:rt,cos:wn,abs:bl,min:ad,max:gs,PI:vl,hypot:Yf,atan2:Vs,acos:hc}=Math,od=vl*2,{lerp:Et,clamp:mn,smoothstep:Ks}=Wn;let fc,xl,cd,i_=0;const Qa=[];function s_(){if(fc)return fc;const i=new ed().setMeshoptDecoder(id);return fc=Promise.all([i.loadAsync("./models/horse.glb"),i.loadAsync("./models/clove-head.glb")]).then(([{scene:e},t])=>{cd=t.scene.getObjectByName("CloveHead"),xl=e;const n=e.getObjectByName("Clove"),s=n.geometry;n.boundingSphere=new xn(new F(0,1.15,0),2.7),n.castShadow=n.receiveShadow=!0,Qa[0]=s;for(let r=1;r<=2;r++){const a=s.attributes.color.clone(),o=new ot;for(const[l,c]of Object.entries(s.attributes))o.setAttribute(l,c);o.setAttribute("color",a),o.index=s.index;for(let l=0;l<a.count;l++){const c=a.getX(l);if(s.attributes.uv.getX(l)===1/16&&c<.71){const h=r===1?[.48,.17,.072]:[.097,.087,.082];a.setXYZ(l,c*h[0],c*h[1],c*h[2])}}Qa[r]=o}})}function r_(i,e,t){const n=(e?"F":"H")+(t?"L":"R"),[s,r,a,o]=[0,1,2,3].map(E=>i[n+E]),l=[r,a,o].map(E=>Vs(-E.position.z,-E.position.y)),[c,h,f]=[r,a,o].map(E=>E.position.length()),u=s.position.z+r.position.z+a.position.z+o.position.z,p=e?1:-1,g=new F,b=new Yt,m=new F,d=new F(1,0,0),v=s.position.x,_=s.position.z,x=s.position.y;let S=0,w=0;return(E,T,M,y,A,R,C,N,k)=>{const D=Ks(M,2.25,3.6),O=Ks(M,4.8,6.45),I=Ks(M,7.5,10),W=e?t?0:.5:t?.75:.25,q=e?t?0:.5:t?.5:0,X=e?t?.24:.36:t?0:.12,re=e?t?.2:.4:t?0:.2,ce=Et(Et(W,q,D),Et(re,X,I),O),he=T-ce,ue=he-Math.floor(he),j=Et(Et(.65,.4,D),Et(.31,.22,I),O),J=mn((ue-j)/(1-j),0,1),oe=rt(vl*J)**(1+O*.34),Le=M*j/gs(.01,R),ge=rt(od*J)*.035,Ae=(ue<j?ue/j-.5:.5*wn(vl*J)+ge)*Le*y,ze=u+Ae*A-.08-rt(k)*.58,z=N?N(v,ze-.06):0,Se=N?N(v,ze+.06):0,te=mn(.5*(z+Se),-.53,.52),le=mn(Vs(z-Se,.12),-.44,.44);w=Et(w,le,1-Math.exp(-42*E)),S=Et(S,te,1-Math.exp(-E*44));const ee=-.61*oe*A*gs(0,1.2-J)+w*(1-oe),He=ze+.178*rt(ee)+.08*wn(ee),be=.18*wn(ee)-.08*rt(ee)+Et(te,S,oe)+oe*A*(.115+.057*D+.045*O);b.copy(C.quaternion).invert(),g.set(v,x,_+Ae*A*(e?.19:.095)).applyQuaternion(C.quaternion).add(C.position),g.x=v,m.set(0,g.y-be,g.z-He);const we=m.length()-(c+h+f-.01);we>0&&g.addScaledVector(m.normalize(),-ad(.147,we)),s.position.copy(g).sub(C.position).applyQuaternion(b);const je=g.z-He,ye=g.y-be,U=Vs(je,ye),P=gs(.16,Yf(je,ye)),V=hc(mn((P*P+c*c-(h+f)**2)/(2*c*P),-1,1)),Z=mn(Et(l[0],U-p*(.41+.5*oe)*(.93-.36*O),A),U-V,U+V),Q=je-c*rt(Z),$=ye-c*wn(Z),pe=mn(Yf($,Q),bl(h-f)+1e-5,h+f-1e-6),ae=Vs(Q,$)+p*hc(mn((h*h+pe*pe-f*f)/(2*h*pe),-1,1)),Me=Vs(Q,$)-p*hc(mn((f*f+pe*pe-h*h)/(2*f*pe),-1,1));s.quaternion.setFromAxisAngle(d,Z-l[0]).premultiply(b),r.rotation.x=ae-l[1]-Z+l[0],a.rotation.x=Me-l[2]-ae+l[1],o.rotation.x=ee-Me+l[2]}}function Kf(i=0){if(!xl)throw Error("Call loadHorse() before creating the herd");const e=sd(xl),t={};e.traverse(ce=>{ce.isBone&&(t[ce.name]=ce)});const{body:n,neck:s,head:r,tail:a,tuft:o,swing:l,ends:c,earL:h,earR:f,tag:u,gripL:p,gripR:g,lidL:b,lidR:m,noseL:d,noseR:v}=t,_=e.getObjectByName("Clove"),x=Array.from({length:6},(ce,he)=>t["crest"+he]);_.geometry=Qa[i]||Qa[0],_.material=Qu(_.material,!0),i||Mx(_,cd);const S=i?null:vx(_),w=["FL","FR","HL","HR"].map(ce=>r_(t,ce[0]==="F",ce[1]==="L")),E=new St;E.name="Saddle",E.position.set(0,.465,0),n.add(E);const T=i_++*4.813,M=new F;function y(ce,he,ue){return s.rotation.x=he-1.68*ce,r.rotation.x=ue+1.195*ce,M.set(0,-.502,-.391).applyQuaternion(r.quaternion).add(r.position).applyQuaternion(s.quaternion).add(s.position).applyQuaternion(n.quaternion).add(n.position)}let A=T%1,R=0,C=0,N=0,k=0,D=0,O=0,I=0,W=0,q=0,X=0;function re(ce,{speed:he=0,turn:ue=0,time:j=0,drink:J=!1,ear:oe=!1,wet:Le=0,stamina:ge=1,tag:Ae=!1,mounted:ze=!0,ground:z}={}){const Se=j+T,te=bl(he),le=he<0?-1:1,ee=ad(te*.94,.75+.14*te,2.4),He=Ks(te,4.8,6.45),be=Ks(te,7.5,11);A+=ce*ee,e.userData.stride=A;const we=od*A,je=1-Math.exp(-ce*6);C=Et(C,Ks(te,0,.95),je),k=Et(k,mn(ue,-1,1),je),N=Et(N,oe?1:0,je),R=Et(R,J&&te<.35?1:0,1-Math.exp(-ce*2.3));const ye=rt(Se*(2.4+2.5*(1-ge))),U=Et(-rt(2*we-.8)*.028,-wn(we-1.55)*(.054+.017*be),He);O=Et(O,mn((te-D)/gs(.012,ce),-12,8),je),D=te;const P=z?mn(z(0,-.69),-.4,.38):0,V=z?mn(z(0,.59),-.4,.38):0;I=Et(I,mn(Vs(P-V,1.28),-.37,.37),1-Math.exp(-ce*23)),W=Et(W,.5*(P+V)-.09*bl(I),1-Math.exp(-ce*32)),n.position.y=1.2+W+C*(U-.033-.04*be)+ye*.002-.047*R,n.rotation.set(I+C*Et(.022*rt(we*2),-.061*wn(we+.62),He)+O*.004-.066*R,.018*C*rt(we),.026*rt(we)*C-k*.13*C);for(const ne of w)ne(ce,A,te,le,C,ee,n,z,I);const Z=.024*ye+C*Et(-.059*wn(we*2),-.11*rt(we),He),Q=.034*rt(Se*1.82)+C*.062*rt(we);s.rotation.set(Z,-.185*k+.038*rt(Se*.79),.018*wn(Se*1.61)),r.rotation.set(Q,-.17*k,.026*rt(Se*.58));let $=R;if(z&&R>.001){const ne=-e.position.y-.014+.01*rt(Se*5.7);let se=0,Pe=1.219;for(let Ne=0;Ne<10;Ne++){const xe=(se+Pe)*.5,qe=y(xe,Z,Q);qe.y>gs(ne,z(qe.x,qe.z)+.017)?se=xe:Pe=xe}$=R*(se+Pe)*.5}y($,Z,Q),M.applyQuaternion(e.quaternion).add(e.position),g.position.x=Et(g.position.x,ze?.1:.027,je),p.position.x=-g.position.x;const pe=R*.079,ae=k*.057;p.position.y=g.position.y=Et(g.position.y,ze?.775-pe+.039*C*rt(we):.596,je),p.position.z=Et(p.position.z,ze?-.4-pe-ae:-.248,je),g.position.z=Et(g.position.z,ze?-.4-pe+ae:-.248,je),b.scale.y=m.scale.y=1-.95*Math.pow(gs(0,wn(Se*1.14+.7*rt(Se*.93))),338),d.scale.y=v.scale.y=1+.092*ye+.09*C;for(let ne=0;ne<x.length;ne++){const se=x[ne];se.rotation.x=1.26*$-.17*C*(1-Le*.77)*rt(we-ne*.54)-.16*be,se.scale.x=1-.105*Le}h.rotation.y=-N*(i?1.5:.83)+.19*rt(Se*4),f.rotation.y=N*(i?1.16:.71)+.15*wn(Se*3),h.rotation.x=.11*ye+.25*N,f.rotation.x=.08*wn(Se*1.61)-.26*N;const Me=rt(Se*6)*Math.pow(gs(0,rt(Se*1.654)),12),Ee=.035*rt(Se*1.4)+.064*rt(we)*C+Me*.28+.12*k;q=Et(q,Ee,1-Math.exp(-ce*12)),X=Et(X,q,1-Math.exp(-ce*9)),a.rotation.set(-.021-.32*be-.145*C+.032*rt(Se*3.3)-I*.67,.18*Ee,Ee),o.rotation.set(.065*rt(we-.68)*C+.044*rt(Se*2.38)-.08*C,.24*q,q+.045*wn(Se*1.37)),l.rotation.set(.04*rt(Se*2.12)+.088*C*wn(we-.6),.27*X,.76*X+.102*rt(Se*1.41)),c.rotation.set(.068*C*rt(we-2.22)+.058*rt(Se*1.94),.28*X,1.4*X+.073*rt(Se*1.41-1.71)),u.scale.setScalar(Ae?1:1e-4),u.position.x=Ae?-.39:0,u.rotation.z=.082*rt(Se*2.4)+C*.19*rt(we),_.material.userData.rainOnCoat.value=Le,S?.material.userData.breeze.value.set(Se,mn(te/12,0,1),ue)}return re(0),{root:e,seat:E,update:re,muzzle:M}}let _l,bs,uc;const dc=new Map,mt=Math.sin,Ha=Math.cos,ls=Wn.damp,It=i=>Math.min(1,Math.max(0,i)),nn=F,yl={nell:["4d3427","ad7236","39393a","ab2113"],sheriff:["282321","28333a","242226","7a3923"],stable:["98704a","795338","454953","53666d"],printer:["805936","62897e","302d27","efd7a5"],pursuer:["272126","352f30","211f21","3b4044"],citizen:["705037","637077","343334","a66237"],merchant:["785841","66362e","383231","c19248"]},pc={citizen:[["a67544","5c797a","52504c","d4c2a0",.93,.98,0],["3e3327","b28254","342921","904136",1.04,1.05,1],["ac8554","523747","3e3128","dfa25d",1.1,.95,0],["654330","55604c","4d4c44","decdad",.95,1.02,1]],merchant:[["8d6040","853e2c","3b2e23","eac17a",1.13,.99,1],["4c3530","b49870","48352f","5b2933",1.07,.945,0],["664332","263444","483837","739586",.96,1.083,1]],pursuer:[["29232a","3a3033","211f21","601b1c",1.06,1,1],["44342f","525347","2e302e","7c4a2b",1,1,1]]},$f={};let a_=0;function o_(){if(uc)return uc;const i=new ed().setMeshoptDecoder(id);return uc=Promise.all([i.loadAsync("./models/person.glb"),i.loadAsync("./models/nell-head.glb")]).then(([e,t])=>{if(_l=e.scene,bs=t.scene.getObjectByName("Nell"),!bs?.isSkinnedMesh||!bs.material.normalMap)throw Error("Missing courier portrait")})}function c_(i,e){const t=i.clone();return t.map.anisotropy=t.normalMap.anisotropy=4,t.customProgramCacheKey=()=>"courier skin",t.onBeforeCompile=n=>{n.uniforms.faceWet=e.rainOnCoat,n.uniforms.faceBlink=e.blink;const s=`varying vec3 vHead, vCornea;
`;n.vertexShader=s+n.vertexShader.replace("#include <skinnormal_vertex>",`
      #include <skinnormal_vertex>
      vHead=position;
      // A smooth corneal dome follows the animated head. Keep the iris and
      // the lash line in the baked colour, even as the eyelids close.
      vec2 iris=position.xy-vec2(sign(position.x)*.0322,1.599);
      vCornea=normalMatrix*mat3(skinMatrix)*vec3(iris,-.014);
    `),n.fragmentShader=s+`uniform float faceWet, faceBlink;
`+n.fragmentShader.replace("#include <roughnessmap_fragment>",`
        #include <roughnessmap_fragment>
        float u=(abs(vHead.x)-.0322)/.0166;
        float lid=(vHead.y-1.5987-.0017*u)/.0051;
        float eye=(1.-smoothstep(.69,1.12,u*u+lid*lid))*
          (1.-smoothstep(-.076,-.067,vHead.z))*(1.-faceBlink);
        float damp=faceWet*(1.-smoothstep(1.571,1.666,vHead.y));
        diffuseColor.rgb*=1.-.058*damp;
        roughnessFactor=mix(max(.32,roughnessFactor-.046-.183*damp),.21,eye);
      `).replace("#include <normal_fragment_maps>",`
        #include <normal_fragment_maps>
        normal=normalize(mix(normal,normalize(vCornea),.94*eye));
      `).replace("#include <opaque_fragment>",`
        vec3 gaze=normalize(vViewPosition);
        vec3 sky=reflect(-gaze,normal)*mat3(viewMatrix);
        float edge=pow(1.-clamp(dot(normal,gaze),0.,1.),3.);
        outgoingLight+=eye*vec3(.035,.046,.059)*smoothstep(.13,.64,sky.y)*(1.-.4*faceWet);
        outgoingLight+=sqrt(diffuseColor.rgb)*vec3(.085,.042,.03)*edge*(1.-eye);
        #include <opaque_fragment>
      `)},t}function l_(i,e,t){const n=bs.clone(),s=bs.skeleton;return n.bind(new lr(s.bones.map(r=>e[r.name]),s.boneInverses),bs.bindMatrix),n.castShadow=n.receiveShadow=!0,n.boundingSphere=new xn(new nn(0,1.11,0),.85),n.material=c_(bs.material,t),i.add(n),e.Head.add(h_()),n}function h_(){const i=[],e=[],t=[];for(const r of[-1,1])for(let a=0;a<24;a++){const o=mt(2.36*a+r),l=Ha(4.1*a),c=a%12/11,h=a<12?[[69+c*5,38+c*10,1634],[74+c*4,32+7*c,1609],[73+2*o,36+6*c,1587],[70+2*o,42+5*c,1566+l*4],[68+2*o,40+5*c+l,1551+o*4],[68+5*c+2*l,31+4*c,1528+14*c+6*l]]:[[39+c*20,102-18*c,1664],[50+c*17,90-22*c,1646+l*3],[63+c*11,71-22*c,1629+l*3],[75+c*4,48-19*c,1618+4*o],[79+c,23-16*c,1613+6*o],[82,2-9*c,1625]],f=new Hu(h.map(([d,v,_])=>new nn(d*r,v-16,_-1507))),u=new Ce(a%5===0?6698529:a%3===0?3283988:4531738),p=(a<12?.69:.53)*(.86+.26*l),g=new nn,b=new nn,m=new nn;for(let d=0;d<=16;d++){const v=d/16;f.getPoint(v,m),f.getTangent(v,g);const _=p*Math.pow(1-v,.58)+.025,x=i.length/3;for(let S=0;S<3;S++){b.set(r,0,0).addScaledVector(g,-g.x*r).normalize().applyAxisAngle(g,S*2.094395).multiplyScalar(_).add(m).multiplyScalar(.001),i.push(...b),e.push(u.r,u.g,u.b);const w=x+S,E=x+(S+1)%3;d&&t.push(w-3,E-3,w,w,E-3,E)}}}const n=new ot;n.setAttribute("position",new Ye(i,3)),n.setAttribute("color",new Ye(e,3)),n.setIndex(t),n.computeVertexNormals();const s=new ft(n,new $t({vertexColors:!0,roughness:.57}));return s.receiveShadow=!0,s}function f_(i,e,t,n,s){if(dc.has(n))return dc.get(n);const r=i.geometry.clone(),{uv:a,position:o,color:l,skinIndex:c,skinWeight:h}=r.attributes,f=(t||yl[e]).slice(0,4).map((M,y)=>{const A=new Ce("#"+M),R=new Ce("#"+yl.nell[y]);return new Ce(A.r/R.r,A.g/R.g,A.b/R.b)}),u=new Ce,p=t&&!s,g=i.skeleton.bones.map(M=>M.name),b=g.indexOf("HandL"),m=g.indexOf("HandR"),d=g.indexOf("Paper"),v=g.indexOf("Head"),_=g.indexOf("Jaw"),x=g.indexOf("Chest"),S=new Uint8Array(o.count);for(let M=0;M<o.count;M++){const y=Math.round(a.getX(M)*16);let A=o.getX(M),R=o.getY(M),C=o.getZ(M);const N=It((1.27-R)*1.31),k=c.getX(M);if(k===d&&(S[M]=1),e==="nell"){const D=Math.floor(a.getY(M)*16);if((k===_||k===x&&D===8||k===v&&(D===8||D===9||D===7&&R<1.63&&Math.abs(A)<.061&&C<-.072))&&(S[M]=1),k===v&&D===7){R<1.581&&C<-.029&&(S[M]=1);const I=Wn.smoothstep(Math.abs(A),.045,.064)*(1-Wn.smoothstep(Math.abs(C+.002),.014,.032)),W=1-Wn.smoothstep(R,1.599,1.626);A-=Math.sign(A)*.018*I*W,R+=.011*I*W,R+=.016*Wn.smoothstep(-C,.071,.091)*It((1.676-R)/.025)}}if(k===b||k===m){const D=It((.772-R)*44)*It((.255-Math.abs(A))*33);D>0&&(c.setY(M,g.length+(k===m?1:0)),h.setXY(M,1-D,D))}if(u.fromBufferAttribute(l,M),y&&u.multiply(f[y===5?1:y-1]),y===1&&e!=="nell"){const D=e==="printer",O=Math.hypot(A,(C+.018)/1.13),I=D?1-.81*It((O-.107)/Math.max(O,.001)):1+(e==="stable"?.28:p?.35:e==="merchant"?-.37:-.08)*It((O-.118)/.08);A*=I,C=(C+.018)*I-.018,(e==="printer"||p)&&(R=1.65+(R-1.65)*(D?.81:.9)),D&&(C-=.057*It((-C-.08)/.061)*It((O-.106)/.082),R-=.012*It((1.706-R)/.052)),e==="merchant"&&s&&(R=1.65+(R-1.65)*1.28),p&&(R-=.12*Math.abs(A))}if(y===0&&e==="printer"&&R>1.659&&(R-=.015,A*=1.04,C=(C+.018)*1.04-.018),y===2&&Math.abs(R-.825)<1e-4&&Math.abs(A)>.169&&(A=.23*Math.sign(A),R=.842,C=0,u.multiplyScalar(.37)),y===3&&R>.8&&(A*=1-.125*It((R-.8)/.08),C*=1-.11*It((R-.8)/.08)),y===5&&p){const D=It((1.045-R)/(.53+.14*C/.18));R=1.045-.83*D,A*=1+.35*D,C*=1+.54*D,u.multiplyScalar(.78-.36*D)}else if(y===5&&e!=="nell"&&e!=="sheriff"){const D=e==="pursuer"?.42:.84,O=It((1.03-R)/.47);R<.92&&(R+=(.92-R)*D),A*=1-.238*O*D,C*=1-.2*O*D}if(s&&R>1.485&&y===0&&(A*=1.045,e==="stable"&&u.multiplyScalar(.6),e==="printer"&&(A*=1+.065*It((1.554-R)/.055)),e==="sheriff"&&u.r<.11&&u.lerp(u_,.43),e==="printer"&&u.r>.12&&u.multiplyScalar(.94)),e==="stable"&&y===2&&Math.abs(A)>.187&&u.lerp(Jf,.42),e==="printer"&&y===2&&Math.abs(A)>.192&&R>1.12&&u.lerp(Jf,.21),e==="merchant"&&R<1.34&&R>.85&&y===2&&(C*=1.12),e==="sheriff"&&R<1.31&&R>.92&&(C*=1+.14*mt((R-.92)*8.06)),y===2||y===5){const D=Math.exp(-Math.pow((Math.abs(A)-.157)/.033,2)),O=Math.exp(-Math.pow((R-1.033)/.047,2));u.multiplyScalar((1-.22*N)*(1-.37*D*It((R-.96)/.2)*It((1.42-R)/.07))*(1-.3*O))}y===2&&R>1.38&&Math.abs(A)<.13&&u.multiplyScalar(.81),y===0&&R>1.6&&R<1.646&&u.multiplyScalar(1-(R-1.6)*5.2),l.setXYZ(M,Math.min(1,u.r),Math.min(1,u.g),Math.min(1,u.b)),o.setXYZ(M,A,R,C)}const w=[];for(let M=0;M<r.index.count;M+=3){const y=r.index.getX(M),A=r.index.getX(M+1),R=r.index.getX(M+2);!S[y]&&!S[A]&&!S[R]&&w.push(y,A,R)}r.setIndex(w);const E=Qu(i.material,!1,s),T={geometry:r,material:E};return dc.set(n,T),T}const u_=new Ce(9536634),Jf=new Ce(13479808);let mc;function d_(){if(!mc){let e=null;if(typeof document<"u"){const t=document.createElement("canvas");t.width=512,t.height=368;const n=t.getContext("2d");n.fillStyle="#f9e7bb",n.fillRect(0,0,512,368),n.fillStyle=n.strokeStyle="#422a18",n.strokeRect(13,11,486,344),n.font="bold 48px Georgia,serif",n.textAlign="center",n.fillText("The Mercy Press",256,61),n.fillRect(27,70,458,4),n.font="bold 20px Georgia,serif",n.fillText("THE STOLEN WATER OF MERCY CREEK",256,100);for(let s=0;s<3;s++)for(let r=0;r<22;r++){if(s===2&&r>13)continue;const a=r%6===5?74:122+10*mt(s*21+r*17);n.fillRect(29+156*s,115+r*10,a,3)}n.fillStyle="#95291a",n.font="italic bold 33px Georgia,serif",n.fillText("E. Vale",403,304),n.fillRect(331,311,135,2),e=new Qi(t),e.colorSpace=Pt,e.anisotropy=2}mc=new $t({map:e,side:Ot,roughness:.9})}const i=new ft(new $n(.35,.238,12,4),mc);return i.rotation.order="ZXY",i.rotation.z=Math.PI,i.castShadow=!0,i}function p_(i,e){const{bones:t,boneInverses:n}=i.skeleton,s=t.slice(),r=n.slice();for(const a of["L","R"]){const o=e["Hand"+a],l=new ql;l.name="Fingers"+a,l.position.set(a==="L"?-.014:.014,.013,-.085),o.add(l),e[l.name]=l,s.push(l);const c=new We().makeTranslation(l.position).invert();r.push(c.multiply(r[t.indexOf(o)]))}i.bind(new lr(s,r),i.bindMatrix)}const Qn=new nn,xi=new nn,Fs=new nn,gc=new nn,Zf=new nn,Qf=new nn,Os=new nn,bc=new Yt,ld=new nn(0,0,-1);function eu(i,e,t,n,s,r,a,o,l,c){const h=Fs.subVectors(s,n).length();Fs.normalize();const f=Math.min(a+o-1e-5,Math.max(.045,h)),u=(f*f+a*a-o*o)/(2*f);gc.copy(r).addScaledVector(Fs,-r.dot(Fs)).normalize().multiplyScalar(Math.sqrt(Math.max(0,a*a-u*u))).addScaledVector(Fs,u),Zf.copy(Fs).multiplyScalar(f).sub(gc).normalize(),i.quaternion.setFromUnitVectors(l,gc.normalize()),e.quaternion.setFromUnitVectors(ld,Zf),t.quaternion.premultiply(bc.copy(e.quaternion).invert()),e.quaternion.premultiply(bc.copy(i.quaternion).invert()),c&&i.quaternion.premultiply(bc.copy(c).invert())}function vc(i="nell"){if(!_l)throw Error("Await loadPerson() before creating a character");yl[i]||(i="citizen");const e=new Xn,t=sd(_l),n={};e.name=i,e.add(t);const s=$f[i]??0;$f[i]=s+1;const r=pc[i]?.[s%pc[i].length],a=r?!!r[6]:["sheriff","stable","pursuer","printer"].includes(i);let o,l;t.traverse(D=>{if(D.isBone&&(n[D.name]=D),D.isSkinnedMesh){l=D;const O=f_(D,i,r,i+(r?s%pc[i].length:""),a);D.geometry=O.geometry,o=D.material=O.material,D.castShadow=D.receiveShadow=!0,D.boundingSphere=new xn(new nn(0,.62,0),1.45)}});const c=n;p_(l,c);const h=i==="nell"?l_(t,c,o.userData):null,u=a_++*5.221%6.283,p=r?.[5]??{sheriff:1.076,stable:1.026}[i]??1,g=r?.[4]??{sheriff:1.193,stable:1.14,printer:.975}[i]??1;t.scale.set(g,p,p),i!=="nell"&&(c.Bag.scale.setScalar(1e-4),c.Sling.scale.setScalar(1e-4)),i!=="sheriff"&&c.Badge.scale.setScalar(1e-4),a?c.Braid.scale.setScalar(1e-4):c.Beard.scale.setScalar(1e-4),i==="printer"&&c.Beard.scale.setScalar(1e-4);const b=[-1,1].map(D=>{const O=D<0?"L":"R";return{s:D,suffix:O,arm:c["Arm"+O],fore:c["Fore"+O],hand:c["Hand"+O],fingers:c["Fingers"+O],thigh:c["Thigh"+O],shin:c["Shin"+O],foot:c["Foot"+O],bind:new nn(.046*D,0,-.295).normalize()}}),m=new nn,d=new Yt;let v=0,_=0,x=0,S=0,w=0,E=0,T=0,M=0,y=null,A,R=0,C=0,N=0;function k(D,{speed:O=0,time:I=0,turn:W=0,wet:q=0,mounted:X=!1,talk:re=!1,paper:ce=!1,lift:he}={}){re?(T+=D,M+=D):T=0,E=ls(E,re?1:0,9,D);const ue=I+u+M,j=Math.abs(O),J=X?0:(1-_)*(1-E)*(1-w),oe=J*mt(ue*.78+u),Le=i==="printer"?.055:i==="sheriff"?-.047:.018;if(X&&A!==e.parent){A=e.parent;for(const ye of b)ye.grip=A?.parent?.getObjectByName("grip"+ye.suffix)}else X||(A=null);C=ls(C,X?Math.max(-1,Math.min(1,(N-O)/Math.max(.12,D*15))):0,7,D),N=O,R=ls(R,X?It(((b[0].grip?.position.z??-.4)+(b[1].grip?.position.z??-.4)+.8)*-5.8):0,6,D);const ge=X?It((j-2)/10):0,Ae=X?0:It((j-1.8)/2.3);_=ls(_,X?0:It(j*1.6),12,D),S=ls(S,W,7,D),x=ls(x,ge,5,D),w=ls(w,ce?1:0,6.8,D);const ze=i==="printer"?It((T-.46)*1.68)*E:0;v+=D*(X?3.8+j*.78:Math.sign(O)*Math.PI*Math.min(3.76,j/(.48+.26*Ae)));const z=A?.parent?.parent?.userData?.stride,Se=z!=null?z*2*Math.PI:v,te=mt(ue*2.13),le=mt(Se-.56),ee=_*mt(v),He=_*(1+Ha(2*v))*.5;o.userData.rainOnCoat.value=q;const be=Math.abs((ue+.21*mt(ue*.93))%4.43-2.13);o.userData.blink.value=1-Wn.smoothstep(be,.015,.109),h&&(h.morphTargetInfluences[h.morphTargetDictionary.Blink]=o.userData.blink.value),c.Hips.position.y=X?.112+.023*(1+le)*x:.932-_*(.022+.062*Ae)+He*(.025+.026*Ae),he!=null&&(c.Hips.position.y=.932-.82*he),c.Hips.position.x=X?-.034*S*(.4+x):.022*_*Ha(v)+.032*oe,c.Spine.rotation.set(-.018-.31*x-.115*Ae-.021*_+.014*te-.065*ze-.19*R+.133*C-Le*J,-.107*S*(.28+x)-.04*ee-.038*oe,.093*ee-.05*S+.065*oe),he!=null&&(c.Spine.rotation.x-=.41*mt(Math.PI*he)),c.Chest.rotation.set(.018*te-.084*x*le-.047*E,.015*ee+.029*oe,.052*ee-.11*S+.035*mt(.96*ue)-.074*E*mt(ue*2)),c.Head.rotation.set(.019*te+.2*x+.087*Ae-.32*w+.43*ze+E*(.049*mt(ue*5.8)+.035)-.19*R,.033*mt(ue*1.47)+.042*S+.045*oe,-.265*S-.14*ee+.047*mt(ue*.9)+J*.24*mt(.71*ue)),c.Jaw.rotation.x=-E*.047*(1+mt(ue*14.3)+.23*mt(ue*23.8)),c.Beard.rotation.x=c.Jaw.rotation.x,c.Tail.rotation.set(-.62*x+.09*mt(.77*ue+v)+x*.23*mt(16*ue),.13*mt(ue*2.3)+.14*ee-.27*S,0),c.Braid.rotation.set(-.062-.07*_-.27*x+.047*mt(v+ue),.087*ee+.054*mt(ue*2.44)-.235*S,.14*S),c.Bag.rotation.y=.026*mt(2*ue)+.05*ee,d.copy(c.Spine.quaternion).multiply(c.Chest.quaternion),m.copy(c.Chest.position).applyQuaternion(c.Spine.quaternion).add(c.Spine.position);const we=It((w-.13)/.8),je=.022+.091*(1-we)+.011*mt(ue*2);if(w>.13){y||(y=d_(),c.Chest.add(y)),y.visible=!0;const ye=y.geometry.attributes.position;y.rotation.x=Math.PI*.5+.5-.7*ze+.025*mt(ue*2.7),y.position.set(0,.212+.14*we+.185*ze,.035-.224*(1-we)+.039*ze+.008*te),y.scale.set(.34+.66*we,.96,.99);for(let U=0;U<ye.count;U++){const P=Math.abs(ye.getX(U)/.175);ye.setZ(U,je*(1-P)+P*P*.006*mt(ue*4+ye.getY(U)*18))}ye.needsUpdate=!0,y.geometry.computeVertexNormals()}else y&&(y.visible=!1);for(const{s:ye,arm:U,fore:P,hand:V,fingers:Z,thigh:Q,shin:$,foot:pe,bind:ae,grip:Me}of b){const Ee=ye*ee,ne=_*Math.max(0,ye*Ha(v)*Math.sign(O));if(X?(Q.position.x=ye*.108,Qn.set(.409*ye/g-c.Hips.position.x,.082,-.553-c.Hips.position.y),xi.set(.91*ye,1,0),pe.rotation.set(.045,-.038*ye,-.12*ye)):(Q.position.x=ye*.093,Qn.set((.099+.024*J)*ye-c.Hips.position.x,(.23+.12*Ae)*Ee-.11*Ae*ne+ye*.045*J,.094-c.Hips.position.y+(.111+.165*Ae)*ne*ne),xi.set(.064*ye,1,0),pe.rotation.set(-ne*(.26+.56*Ae)+.08*Ee,0,-ye*.094)),he!=null){const se=he,Pe=mt(se*Math.PI);Q.position.x=.093+.015*se,Qn.set((.094+.315*se)*ye,.082*se-(ye>0?.5:.02)*Pe,-.838+.174*se+(ye>0?.51:.24)*Pe),xi.set(ye*(.15+.76*se),1,.2*Pe)}if(eu(Q,$,pe,Q.position,Qn,xi,.448,.403,ld),Qf.copy(U.position).applyQuaternion(d).add(m),X){if(V.rotation.set(1.25-.12*R,ye*.22,ye*.38),Me&&A){const se=Me.position,Pe=A.position;Os.set(-ye*.007,.014,-.076).applyQuaternion(V.quaternion),Qn.set((se.x-Pe.x)/g-c.Hips.position.x,Pe.z-se.z,se.y-Pe.y-c.Hips.position.y).sub(Os)}else Qn.set(ye*.142,.334,.331-c.Hips.position.y);xi.set(ye*.35,-.69,-1)}else{const se=E*(ye>0?.45+.24*mt(4*ue):.095),Pe=J*(ye>0?i==="sheriff"?.95:.5+.43*mt(ue*.83):i==="stable"?.92:0);Qn.set(ye*(.236+.045*Ae-.083*Pe-.097*se),.077-Ee*(.214+.055*Ae)+.115*Ae+.37*se+.017*Pe,-.105+.013*te+.075*Ee*Ee+.175*Ae+.61*se+.225*Pe),xi.set(ye*(.47+Pe),-1,-.18-se),V.rotation.set(.12-.25*Ee+.77*Ae+2.9*se+.4*Pe,ye*.59*Pe,ye*.62*se)}if(he!=null&&(Qn.lerp(Os.set(.17*ye,.402,-.234),Math.min(1,he*3)),xi.set(ye*.35,-.69,-1)),Z.rotation.y=-ye*(X?.085*R:(.31+.12*mt(ue*2.3)+.4*E)*(1-w)+.46*w),w>.13){const se=It((w-.13)/.52);Os.set(ye*(.175*y.scale.x+.018),y.position.y-.066,y.position.z-.035).applyQuaternion(d).add(m),Qn.lerp(Os,se),xi.lerp(Os.set(ye*.43,-.35,-1),se),V.rotation.x+=(1.94-.34*ze-V.rotation.x)*se,V.rotation.y+=ye*.23*se}eu(U,P,V,Qf,Qn,xi,.29856,.259,ae,d)}}return k(0),{root:e,update:k}}const Va=Math.PI*2,Ft=2631466,hn=2105121,Ut=13736785,en=9075824,Vn=8467495,Ga=5711137,eo=3229505,m_=3157552,Ml=new Kn,tu=new ir(1,1,1,16),nu=new sh(1,10,7),g_=new th(1),hd=new F(1,0,0),$r=new F(0,1,0),b_=new F(0,0,1),gn=new Yt().setFromUnitVectors($r,hd),Ln=new Yt().setFromUnitVectors($r,b_),at=(i,e,t)=>new F(i,e,t);class bo{constructor(){this.v=[],this.n=[],this.c=[],this.i=[],this.alloy=[]}add(e,t,n,s,r=new Yt){const a=new We().compose(t,r,n),o=new et().getNormalMatrix(a),l=new Ce(s),c=new F,h=this.v.length/3,{position:f,normal:u}=e.attributes;for(let p=0;p<f.count;p++){c.fromBufferAttribute(f,p).applyMatrix4(a),this.v.push(c.x,c.y,c.z),c.fromBufferAttribute(u,p).applyNormalMatrix(o),this.n.push(c.x,c.y,c.z);const g=Math.min(1,.79+.072*f.getY(p)+.074*Math.sin(4.6*c.x+23.56*c.z+3.83*c.y));this.c.push(l.r*(.2+.8*g),l.g*g,l.b*g);const b=s===Ut||s===en?1:s===Ft||s===hn?.61:s===eo?.36:.085;this.alloy.push(b,l.r>2?1:s===13603665?.095:0)}for(let p=0;p<(e.index?.count??f.count);p++)this.i.push(h+(e.index?e.index.getX(p):p))}box(e,t,n,s,r,a,o){this.add(Ml,at(e,t,n),at(s,r,a),o)}drum(e,t,n,s,r,a,o){this.add(tu,at(e,t,n),at(s,r,s),a,o)}beam(e,t,n,s,r){const a=t.clone().sub(e);this.add(Ml,e.clone().lerp(t,.5),at(n,a.length(),s),r,new Yt().setFromUnitVectors($r,a.normalize()))}pipe(e,t,n,s){const r=t.clone().sub(e);this.add(tu,e.clone().lerp(t,.5),at(n,r.length(),n),s,new Yt().setFromUnitVectors($r,r.normalize()))}cast(e){const t=new ot;t.setAttribute("finish",new Ye(this.alloy,2));for(const[s,r]of[["position",this.v],["normal",this.n],["color",this.c]])t.setAttribute(s,new Ye(r,3));t.setIndex(this.i);const n=new ft(t,e);return n.castShadow=!0,n.receiveShadow=!0,n}}function v_(i,e){function n(...s){for(let r=1;r<s.length;r++){const a=([o,l])=>at(e*1.319,1.995+l,-o*e);i.beam(a(s[r-1]),a(s[r]),.03,.068,16767883)}}n([-1.416,.326],[-1.788,.342],[-1.945,.156],[-1.945,-.156],[-1.788,-.342],[-1.416,-.326]),n([-1.416,.382],[-1.416,.169]),n([-1.416,-.382],[-1.416,-.169]),n([-.29,-.148],[-.279,-.211]),n([.238,.108],[.064,-.202],[-.102,-.213],[-.197,-.108],[-.179,-.039],[.06,.127],[.056,.214],[-.066,.234],[-.15,.158],[.194,-.222],[.295,-.222]),n([1.167,.338],[1.356,-.34],[1.615,.21],[1.818,-.34],[2.049,.338]);for(const s of[1.167,2.049])n([s-.102,.34],[s+.102,.34]);for(const s of[-1,1]){const r=s*.39,a=s*.974;n([r,.006],[a,.006]);for(const o of[-1,1])n([r*1.4,.1*o],[a,.006])}}function to(i,e,t=.42){i.drum(0,t,e,.13,2.14,Ft,gn);for(const n of[-1,1])i.drum(n*.755,t,e,t,.16,en,gn),i.drum(n*.79,t,e,t*.87,.135,hn,gn),i.drum(n*.88,t,e,t*.56,.09,Ft,gn),i.box(n*1.01,t+.14,e,.21,.45,.32,hn),i.box(n*1.03,t,e,.23,.18,.2,en)}function x_(i){const e=new bo;e.drum(0,0,0,.15,1.95,hn,gn);for(const t of[-1,1]){const n=new fo(.717,.062,6,32);e.add(n,at(.77*t,0,0),at(1,1,1.4),en,new Yt().setFromAxisAngle($r,Math.PI/2));for(let s=0;s<9;s++)e.add(Ml,at(.775*t,0,0),at(.08,1.412,.05),Vn,new Yt().setFromAxisAngle(hd,Va*s/18));e.drum(.815*t,0,0,.196,.15,Vn,gn),e.drum(.94*t,0,0,.125,.12,Ut,gn),e.box(.86*t,.18,0,.102,.42,.17,Vn),e.drum(t*.963,.35,0,.092,.19,en,gn)}return e.cast(i)}function __(i){const e=new bo;e.box(0,1,-5.52,1.3,.36,8.94,hn),e.box(0,.79,-10.26,.27,.19,.861,Ft),e.box(0,1.254,-6.34,1.32,.426,5.958,hn);for(const t of[-1,1]){e.box(t*.664,.828,-8.62,.119,.242,2.54,Ft),e.box(t*1.021,.647,-2.814,.105,.14,1.87,Ft),e.box(t*1.087,1.746,-4.739,.363,.022,5.645,Ut);for(const n of[.76,1.053])e.box(t*.74,n,-8.64,.083,.052,2.53,en)}e.box(0,1.37,-8.64,2.76,.2,2.78,Ft),e.box(0,1.24,-1.51,2.63,.28,.34,Vn);for(const t of[-1,1]){e.beam(at(0,.17,0),at(1.43*t,.17,-.74),.14,.16,Vn),e.beam(at(t*1.12,1.35,-1.7),at(t*1.12,1.91,-2.65),.053,.053,Ut);for(let n=0;n<9;n++){const s=(n+.55)/9;e.beam(at(s*t*1.38,.18,-.736*s),at(s*t*1.29,1.12,-1.48),.067,.11,Vn)}}to(e,-2.12),to(e,-3.52),e.drum(0,2.26,-5.36,.84,5.26,eo,Ln),e.drum(0,2.26,-2.82,.858,1.73,Ft,Ln);for(const t of[-2,-3.66,-4.65,-5.84,-7.2])e.drum(0,2.26,t,.87,.075,Ut,Ln);for(const[t,n,s]of[[-1.93,.771,hn],[-1.86,.581,en],[-1.824,.54,Ft],[-1.77,.178,Ut]])e.drum(0,2.26,t,n,.086,s,Ln);for(let t=0;t<16;t++)e.drum(.68*Math.sin(t*Va/16),2.26+.68*Math.cos(t*Va/16),-1.86,.042,.08,en,Ln);e.drum(0,3.55,-2.86,.246,1.22,Ft),e.drum(0,3.12,-2.86,.346,.21,hn),e.add(new ir(.642,.24,.692,20),at(0,4.02,-2.86),at(1,1,1),Ft),e.add(new ir(.465,.642,.3,20),at(0,4.512,-2.86),at(1,1,1),hn),e.drum(0,4.36,-2.86,.649,.045,Ut),e.drum(0,4.68,-2.86,.491,.066,Ft);for(const t of[-4.3,-6.42]){e.drum(0,3.326,t,.373,.73,eo),e.add(nu,at(0,3.677,t),at(.398,.245,.398),Ut);for(const n of[3.14,3.26,3.59,3.67])e.drum(0,n,t,.41,.065,Ut)}e.box(0,3.415,-2.104,.712,.675,.596,Ft),e.drum(0,3.42,-1.805,.303,.104,Ut,Ln),e.drum(0,3.42,-1.74,.243,.048,new Ce(6,4.39,1.62),Ln),e.box(0,2.13,-8.59,2.58,1.32,2.55,Vn),e.box(0,3.18,-8.6,2.42,1.04,2.36,2367004),e.box(0,3.82,-8.59,2.63,.23,2.56,Ga),e.box(0,4.024,-8.59,2.99,.18,3.12,Ft),e.box(0,4.136,-8.59,2.53,.064,2.81,hn);for(const t of[-1,1]){e.box(1.027*t,1.788,-4.766,.475,.11,5.62,Ft),e.drum(t*.914,2.317,-5.037,.035,5.08,Ut,Ln);for(let s=0;s<7;s++)e.drum(.854*t,2.31,-2.56-.77*s,.041,.205,Ut,gn);e.drum(t*.997,.887,-3.46,.321,.958,Ft,Ln);for(const s of[-3.95,-3])e.drum(t*.997,.887,s,.339,.07,Ut,Ln);const n=[at(t*1.114,1.135,-3.237),at(t*1.114,1.51,-3.237),at(t*1.114,1.61,-3.334),at(t*1.114,1.61,-4.35),at(t*.961,1.61,-4.526),at(t*.961,1.61,-6.914),at(t*.961,1.912,-7.21),at(t*.961,2.089,-7.21)];for(let s=1;s<n.length;s++)e.pipe(n[s-1],n[s],.048,en);for(const s of[-3.519,-4.145,-5.516,-6.174,-6.74])e.drum(t*(s<-4.4?.961:1.114),1.61,s,.065,.096,Ut,Ln);e.drum(t*1.169,.624,-3.358,.048,.193,en),e.drum(t*1.234,.564,-3.358,.054,.178,Ut,gn);for(let s=0;s<22;s++){const r=-2.228-.225*s;e.drum(t*1.264,1.792,r,.021,.024,en,gn);const a=r<-3.68?.84:.858;e.drum(t*a*.882,2.26+a*.472,r,.022,.034,en,gn)}for(let s=0;s<10;s++){const r=Va*s/10;e.drum(t*.997+.284*Math.cos(r),.887+.284*Math.sin(r),-2.952,.025,.04,en,Ln)}e.box(.934*t,.71,-6,.2,.2,3.88,hn);for(let s=0;s<9;s++)e.box(t*1.303,2.026,-9.762+s*.29,.036,1.098,.024,Ga);for(const s of[1.6,2.589,2.728,3.769])e.box(t*1.307,s,-8.59,.068,.044,2.608,Ut);e.drum(1.33*t,2.078,-8.601,.424,.049,Ut,gn),e.drum(1.359*t,2.078,-8.601,.368,.025,Ga,gn);for(const s of[-1,1]){for(const r of[-1,0,1])e.box(t*1.377,2.078+r*.158,-8.601-s*t*.123,.029,.046,.149,16764539);e.box(t*1.378,2.078,-8.601-t*(s*.123+.083),.029,.36,.04,16764539)}e.box(t*1.378,2.149,-8.601-t*.049,.029,.179,.04,16764539);for(const s of[-9.81,-8.87,-8.71,-7.45])e.box(t*1.228,3.213,s,.135,1.002,.132,Vn);e.box(t*1.225,3.22,-7.976,.016,.743,.968,6319721),e.box(t*1.215,3.11,-9.226,.216,.332,.369,3617585),e.add(nu,at(t*1.29,3.428,-9.179),at(.14,.174,.132),11105359),e.drum(t*1.29,3.556,-9.179,.237,.062,hn);for(let s=0;s<3;s++)e.box(t*1.23,.454+.29*s,-9.829,.403,.063,.61,en)}return e.cast(i)}function iu(i,e){const t=new bo,n=e?3:6.35;t.box(0,1.005,0,2.772,.27,2*n,hn),t.box(0,.79,0,.274,.185,2*n+.95,Ft);for(const s of[-1,1]){const r=s*(n-1.46);to(t,r-.696),to(t,r+.696);for(const a of[-1,1])t.box(a*1.016,.62,r,.143,.168,2.05,Ft)}if(e){t.box(0,1.946,0,2.59,1.721,5.956,eo),t.box(0,2.82,0,2.674,.076,5.98,Ft);for(const s of[-1,1]){v_(t,s);for(const r of[1.35,2.6])t.box(1.302*s,r,0,.044,.035,5.74,Ut);for(const r of[-2.869,2.869])t.box(1.302*s,1.987,r,.046,1.245,.045,Ut);for(let r=0;r<17;r++)for(const a of[1.208,2.717])t.box(1.303*s,a,-2.753+r*.344,.047,.04,.04,en)}for(let s=0;s<92;s++){const r=Math.sin(s*7.1)*2.468,a=Math.cos(s*4.1)*.912;t.add(g_,at(a,3.241-.25*a*a-.048*r*r,r),at(.393,.193,.476),s%3?m_:hn)}}else{const s=n*2-1.46;t.box(0,2.556,0,2.629,2.794,s,Ga),t.box(0,4.002,0,2.986,.176,n*2,Ft),t.box(0,4.135,0,2.603,.138,n*2-.031,Ft),t.box(0,4.311,0,1.442,.242,s,Vn),t.box(0,4.471,0,1.699,.103,s+.21,hn);for(const r of[-1,1]){t.box(0,2.423,r*(n-.7),.805,2.356,.093,Vn),t.box(0,3.019,r*(n-.641),.552,.683,.053,4738118);for(const a of[-1,1]){for(let o=0;o<5;o++)t.box(a*(.497+o*.178),1.651,(n-.028)*r,.049,1.091,.05,Ft);t.box(.878*a,2.218,(n-.028)*r,.905,.064,.057,Ut)}for(const a of[1.357,2.191,3.53,3.855])t.box(r*1.33,a,0,.054,.033,s,Ut);for(let a=0;a<11;a++){const o=a-5;t.box(r*1.329,2.891,o,.074,1.117,.79,11697218),t.box(r*1.379,2.91,o,.039,.986,.667,a%4===0?13603665:4212802),t.box(r*1.395,3.114,o,.041,.045,.703,Ut),t.box(r*1.332,1.815,o,.063,.631,.792,Vn),t.box(r*.726,4.309,o,.043,.153,.785,4474687)}}}return t.cast(i)}function y_(){const i=new ot,e=70,t=116,n=e+t,s=new Rt(new Float32Array(n*12),3).setUsage(Ka),r=[],a=[],o=new Rt(new Float32Array(n*16),4).setUsage(Ka);for(let b=0;b<n;b++){const m=b*4;r.push(-1,-1,1,-1,1,1,-1,1),a.push(m,m+1,m+2,m,m+2,m+3)}i.setAttribute("position",s),i.setAttribute("uv",new Ye(r,2)),i.setAttribute("life",o),i.setIndex(a);const l=new Uint8Array(16384*4);let c=37559;for(let b=0;b<l.length;b++)c=Math.imul(c,1664525)+1013904223>>>0,l[b]=c>>>24;const h=new Di(l,128,128);h.wrapS=h.wrapT=Un,h.generateMipmaps=!0,h.minFilter=fn,h.magFilter=zt,h.needsUpdate=!0;const f=Gl.clone(_e.fog);f.swirl={value:h};const u=new an({transparent:!0,depthWrite:!1,fog:!0,uniforms:f,vertexShader:`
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
      }`}),p=new ft(i,u);p.frustumCulled=!1;function g(b,m){for(let d=0;d<n;d++){const v=d>=e,_=v?96:17,x=Math.floor(b*_)-(v?n-1-d:e-1-d),S=b-x/_,w=-100+13*x/_-(v?3.358:2.86),E=x%2?-1:1,T=Math.sin(x*2.465),M=Math.cos(x*4.759),y=.5+.5*Math.cos(w/.779*2+E*1.57),A=Math.max(0,1-S*_/(v?t:e)),R=30+(v?E*(1.261+S*(.903+.44*T)):.115*T+S*(.917+.284*M)),C=v?.548+S*(.691+.457*M):4.679+S*(3.83+T*.67),N=m(Math.min(260,Math.max(-300,w)))+C,k=v?.258+S*(.947+.253*T):.634+S*(1.16+.28*M),D=v?(.089+.191*y)*A**2.1:(.83+.135*T)*A**1.38,O=v?.974:.012+.019*y+.026*S;for(let I=4*d;I<4*d+4;I++)s.setXYZ(I,R,N,w+S*(v?5.66+.63*T:4.86+.56*M)),o.setXYZW(I,k,D*Math.min(1,S*_),O,.5+.5*Math.sin(x*153.131))}s.needsUpdate=o.needsUpdate=!0}return{root:p,update:g}}function M_(i,e){const t=new $t({vertexColors:!0,roughness:.612,metalness:.29});t.onBeforeCompile=g=>{g.vertexShader=`attribute vec2 finish; varying vec2 vFinish; varying vec3 vRest;
`+g.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vFinish=finish;vRest=position;`),g.fragmentShader=`varying vec2 vFinish; varying vec3 vRest;
`+g.fragmentShader.replace("#include <color_fragment>",`
        #include <color_fragment>
        vec2 here=vec2(vRest.z+vRest.x*.63,vRest.y);
        float stain=sin(26.*here.x+1.2*sin(here.y*5.))+sin(41.*here.x+here.y*2.)+.7*sin(93.*here.x);
        float streak=.065*stain+.081*sin(here.y*8.-sin(here.x*5.));
        diffuseColor.rgb*=1.+streak*(.74-.52*vFinish.x);
      `).replace("#include <roughnessmap_fragment>","float roughnessFactor=clamp(roughness+.091-.41*vFinish.x+.14*streak,.184,.85);").replace("#include <metalnessmap_fragment>","float metalnessFactor=.83*vFinish.x;").replace("#include <emissivemap_fragment>","totalEmissiveRadiance+=diffuseColor.rgb*vFinish.y*2.18;")};const n=new Xn;n.name="C & W 39",i.add(n);const s=__(t),r=iu(t,!0),a=iu(t,!1),o=[s,r,a,a.clone()],l=[-5,-13.47,-23.57,-37.02],c=[x_(t)];c.push(c[0].clone());for(const[g,b]of c.entries())b.position.set(0,.779,-4.88-1.973*g),s.add(b);const h=new bo;for(const g of[-1,1])h.box(1.039*g,0,-5.86,.077,.129,2.124,en),h.box(1.127*g,0,-4.172,.067,.086,1.684,Ut);const f=h.cast(t);s.add(f),n.add(...o);const u=y_();n.add(u.root);function p(g,b=0){const m=-100+13*g;if(n.visible=m<260,!n.visible)return;t.roughness=.61-.26*b;for(let v=0;v<o.length;v++){const _=m+l[v],x=v===1?1.6:v===0?2.8:4.95,S=e(_-x),w=e(Math.min(260,_+x)),E=Math.atan2(S-w,x*2),T=v===0?5:0,M=o[v];M.rotation.x=E,M.position.set(30,(S+w)*.5-Math.sin(E)*T+.013*Math.sin(g*18+v),_+T*Math.cos(E))}const d=m/.779;for(const v of c)v.rotation.x=d;f.position.set(0,.779+.35*Math.cos(d),.35*Math.sin(d)),u.update(g,e)}return p(0),{update:p}}function S_(i){const t=document.createElement("canvas");t.width=512,t.height=512*2;const n=t.getContext("2d"),s=n.createImageData(512,512*2),r=Float32Array.from({length:512},()=>i()-.5),a=new Float32Array(4096).map(()=>i()-.5),o=(c,h)=>{const f=Math.floor(c),u=Math.floor(h),p=c-f,g=h-u,b=(u&63)<<6,m=(u+1&63)<<6;return(1-g)*((1-p)*a[b+(f&63)]+p*a[b+(f+1&63)])+g*((1-p)*a[m+(f&63)]+p*a[m+(f+1&63)])};for(let c=0;c<2*512;c++)for(let h=0;h<512;h++){const f=4*(c*512+h);let u=222+(i()-.5)*35+29*o(h/21,c/29);if(c<512){const p=h+4*Math.sin(c*.02+.01*h)+21*o(h/89,c/85),g=Math.hypot(h-173,(c-244)*.48),b=p+16*Math.exp(-g*.03);u+=r[Math.floor(b)&511]*66+o(b/9,c/80)*49,u-=100*Math.exp(-g*.08)+42*Math.cos(g*.9)*Math.exp(-g*.04),o(b*.8,c/78)<-.37&&(u-=60)}else{const p=o(h/33,c/29)+o(h/11,c/9)*.6+o(h*.5,c*.5)*.35;if(u+=p*40,p<-.29){s.data[f]=255,s.data[f+1]=u*.72,s.data[f+2]=u*.51,s.data[f+3]=255;continue}}s.data[f]=s.data[f+1]=s.data[f+2]=u,s.data[f+3]=255}n.putImageData(s,0,0);const l=new Qi(t);return l.flipY=!1,l.anisotropy=4,l.colorSpace=Pt,l}function w_(){const i=document.createElement("canvas");i.width=1024,i.height=160;const e=i.getContext("2d");e.fillStyle="#251f1a",e.fillRect(0,0,1024,160),e.lineWidth=4,e.strokeStyle=e.fillStyle="#e9cd91",e.strokeRect(10,10,1004,140),e.textAlign="center",e.font="bold 83px Georgia, serif",e.fillText("MERCY  CREEK",512,109,625),e.font="bold 32px Georgia, serif",e.fillText("C & W",96,91),e.fillText("1889",928,91);for(const n of[96,928])for(const s of[46,114])e.fillRect(n-35,s,70,3);const t=new Qi(i);return t.colorSpace=Pt,new $t({map:t,roughness:.9})}function E_(i,e,t){const n=[],s=[],r=[],a=[],o=[],l=new Kn,c=new ir(.5,.5,1,6),h=new F,f=new F,u=new F,p=new Ce;function g(d,v,_,x,S,w=!1,E=!1){const T=E?c:l,{position:M,normal:y}=T.attributes;f.set(v[0]-d[0],v[1]-d[1],v[2]-d[2]);const A=f.length();if(A<1e-5)return;f.multiplyScalar(1/A),Math.abs(f.x)<.95?h.set(1,0,0):h.set(0,0,-1),u.crossVectors(h,f).normalize(),h.crossVectors(f,u);const R=(d[0]+v[0])*.5,C=(d[1]+v[1])*.5,N=(d[2]+v[2])*.5,k=n.length/3,D=Math.min(.92,Math.max(_,x)*1.25),O=Math.min(.476,A*.071),I=.5+(i()-.5)*(.96-D),W=(w?.25:.75)+(i()-.5)*(.48-O);p.setHex(S).multiplyScalar(.89+i()*.22);for(let X=0;X<M.count;++X){const re=M.getX(X),ce=M.getY(X),he=M.getZ(X),ue=y.getX(X),j=y.getY(X),J=y.getZ(X),oe=re*_,Le=ce*A,ge=he*x;n.push(R+h.x*oe+f.x*Le+u.x*ge,C+h.y*oe+f.y*Le+u.y*ge,N+h.z*oe+f.z*Le+u.z*ge),s.push(h.x*ue+f.x*j+u.x*J,h.y*ue+f.y*j+u.y*J,h.z*ue+f.z*j+u.z*J),r.push(p.r,p.g,p.b),a.push(I+D*(Math.abs(ue)>.5?he:re),W+O*(Math.abs(j)>.5?he:ce))}const q=T.index.array;for(let X=0;X<q.length;X++)o.push(k+q[X])}function b(d,v,_,x,S,w,E,T=!1){x>S&&x>w?g([d-x/2,v,_],[d+x/2,v,_],w,S,E,T):w>S?g([d,v,_-w/2],[d,v,_+w/2],x,S,E,T):g([d,v-S/2,_],[d,v+S/2,_],x,w,E,T)}function m(d){const v=new ot,_=(S,w,E=3)=>v.setAttribute(S,new Ye(w,E));_("position",n),_("normal",s),_("color",r),_("uv",a,2),v.setIndex(o),v.computeBoundingSphere();const x=new ft(v,e);x.name=d,x.castShadow=x.receiveShadow=!0,t.add(x),n.length=s.length=r.length=a.length=o.length=0}return{beam:g,block:b,flush:m}}function T_(i){const e=new Xn;e.position.x=30,e.name="C & W / Mercy Creek viaduct",i.add(e);let t=1889;function n(){return t=Math.imul(t,1664525)+1013904223>>>0,t/4294967296}const s=S_(n),r=new $t({map:s,bumpMap:s,bumpScale:.007,vertexColors:!0,roughness:.84});r.onBeforeCompile=T=>{T.fragmentShader=T.fragmentShader.replace("#include <roughnessmap_fragment>",`
        float ironMask=step(.5,vMapUv.y);
        float oxide=smoothstep(.093,.32,sampledDiffuseColor.r-sampledDiffuseColor.b);
        float roughnessFactor=clamp(roughness-(.226-.245*oxide)*ironMask+.14*(.66-sampledDiffuseColor.g),.208,.97);
      `).replace("#include <metalnessmap_fragment>","float metalnessFactor=ironMask*(.581-.415*oxide);")};const{beam:a,block:o,flush:l}=E_(n,r,e),c=[],h=[-1,1],f=4340018,u=6837833,p=3485483,g=9986116,b=9004356,m=5653044,d=14927507,v=w_(),_=T=>(Math.abs(T)<=25?3:Vt(30,T))+.155;for(const T of[-23,-16,-5,5,16,23]){for(const M of h){for(let y=0;y<4;y++)o(M*3,-.93+y*.46,T,1.48-y*.09,.445,1.43-y*.08,8943969);o(M*3,.84,T,1.45,.29,1.48,11837571),a([M*3,.95,T],[M*2.7,2.47,T],.46,.48,m,!0),a([M*3,.95,T],[M*1,2.47,T],.29,.34,b,!0);for(const y of h)a([M*3,.96,T],[M*2.86,2.38,T+y*1.8],.25,.23,m,!0)}o(0,2.21,T,7.66,.35,.56,m,!0)}for(const T of[-3.35,-2.75,-.765,.765,2.75,3.35])o(T,2.59,0,.33,.44,50,m,!0);o(0,2.91,0,7.18,.205,50,2958366,!0);for(let T=0;T<180;T++){const M=(T+.5)*50/180-25,y=[8676169,10782830,10322015,10781538,9074018][Math.floor(n()*5)];if(o(0,2.972+n()*.007,M,7.42+n()*.09,.15,.267,y,!0),T%3===0)for(const A of h)o(1.02*A,3.055,M,.064,.019,.064,p),o(3.12*A,3.055,M,.064,.019,.064,p)}for(const T of h){const M=3.57*T;c.push([30+M-.17,30+M+.17,-24.8,24.8,2.1]),o(M,2.88,0,.32,.71,50,f),o(M,3.25,0,.41,.075,50,g),o(M,2.52,0,.41,.075,50,u);for(const R of[3.56,4.12])o(M-.11*T,R,0,.115,.122,49.6,b,!0);for(let R=0;R<=40;R++){const C=R*1.235-24.7;o(M-.11*T,3.64,C,.098,1.05,.098,m,!0),R%4===0&&(o(M-.11*T,3.39,C,.17,.21,.19,f),o(M-.11*T,4.11,C,.156,.148,.097,f),a([M-.19*T,4.12,C],[M-.22*T,4.12,C],.044,.044,g,!1,!0))}const y=R=>10.98-1.49*(R/20)**2;for(let R=0;R<=8;R++){const C=R*5-20,N=y(C);o(M,(N+3.06)/2,C,.18,N-3.06,.27,f);for(const k of h)o(M+k*.102,(N+3.06)/2,C,.054,N-3.06,.33,u);if(R<8){const k=y(C+5);a([M,N,C],[M,k,C+5],.235,.37,u),a([M,N+.185,C],[M,k+.185,C+5],.39,.059,g),a([M,N-.2,C],[M,k-.2,C+5],.38,.063,f);for(const D of h){const O=R<4?C:C+5,I=R<4?C+5:C,W=M+D*.103;a([W,y(O),O],[W,3.08,I],.063,.178,u)}Math.abs(C+2.5)<8&&a([M,3.16,C],[M,k,C+5],.048,.063,p),a([M,N,C],[-M,k,C+5],.058,.06,f)}for(const k of[3.13,N])for(const D of h){o(M+D*.15,k,C,.05,.65,.61,f);for(const O of h)for(const I of h)a([M+D*.174,k+.204*O,C+.216*I],[M+D*.209,k+.204*O,C+.216*I],.072,.072,g,!1,!0)}if(T===1){o(0,N,C,7.21,.23,.22,f);for(const k of h)a([3.57*k,N-1.49,C],[1.96*k,N,C],.138,.17,u)}}a([M,3.12,-24.7],[M,y(-20),-20],.32,.34,u),a([M,3.12,24.7],[M,y(20),20],.32,.34,u),o(0,9.52,T*20,5.76,.97,.34,f);const A=new ft(new $n(5.6,.875),v);A.position.set(0,9.52,T*20.18),A.rotation.y=T===1?0:Math.PI,e.add(A)}l("Parker truss, decking and trestle");for(let T=-300;T<260;T+=35){const M=T+35;for(let y=T;y<M;y+=1){const A=_(y),R=_(y+1),C=(A+R)*.5,N=Math.abs(y)<220;Math.abs(y+.5)>25&&o(0,C-.19,y+.5,2.61+n()*.11,.19,.231,m,!0);for(const k of h){const D=.765*k;a([D,A-.055,y],[D,R-.055,y+1],.089,.11,9799033),N&&(a([D,A-.119,y],[D,R-.119,y+1],.167,.046,f),o(D,C-.099,y+.5,.27,.043,.21,f),o(D+k*.097,C-.064,y+.5,.052,.07,.053,p))}}l("Track "+T)}const x=[];let S;for(let T=-280;T<260;T+=28){if(Math.abs(T)<25)continue;const M=5.3,y=Vt(30+M,T),A=y+6.75+n()*.4;a([M,y-.5,T],[M,A+.29,T],.212,.212,m,!0,!0),o(M,A-.17,T,2.13,.143,.14,b,!0);for(const R of h)a([M,A-.86,T],[M+.68*R,A-.17,T],.06,.06,f);c.push([M+29.86,M+30.14,T-.14,T+.14,7]);for(const R of[-.9,-.42,.9]){const C=M+R;if(o(C,A-.015,T,.075,.25,.075,p),o(C,A+.07,T,.132,.103,.132,4618094),S){const N=S,k=D=>[C,Wn.lerp(N.top,A,D)+.08-.069*(T-N.z)*D*(1-D),Wn.lerp(N.z,T,D)];for(let D=0;D<12;D++)x.push(...k(D/12),...k((D+1)/12))}}S={top:A,z:T}}const w=new ot;w.setAttribute("position",new Ye(x,3)),e.add(new Jl(w,new Kl({color:2694422,transparent:!0,opacity:.59})));for(const T of h){const M=T*29,y=_(M)-.155,A=T*3.2;o(A,y+1.91,M,.14,4.3,.14,m,!0);for(const R of h)a([A-R*.95,y+2.89,M+.1*R],[A+R*.95,y+3.97,M+.1*R],.067,.224,d,!0);o(A,y+3.45,M,.25,.25,.32,9843740);for(const R of h)for(const C of h)a([A+R*C*.72,y+3.43+C*.41,M+.1*R],[A+R*C*.85,y+3.43+C*.483,M+.1*R],.079,.226,u);c.push([A+29.91,A+30.09,M-.09,M+.09,4])}l("Telegraph line and crossing signs");const E=M_(i,_);return{blocks:c,update(T,{time:M,wet:y=0}){r.color.setScalar(1-.31*y),r.roughness=.84-y*.47,E.update(M,y)}}}function A_(i,{clock:e,wet:t,grain:n}){const s=sn(7041),r=7800,a=new Float32Array(6*r);for(let b=0;b<a.length;b+=6){const m=s()*42,d=s()*19,v=s()*42;a.set([m,d,v,m,d,v],b)}const o=new ot;o.setAttribute("position",new Rt(a,3));const l=new Jl(o,new an({transparent:!0,depthWrite:!1,uniforms:{clock:e,wet:t},vertexShader:`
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
    `}));l.frustumCulled=!1,l.renderOrder=5,i.add(l);const c=60,h=new ot,f=new Rt(new Float32Array(c*c*3*3),3);h.setAttribute("position",f);const u=new Zl(h,new an({transparent:!0,depthWrite:!1,uniforms:{clock:e,wet:t,grain:n},vertexShader:`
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
    `}));u.frustumCulled=!1,u.renderOrder=4,i.add(u);let p,g;return b=>{if(l.visible=u.visible=b.wet>.052,!u.visible)return;const m=Math.round(b.x*2.1/10)*10,d=Math.round(b.z*2.1/10)*10;if(m===p&&d===g)return;p=m,g=d;let v=0;for(let _=p-c/2;_<p+c/2;_++)for(let x=g-c/2;x<g+c/2;x++){const S=(_+.5)/2.1,w=(x+.5)/2.1;if(w>98&&w<178&&Math.abs(S)>6.2&&Math.abs(S)<21||w<-178&&w>-194&&S>-21&&S<9)continue;const E=Math.max(0,dt(S,w));for(let T=0;T<3;T++)f.setXYZ(v++,_,E,x)}h.setDrawRange(0,v),f.needsUpdate=!0}}function R_(i){const e=new tn,t=new Vi,n=new F(0,1,0),s=new F,r=new lt,a=()=>new Pi(1,1,{type:Zi,minFilter:fn,magFilter:zt,generateMipmaps:!0}),o=a(),l=a(),c={shopfront:{value:l.texture},shopProjection:{value:new We},shopSide:{value:new Re}},h={mirror:{value:o.texture},mirrorView:{value:new We},planeLevel:{value:new Re}};function f(g){g.traverse(b=>{b.isMesh&&b.geometry.attributes.soil&&b.layers.enable(2),(b.isLight||b.isMesh&&!b.material.transparent&&!b.material.userData.glazing&&!b.geometry.attributes.species&&!b.geometry.attributes.comb&&!b.geometry.attributes.bed&&!b.geometry.attributes.soil)&&b.layers.enable(1)})}function u(g,b,m,d,v,_){e.layers.set(1),m===l&&e.layers.enable(2),m.setSize(Math.ceil(i.domElement.width/_),Math.ceil(i.domElement.height/_));const x=n.dot(b.position)+v;e.position.copy(b.position).addScaledVector(n,-2*x),e.up.set(0,1,0).applyQuaternion(b.quaternion).reflect(n),s.set(0,0,-1).applyQuaternion(b.quaternion).reflect(n).add(e.position),e.lookAt(s),e.updateMatrixWorld(),e.projectionMatrix.copy(b.projectionMatrix),d.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),t.set(n,v+(m===l?-.103:.028)).applyMatrix4(e.matrixWorldInverse);const S=t.normal,w=e.projectionMatrix.elements;r.set(Math.sign(S.x)/w[0],Math.sign(S.y)/w[5],-1,(1+w[10])/w[14]);const E=S.x*r.x+S.y*r.y-S.z+t.constant*r.w;if(E<.001)return!1;const T=2/E;w[2]=S.x*T,w[6]=S.y*T,w[10]=1+S.z*T,w[14]=t.constant*T,e.projectionMatrixInverse.copy(e.projectionMatrix).invert();const M=i.shadowMap.autoUpdate;i.shadowMap.autoUpdate=!1;try{i.setRenderTarget(m),i.render(g,e)}finally{i.shadowMap.autoUpdate=M,i.setRenderTarget(null)}return!0}function p(g,b,m,d){const v=h.planeLevel.value,_=Math.abs(b.position.z),x=m.wet>.24&&(m.z>76&&m.z<195||m.z<-141&&m.z>-219),S=x?2:0,w=x?ut(.24,.75,m.wet):1-ut(19,32,_);v.set(S,0);const E=c.shopSide.value;if(E.set(0,0),d===0||!i.shadowMap.enabled)return!1;if(d===2&&m.z>85&&m.z<194){b.getWorldDirection(s);const T=Math.sign(s.x),M=8.86-T*b.position.x,y=ut(.27,.59,Math.abs(s.x))*(1-ut(11,16,M));n.set(-T,0,0),y>.002&&M>.21&&u(g,b,l,c.shopProjection.value,8.86,3.25)&&E.set(T,y)}return!w||b.position.y<=S+.09||(n.set(0,1,0),!u(g,b,o,h.mirrorView.value,-S,d===2?2.5:4))?!1:(v.y=w,!0)}return{uniforms:h,glass:c,paint:p,include:f}}const C_=`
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
`,{sin:$s,cos:P_,abs:L_,min:D_}=Math,su=sn(1894);function fd(i,e,t=2){const n=new Di(i,e,e);return n.wrapS=n.wrapT=Un,n.generateMipmaps=!0,n.magFilter=zt,n.minFilter=fn,n.anisotropy=t,n.needsUpdate=!0,n}function I_(){const e=new Uint8Array(1048576),t=new Float32Array(512*512);for(let n=4;n<=512;n*=2){const s=Float32Array.from({length:n*n},()=>su()-.5),r=.95*Math.pow(4/n,.49);for(let a=0;a<512;a++)for(let o=0;o<512;o++){const l=o*n/512,c=a*n/512,h=l|0,f=c|0,u=(h+1)%n,p=(f+1)%n,g=ut(0,1,l-h),b=ut(0,1,c-f);t[o+a*512]+=r*Tt(Tt(s[h+f*n],s[u+f*n],g),Tt(s[h+p*n],s[u+p*n],g),b)}}for(let n=0;n<t.length;n++){const s=n&511,r=n>>9;e[n*4]=255*gt(.5+t[n]*.73),e[n*4+1]=255*su(),e[n*4+2]=255*gt(.5+2.5*(t[(s+1&511)+r*512]-t[(s-1&511)+r*512])),e[n*4+3]=255*gt(.5+2.5*(t[s+(r+1&511)*512]-t[s+(r-1&511)*512]))}return fd(e,512)}function U_(){const e=sn(22867),t=new Float32Array(512*512),n=new Float32Array(512*512),s=new Uint8Array(512*512*4),r=(a,o)=>(a&511)+(o&511)*512;for(let a=0;a<n.length;a++){const o=e();n[a]=o*.14,t[a]=.21+.52*o}for(let a=0;a<7300;a++){const o=e()*512,l=e()*512,c=e()*6.28,h=P_(c),f=$s(c),u=a<160,p=u?7+e()*13:1.4+8*e()**5,g=u?.45+e()*.78:p*(.38+.61*e()),b=u?.13:.17+p*.21,m=u?.46+.5*e():.2+.71*e(),d=.035+e()*.16;for(let v=Math.floor(l-p-1);v<=l+p+1;v++)for(let _=Math.floor(o-p-1);_<=o+p+1;_++){const x=_-o,S=v-l,w=(x*h-S*f)/p,E=(x*f+S*h)/g,T=u?w*w+(E+w*w*.7)**2:w*w+E*E+d*($s(w*7)+$s(E*3)+e()*.46);if(T>1.35)continue;const M=r(_,v);if(T>=1){t[M]*=.77;continue}const y=Math.sqrt(1-T);n[M]=y*b+.11*e(),t[M]=m*(.63+.37*y)+.13*(e()-.5)}}for(let a=0;a<n.length;a++){const o=a&511,l=a>>9;s[a*4]=255*gt(t[a]),s[a*4+1]=255*gt(.5+(n[r(o-1,l)]-n[r(o+1,l)])*.67),s[a*4+2]=255*gt(.5+(n[r(o,l-1)]-n[r(o,l+1)])*.67),s[a*4+3]=255*gt(n[a]*.55)}return fd(s,512,6)}const ud=`
 #include <lights_fragment_end>
 float sunlight=1.;
 #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
   sunlight=clamp(directLight.color.r/max(.0001,directionalLight.color.r),0.,1.);
   reflectedLight.indirectDiffuse*=mix(mix(vec3(.52,.63,.72),vec3(.84),wet),vec3(1.),sunlight);
 #endif
`,dd=C_+`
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
`;function N_(i,e){const t=new $t({roughness:.94});t.onBeforeCompile=o=>{Object.assign(o.uniforms,e),o.vertexShader=`attribute vec2 soil; varying vec2 vSoil; varying vec3 vP;
`+o.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vP=position;vSoil=soil;`),o.fragmentShader=dd+`uniform sampler2D meadowShade; uniform vec2 meadowCenter; varying vec2 vSoil; varying vec3 vP;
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
  `).replace("#include <lights_fragment_end>",ud).replace("#include <opaque_fragment>",`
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
  `)};const n=[-550,-128,-49,49,128,550],s=[-550,-228,-18,18,210,550],r=[6.5,1.95,.43,1.95,6.5],a=[6,.88,.32,.88,6];for(let o=0;o<5;o++)for(let l=0;l<5;l++){const c=n[o+1]-n[o],h=s[l+1]-s[l],f=Math.ceil(c/r[o]),u=Math.ceil(h/a[l]),p=new $n(c,h,f,u);p.rotateX(-Math.PI/2),p.translate(n[o]+c/2,0,s[l]+h/2);const g=p.attributes.position,b=new Float32Array(g.count*2);for(let v=0;v<g.count;v++){const _=g.getX(v),x=g.getZ(v);g.setY(v,Vt(_,x)),b[2*v]=D_(14,ri(_,x)),b[2*v+1]=L_(x-In(_))}p.setAttribute("soil",new Rt(b,2)),p.computeVertexNormals();const m=p.attributes.normal;for(let v=0;v<g.count;v++){if(v>f&&v<g.count-f-1&&v%(f+1)!==0&&v%(f+1)!==f)continue;const _=g.getX(v),x=g.getZ(v);m.setXYZ(v,Vt(_-.25,x)-Vt(_+.25,x),.5,Vt(_,x-.25)-Vt(_,x+.25))}p.normalizeNormals();const d=new ft(p,t);d.receiveShadow=!0,i.add(d)}}function k_(i,e){const t=new $n(920,11.3,1380,25);t.rotateX(-Math.PI/2);const n=t.attributes.position,s=[];for(let o=0;o<n.count;o++){const l=n.getX(o),c=n.getZ(o)+In(l);n.setZ(o,c),s.push(Vt(l,c))}t.setAttribute("bed",new Ye(s,1));const r=new $t({color:16777215,roughness:.225,metalness:.04});r.onBeforeCompile=o=>{Object.assign(o.uniforms,e),o.vertexShader=`attribute float bed; varying float depth; varying vec3 wp; uniform float clock;
`+o.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
   transformed.y+=.013*sin(position.x*2.2-clock*2.+position.z)*sin(position.z*3.+clock);
   wp=transformed;depth=-bed+transformed.y;`),o.fragmentShader=dd+`varying vec3 wp; varying float depth;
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
   `).replace("#include <normal_fragment_maps>","normal=normalize(mat3(viewMatrix)*wave);").replace("#include <lights_fragment_end>",ud).replace("#include <opaque_fragment>",`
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
   `)};const a=new ft(t,r);a.receiveShadow=!0,i.add(a)}function F_(i){const e=new $t({color:3151880,roughness:1,transparent:!0,polygonOffset:!0,polygonOffsetFactor:-2,depthWrite:!1}),t=[];for(let c=0;c<55;c++){const h=-14-c*.89,f=-1+(h+12)*.39+.18*$s(c*.28)+(c%2===0?.29:-.29),u=new fo(.108,.032,5,14,c%4===0?3.5:4.65);u.rotateX(-Math.PI/2),u.rotateY(-.36),u.scale(.84,.48,1.25);const p=u.attributes.position;for(let g=0;g<p.count;g++)p.setY(g,p.getY(g)+Vt(f+p.getX(g),h+p.getZ(g))+.041);u.translate(f,0,h),t.push(u)}i.add(new ft(Hf(t),e));const n=new $t({color:6901820}),s=new $t({color:5192233}),r=[];for(let c=0;c<9;c++){const h=-22-c*.75,f=-62-c*2.4,u=Vt(h,f);if(r.push(new Kn(.132,1.55,.14).translate(h,u+.64,f)),!!c)for(const p of[.54,1.14]){const g=new F(h,u+p,f),b=new F(h+.75,Vt(h+.75,f+2.4)+p,f+2.4),m=new rh(new ih(b,b.clone().lerp(g,.5).add(new F(0,-.21,0)),g),8,.015,4);i.add(new ft(m,s))}}const a=new ft(Hf(r),n);a.castShadow=!0,i.add(a);const o=new $n(.6,1,14,22),l=new ft(o,new $t({side:Ot,color:10363929,roughness:.83}));return l.position.set(-22,Vt(-22,-62)+.75,-62.37),i.add(l),(c,h)=>{e.opacity=1-h;const f=o.attributes.position;for(let u=0;u<f.count;u++)f.setZ(u,$s(f.getX(u)*23+c*2)*.06+(.5-f.getY(u))*(.38+.23*$s(c*3+f.getY(u)*6)));f.needsUpdate=!0,o.computeVertexNormals()}}function O_(i,e){const t={...e,clock:{value:0},wet:{value:0},grain:{value:I_()},sediment:{value:U_()},impacts:{value:[]},lips:{value:new F}};N_(i,t),k_(i,t);const n=F_(i),s=A_(i,t);return(r,a,{muzzle:o,impacts:l})=>{t.clock.value=a.time,t.wet.value=a.wet,t.impacts.value=l;const c=t.lips.value;o&&o.y<.056?c.set(o.x,o.z,1-ut(.003,.056,o.y)):c.z*=Math.exp(-r*4),n(a.time,a.fade),s(a)}}const Ri=new F(.78,.346,-.49).normalize(),pd=new F().crossVectors(new F(0,1,0),Ri).normalize(),z_=new F().crossVectors(Ri,pd),wr=new F;function B_(i){const n=new Uint16Array(131072),{sin:s,cos:r,exp:a,max:o,pow:l}=Math;for(let u=0;u<128;u++){const p=((u+.5)/128-.5)*Math.PI,g=s(p),b=r(p);for(let m=0;m<256;m++){const d=((m+.5)/256-.5)*Math.PI*2,v=b*r(d),_=b*s(d),x=o(0,v*Ri.x+g*Ri.y+_*Ri.z),S=a(-o(0,g)*5),w=.47*l(x,6)+2.7*l(x,80),E=.083+.04*s(8*d)+.012*s(29*d)+.029*r(22*d),T=.68+.19*r(2*d)+.09*s(17*d);let M=[.22+.78*S+w,.43+.49*S+.71*w,.79+.15*S+.38*w];g<E&&(M=g>-.04?[.048,.054,.051]:[.168*T,.121*T,.078*T]);const y=4*(u*256+m);for(let A=0;A<3;A++)n[y+A]=Vh.toHalfFloat(M[A]);n[y+3]=Vh.toHalfFloat(1)}}const c=new Di(n,256,128,bn,Zi);c.mapping=ja,c.colorSpace=rn,c.needsUpdate=!0;const h=new dl(i),f=h.fromEquirectangular(c);return h.dispose(),c.dispose(),f}const H_=`
  uniform vec3 weatherClock;
  uniform vec3 solarAxis;
  uniform sampler2D canopy;
`,V_=`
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
`,G_=`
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
`,no=tt.lights_fragment_begin,hh=no.indexOf("#if ( NUM_DIR_LIGHTS > 0 )"),md=no.indexOf("#if ( NUM_RECT_AREA_LIGHTS > 0 )",hh);if(hh<0||md<0)throw new Error("Unexpected Three.js light shader layout");const W_=no.slice(0,hh)+G_+no.slice(md),X_=`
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
`;function j_(i,e,t){if(!i||!(i.isMeshStandardMaterial||i.isMeshLambertMaterial)||i.userData.prairieSun)return;i.userData.prairieSun=!0;const n=i.onBeforeCompile,s=i.customProgramCacheKey();i.onBeforeCompile=function(r,a){n.call(this,r,a),Object.assign(r.uniforms,{weatherClock:e,solarAxis:{value:Ri},canopy:t}),r.fragmentShader=H_+r.fragmentShader.replace("#include <shadowmap_pars_fragment>",`#include <shadowmap_pars_fragment>
`+V_).replace("#include <lights_fragment_begin>",W_).replace("#include <fog_fragment>","").replace("#include <tonemapping_fragment>",X_+`
#include <tonemapping_fragment>`)},i.customProgramCacheKey=()=>s+" / nested shadows",i.needsUpdate=!0}function ru(i,e,t,n){const s=new qu(16769454,0);s.castShadow=!0;const r=e/2,a=s.shadow;Object.assign(a.camera,{left:-r,right:r,top:r,bottom:-r,near:.5,far:210}),a.camera.updateProjectionMatrix(),a.bias=t,a.normalBias=n,i.add(s,s.target);function o(c,h,f){const u=e/a.mapSize.x;wr.set(c,h,f);for(const p of[pd,z_]){const g=wr.dot(p);wr.addScaledVector(p,Math.round(g/u)*u-g)}s.target.position.copy(wr),s.position.copy(wr).addScaledVector(Ri,104)}function l(c){c!==a.mapSize.x&&(a.mapSize.set(c,c),a.map?.dispose(),a.map=null)}return{lamp:s,follow:o,resize:l}}function q_(i,e,t){const n=new o0(13033471,13211760,1.27),s=ru(i,16,-29e-6,.007),r=ru(i,117,-14e-5,.036),a=new Ce,o=new Ce,l=new Ce(10532547),c=new Ce(7503495),h=s.lamp,f={value:new F};i.add(n);const u=e.extensions.has("EXT_color_buffer_float");u&&(i.environment=B_(e).texture);function p(m){m.traverse(d=>{d.material&&j_(d.material,f,t)})}function g(m){const d=e.capabilities.maxTextureSize;s.resize(Math.min(d,[1024,1536,2048][m])),r.resize(Math.min(d,[1536,2048,3072][m]))}function b(m,d,v,{wet:_,time:x,ending:S}){f.value.set(x,_,S==="law"?-1:S?1:0),s.follow(m,d+1.29,v),r.follow(m,d+1.29,v),h.color.setHex(S?16772039:16768425).lerp(l,_*.88),h.intensity=4.85-3.81*_,a.setHex(S?14741247:13033727).lerp(l,_*.65),o.setHex(12489846).lerp(c,_*.88),n.color.copy(a),n.groundColor.copy(o),n.intensity=(u?1.05:1.61)+.315*_,i.environmentIntensity=.43+.22*_,i.fog.color.setHex(15190176).lerp(l,_),i.fog.density=.0035+.0026*_,e.toneMappingExposure=1.04+_*.22}return{illuminate:p,update:b,setQuality:g,near:h.shadow,far:r.lamp.shadow,hdr:u}}const gd=Math.PI*2,Y_=`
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
}`;function K_(i,e){const t=new an({uniforms:e,side:dn,depthWrite:!1,vertexShader:`
    varying vec3 ray;
    void main() {
      ray = position;
      vec4 projected = projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
      gl_Position = projected.xyww;
    }`,fragmentShader:Y_}),n=new ft(new Kn(2,2,2),t);n.name="Prairie squall",n.frustumCulled=!1,n.renderOrder=999,i.add(n)}function $_(){const i=sn(87109),e=Float32Array.from({length:4096},()=>i()*2-1);function t(f){const u=Math.floor(f),p=f-u;return e[u&4095]+(e[u+1&4095]-e[u&4095])*p*p*(3-2*p)}function n(f,u){let p=0;for(let g=0;g<5;g++){const b=Math.floor(f),m=Math.floor(u),d=f-b,v=u-m,_=b+47*m;p+=((e[_&4095]*(1-d)+e[_+1&4095]*d)*(1-v)+(e[_+47&4095]*(1-d)+e[_+48&4095]*d)*v)*.55**g;const x=f*1.72+u*1.12;u=u*1.72-f*1.12,f=x}return p}const s=[],r=[],a=[];function o(f,u,p){const g=s.length/3;for(let b=0;b<f;b++){const m=b/f,d=(_,x=0)=>t(m*_%_+x)*(1-m)+t(m*_-_+x)*m,v=p(gd*m,d);for(let _=0;_<=u;_++){const[x,S,w,E]=v(_/u,_);if(s.push(x,S,w),a.push(E),_===u)continue;const T=g+b*(u+1)+_,M=g+(b+1)%f*(u+1)+_;r.push(T,T+1,M,M,T+1,M+1)}}}for(let f=0;f<3;f++){const u=[255,473,817][f],p=[350,550,806][f],g=[7,8,5][f];o([950,975,845][f],g,(b,m)=>{const d=Math.cos(b),v=Math.sin(b),_=(Math.abs(d/u)**6+Math.abs(v/p)**6)**(-1/6),x=f*390,S=m(64,x)+.54*m(139,x)+.22*m(330,x),w=m(13,x)+.45*m(28,x)+.31*S,E=[53,88,157][f]*(1+.49*w+.085*m(251,x)+.029*m(512,x)),T=26*m(17,x)+18*S+5*m(236,x),M=Math.max(27,E);return(y,A)=>{const R=_+T*.33+y*(145+f*98),C=n(d*R*.039,v*R*.039),N=-15+(M+15)*y+C*(5+f*2)+4*m(317,x+A);return[R*d,N,R*v,f===0?-.5:f===1?.1:-1]}})}function l(f,u,p,g,b,m){o(p>30?128:57,14,(d,v)=>{const _=Math.cos(d),x=Math.sin(d),S=Math.sign(_)*Math.pow(Math.abs(_),.72),w=Math.sign(x)*Math.pow(Math.abs(x),.72),E=.11*v(9,m)+.103*v(21,m)+.045*v(39,m),T=b+6*v(6,m)+4*v(31,m)+1.2*v(69,m),M=Math.max(0,-v(15,m)-.31);return(y,A)=>{const R=(T+11)*y-11,C=R/b,N=Math.max(0,.67-C),D=(1+N*N*2.4+(1-C)*.19-.43*M+E+.061*t(R*.13+m)+.037*t(R*.49)+.049*v(44,A))*(A===14?.93:1);return[f+p*D*S,R,u+g*D*w,.85+E-.55*M]}})}[[362,-375,71,38,122],[352,-322,26,20,111],[357,-295,11,13,129],[317,-366,16,30,95],[326,-309,23,32,86],[327,-286,9,23,79],[402,-188,17,11,92],[416,-137,45,28,111],[403,-98,34,14,91],[384,-121,26,27,91],[395,-164,17,19,81],[378,-174,9,14,73],[427,85,55,41,102],[427,138,17,20,75],[415,247,28,22,84],[216,481,77,41,105],[156,467,24,25,119],[-119,484,63,48,85],[-308,410,31,22,125],[-399,150,58,32,104],[-389,90,12,16,101],[-390,-201,41,69,79],[-379,-277,11,14,102],[-349,-381,41,15,92],[-164,-479,48,44,96],[-89,-456,15,18,110],[129,-510,51,38,98]].forEach((f,u)=>l(...f,u*117));const h=new ot;return h.setAttribute("position",new Ye(s,3)),h.setAttribute("rock",new Ye(a,1)),h.setIndex(r),h.computeVertexNormals(),h}function J_(i){return new an({uniforms:i,side:Ot,vertexShader:`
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
      }`})}function Z_(){const i=sn(10543),e=new Uint8Array(256*256*4);for(let n=0;n<e.length;n++)e[n]=i()*255;const t=new Di(e,256,256,bn);return t.wrapS=t.wrapT=Un,t.magFilter=zt,t.minFilter=fn,t.generateMipmaps=!0,t.needsUpdate=!0,t}function Q_(i){const e=sn(7009),t=Array.from({length:12},()=>[e()*18-9,e()*6-3,e()*21-10,e()*gd]),n=[];t.forEach((o,l)=>{const c=l*12;for(const h of[c,c+6])n.push(h,h+1,h+2,h+1,h+3,h+2,h+2,h+3,h+4,h,h+5,h+1)});const s=new ot,r=new Ye(new Float32Array(t.length*12*3),3);r.setUsage(Ka),s.setAttribute("position",r),s.setIndex(n);const a=new ft(s,new Ei({color:3614504,side:Ot}));return a.frustumCulled=!1,a.name="Reed swallows",i.add(a),(o,l)=>{const c=o*.117-.83,h=Math.cos(c),f=Math.sin(c);if(a.position.set(h*63,21+3*Math.sin(.6*c)-18*l,f*49),a.rotation.y=-c,a.visible=l<.98,!a.visible)return;let u=0;for(const[p,g,b,m]of t){const d=o*21+m,v=Math.max(0,Math.sin(o*1.7+m)),_=.068*Math.sin(d)*v+.057,x=.24*Math.sin(d-1)*v+.022,S=g+Math.cos(c*3+m);for(const w of[-1,1])r.setXYZ(u++,p,S,b+.175),r.setXYZ(u++,p+w*.036,S,b-.069),r.setXYZ(u++,p+w*.19,S+_,b+.135),r.setXYZ(u++,p+w*.21,S+_,b+.018),r.setXYZ(u++,p+w*.448,S+x,b-.107),r.setXYZ(u++,p+w*.061,S-.013,b-.264)}r.needsUpdate=!0}}function e2(i){const e={weather:{value:0},t:{value:0},morning:{value:0},sun:{value:Ri},transport:{value:null},rockNoise:{value:Z_()}},t=new ju().loadAsync("./sky.webp").then(r=>{r.wrapS=r.wrapT=Un,e.transport.value=r});K_(i,e);const n=new ft($_(),J_(e));n.name="Twin Buttes",i.add(n);const s=Q_(i);return{ready:t,cloud:e.transport,update(r,{time:a,wet:o,ending:l}){e.weather.value=o,e.t.value=a,e.morning.value=l?1:0,s(a,o)}}}const t2=`
varying vec2 frameUV;
void main(){
  frameUV=position.xy*.5+.5;
  gl_Position=vec4(position.xy,0.,1.);
}`,bd=`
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
`,au=bd+`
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
}`,n2=`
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
}`,ou=bd+`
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
}`;function La(i,e=!1,t=!1,n=1){const s=t?Jt:zt,r=new Pi(1,1,{count:n,minFilter:s,magFilter:s,type:Zi,depthBuffer:e,stencilBuffer:!1,generateMipmaps:!1});return e&&(r.depthTexture=new Ql(1,1,Ji),r.depthTexture.minFilter=r.depthTexture.magFilter=Jt),r.divisor=i,r}function i2(i,e,t){const n=La(1,!0),s=La(3,!1,!0),r=La(2,!1,!0,2);let a=r;const o=[2,4,8,16,32].map(E=>La(E)),l=new ot;l.setAttribute("position",new Ye([-1,-1,0,3,-1,0,-1,3,0],3));const c={beauty:{value:n.texture},zBuffer:{value:n.depthTexture},shading:{value:a.texture},reflected:{value:r.textures[1]},lightDepth:{value:null},sunMatrix:{value:new We},clipRange:{value:new Re(e.near,e.far)},pixel:{value:new Re},halfPixel:{value:new Re},tanFov:{value:new Re},sunlight:{value:new F},rainfall:{value:0},focus:{value:4.5},portrait:{value:0},photo:{value:0},morning:{value:0},eyeHeight:{value:0},vertical:{value:new F}};for(let E=1;E<5;E++)c["glow"+E]={value:o[E].texture};const h=(E,T,M={})=>new an({vertexShader:t2,fragmentShader:E,depthWrite:!1,depthTest:!1,uniforms:T,defines:M}),f=[null,h(au,c,{AO_SAMPLES:9,RAY_SAMPLES:9}),h(au,c,{AO_SAMPLES:16,RAY_SAMPLES:18,NEAR_BOUNCE:1})],u=[null,h(ou,c),h(ou,c,{NEAR_BOUNCE:1})],p=o.map((E,T)=>{const M=T?o[T-1]:n;return h(n2,{source:{value:M.texture},size:{value:new Re},prefilter:{value:T?0:1}})}),g=new ft(l,u[1]),b=new mo(-1,1,1,-1,0,1);g.frustumCulled=!1;const m=new Re;let d=0;const v={draws:0,triangles:0,pipeline:""};function _(E){d=t.hdr?E:0,t.setQuality(d),i.getDrawingBufferSize(m);const M=Math.min(d===2?4:2,i.capabilities.maxSamples);n.samples!==M&&(n.dispose(),n.samples=M);const y=d===2?r:s;a!==y&&(a.dispose(),a=y),c.shading.value=a.texture;for(const A of[n,a,...o])A.setSize(Math.ceil(m.x/A.divisor),Math.ceil(m.y/A.divisor)),d||A.dispose();c.pixel.value.set(1/n.width,1/n.height),c.halfPixel.value.set(1/a.width,1/a.height),p.forEach((A,R)=>{const C=R?o[R-1]:n;A.uniforms.size.value.set(1.18/C.width,1.18/C.height)}),v.pipeline=d?"HDR16F / "+M+"x MSAA / AO "+f[d].defines.AO_SAMPLES+" / shafts "+f[d].defines.RAY_SAMPLES+(d===2?" / screen bounce":"")+" / ACES":"Direct / ACES",v.shadows=[t.near.mapSize.x,t.far.mapSize.x],v.size=m.toArray()}function x(E,T){g.material=E,i.setRenderTarget(T),i.render(g,b)}function S(E,T,M,y,A){if(i.setRenderTarget(d?n:null),i.render(E,e),v.draws=i.info.render.calls,v.triangles=i.info.render.triangles,!!d){c.tanFov.value.set(1/e.projectionMatrix.elements[0],1/e.projectionMatrix.elements[5]),c.sunlight.value.copy(Ri).transformDirection(e.matrixWorldInverse),c.sunMatrix.value.multiplyMatrices(t.far.matrix,e.matrixWorld),c.vertical.value.set(0,1,0).transformDirection(e.matrixWorldInverse),c.lightDepth.value=t.far.map.texture,c.eyeHeight.value=e.position.y,c.rainfall.value=T.wet,c.morning.value=+!!T.ending,c.focus.value=M,c.portrait.value=y,c.photo.value=+!!A,x(f[d],a);for(let R=0;R<o.length;R++)x(p[R],o[R]);x(u[d],null)}}function w(E){i.setRenderTarget(d?n:null);try{i.compile(E,e)}finally{i.setRenderTarget(null)}}return{render:S,resize:_,prepare:w,stats:v}}function s2(i){const t=new Uint8Array(262144),n=Float32Array.from({length:256*256},i),s=(a,o,l)=>{const c=Math.floor(a),h=Math.floor(o),f=l-1,u=a-c,p=o-h,g=(b,m)=>n[(b&f)+(m&f)*256];return(1-p)*((1-u)*g(c,h)+u*g(c+1,h))+p*((1-u)*g(c,h+1)+u*g(c+1,h+1))};for(let a=0;a<256;a++)for(let o=0;o<256;o++){const l=4*(o+a*256),c=s(o/32,a/32,8),h=s(o/8,a/8,32),f=Math.cos(a*Math.PI/8+c*5+h*1.8);t.set([255*c,255*h,255*i(),127+126*f],l)}const r=new Di(t,256,256);return r.wrapS=r.wrapT=Un,r.generateMipmaps=!0,r.minFilter=fn,r.magFilter=zt,r.needsUpdate=!0,r}function r2(i,e){const t=new $t({vertexColors:!0});return t.customProgramCacheKey=()=>"bank stone",t.onBeforeCompile=n=>{n.uniforms.sandGrain={value:i},n.uniforms.outdoors=e,n.vertexShader=`varying vec3 strata,stoneAxis;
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
    `)},t}function a2(i){const e=document.createElement("canvas");e.width=e.height=256;const t=e.getContext("2d");t.lineCap="round";const n=(r,a,o,l,c)=>{const h=r+Math.sin(o)*l,f=a-Math.cos(o)*l;if(t.strokeStyle=c>2?"#61513a":"#887450",t.lineWidth=1.2+c*1.2,t.beginPath(),t.moveTo(r,a),t.lineTo(h,f),t.stroke(),c){n(h,f,o*.74+i()*.45-.225,l*.74,c-1);for(const u of[-1,1]){const p=.45+i()*.45;n(r+(h-r)*p,a+(f-a)*p,o*.7+u*(.42+i()*.5),l*.73,c-1)}}if(c<2){const u=["#718065","#919770","#9ba986","#b6bb94","#c4c69c","#d2c187"];for(let p=0;p<13;p++){const g=o+i()*2.4-1.2,b=i()*12;t.fillStyle=u[Math.min(5,Math.max(0,Math.floor(i()*4+2-f/58)))],t.beginPath(),t.ellipse(h+Math.sin(g)*b,f-Math.cos(g)*b,1.3+i()*1.7,4+i()*6,g,0,2*Math.PI),t.fill()}}};n(128,258,0,74,4);const s=new Qi(e);return s.colorSpace=Pt,s.anisotropy=2,s}function cu(){const i=[],e=[],t=[],n=[];return{point(s,r,a,o,l,c,h){return e.push(o.r*l,o.g*l,o.b*l),t.push(c,h),i.push(s,r,a),i.length/3-1},tri(s,r,a){n.push(s,r,a)},build(s,r,a){const o=new ot;o.setAttribute("position",new Ye(i,3)),o.setAttribute("color",new Ye(e,3)),o.setAttribute("uv",new Ye(t,2)),o.setIndex(n),o.computeVertexNormals();const l=new ft(o,a);l.name=r,l.receiveShadow=!0,l.castShadow=!!a.isMeshStandardMaterial,s.add(l)}}}function o2(i,e){const t=sn(176378004),n=sn(39065),s=Math.PI*2,r=cu(),a=cu(),o=[10062197,8745828,11505774,7759192,9995897,11903366],l=[6379344,7563871,6446681,5854028,9075823],c=g=>g[Math.floor(t()*g.length)],h=86e3;let f=0;function u(g,b,m,d,v=!1){if(f>h||!v&&ms(g,b))return;const _=Vt(g,b)-.25*m,x=m>.42?8:m>.14?5:4,S=new Ce(c(d?l:o)),w=(.42+t()*.68)*m,E=(.46+t()*.51)*m,T=t()*.41-.2,M=t()*s,y=Math.cos(M),A=Math.sin(M),R=[],C=[],N=[],k=(O,I,W,q)=>r.point(g+O*y-W*A,_+I+T*O,b+O*A+W*y,S,q,O*.6+W*.12,I*.6+W*.29),D=k(.12*m,w,0,1.03);for(let O=0;O<x;O++){const I=(O+t()*.33)*s/x,W=.77+t()*.38,q=Math.cos(I)*W*m,X=Math.sin(I)*W*E,re=m>.4?Math.min(-m*.2,Vt(g+q*y-X*A,b+q*A+X*y)-_-T*q-.1):-m*.2;if(R.push(k(q,re,X,.27+t()*.15)),x>4){const ce=1+.17*(n()-.5);N.push(k(q*ce,w*(.31+n()*.18),X*ce,.475+.29*n()));const he=d?.74:1;C.push(k(q*(.51+t()*.43)*he,w*(.59+t()*.4),X*(.54+t()*.33)*he,.7+t()*.31))}}for(let O=0;O<x;O++){const I=(O+1)%x;x>4?(r.tri(R[O],N[O],R[I]),r.tri(R[I],N[O],N[I]),r.tri(N[O],C[O],N[I]),r.tri(N[I],C[O],C[I]),r.tri(C[O],D,C[I]),f+=5):(r.tri(R[O],D,R[I]),f++)}}function p(g,b,m){if(f>h||ms(g,b)||ri(g,b)<3.4||Math.abs(b-In(g))<6.1)return;const d=Vt(g,b)-m*.09,v=new Ce().setRGB(.68+t()*.38,.71+t()*.32,.62+t()*.29);for(let _=0;_<10;_++){const x=_*2.4+t()*.28,S=Math.cos(x),w=Math.sin(x),E=(.28+t()*.21)*m,T=(.72+t()*.44-_*.032)*m,M=m*(.06+.086*_),y=a.point(g-E*w,d,b+E*S,v,.26,0,0);a.point(g+E*w,d,b-E*S,v,.34,1,0),a.point(g+E*w+S*M,d+T,b-E*S+w*M,v,1,1,1),a.point(g-E*w+S*M,d+T,b+E*S+w*M,v,.91,0,1),a.tri(y,y+1,y+2),a.tri(y,y+2,y+3),f+=2}}for(let g=0;g<58;g++){const b=(g%2?-1:1)*(132+t()*41),m=t()*472-248;for(let d=0;d<6;d++)u(b+t()*9-4,m+t()*10,1+t()*4,!1)}for(let g=0;g<210;g++){const b=t()*260-130,m=t()*418-222;if(!(ms(b,m)||ri(b,m)<4)){for(let d=0;d<4;d++)p(b+t()*6,m+t()*6,.33+t()*.62);for(let d=0;d<3;d++)u(b+t()*2,m+t()*2,.06+t()*.42,!1)}}for(let g=0;g<223;g++){const b=t()*252-126,m=g%2?1:-1,d=3.45+t()*2.2;for(let v=0;v<12;v++){const _=b+t()*2.3,x=In(_)+m*(d+t()*1.16-.55);ri(_,x)>3.1&&u(_,x,v===0?.15+t()*.52:.043+.19*t()**3,d<5)}}for(let g=0;g<4200&&f<h;g++){const b=t()*160-80,m=t()*390-205;if(ms(b,m))continue;const d=ri(b,m);if(!(d<1.45||d>4.3))for(let v=0;v<9;v++)u(b+t()*1.08,m+t()*1.08,.024+t()**2*.087,!1)}for(const[g,b,m]of[[-9,197,9],[6,209,8],[12,193,7],[-39,-184,10],[-50,-195,9],[19,-182,6]])for(let d=0;d<m;d++){const v=g+(t()-.5)*13,_=b+(t()-.5)*10;u(v,_,.61+t()*1.83,!1);for(let x=0;x<5;x++)p(v+t()*4-2,_+t()*3,.26+t()*.94)}for(let g=0;g<84;g++){const b=g%3===0,m=b?-10+t()*3:(g%2?1:-1)*(4.2+t()*2),d=b?-178+t()*14:98+t()*79;for(let v=0;v<7;v++)u(m+t()*.55,d+t()*1.15,.027+t()**2*.1,b,!0)}r.build(i,"Scree and gravel",r2(s2(t),e)),a.build(i,"Silver sage",new uo({vertexColors:!0,map:a2(t),side:Ot,alphaTest:.37,alphaToCoverage:!0}))}const Tn=Math.PI*2;function or(i){let e=i|0;return()=>((e=Math.imul(e,1664525)+1013904223|0)>>>0)/4294967296}const un=(i,e,t)=>new F(i,e,t),Mi=(i,e,t)=>un(Math.cos(i)*t,e,Math.sin(i)*t);function c2(){const i=document.createElement("canvas");i.width=2048,i.height=1024;const e=i.getContext("2d"),t=or(84620);function n(a,o,l,c,h,f){e.strokeStyle=f,e.lineWidth=h,e.beginPath(),e.moveTo(a,o),e.lineTo(l,c),e.stroke()}function s(a,o,l,c,h,f){const u=h/(Math.hypot(l,c)||1);e.fillStyle=f,e.beginPath(),e.moveTo(a,o),e.quadraticCurveTo(a+l*.4-c*u,o+c*.4+l*u,a+l,o+c),e.quadraticCurveTo(a+l*.4+c*u,o+c*.4-l*u,a,o),e.fill()}for(let a=0;a<8;a++){if(e.save(),e.translate(a%4*512,Math.floor(a/4)*512),e.beginPath(),e.rect(5,5,502,502),e.clip(),a===0||a===1){const o=a?["#47552c","#728338","#91993d","#a7ac55","#b5bd64","#d2ca73"]:["#435331","#657337","#8a903b","#a4a549","#c2b756","#e0cf72"];if(a)for(let l=0;l<22;l++){let c=256,h=509;const f=(l-10.5)*19.4+(t()-.5)*27,u=(242+t()*216)*(1-.21*Math.abs(f)/230),p=6+18*t(),g=Tn*t(),b=Math.floor(t()*3);for(let m=1;m<=26;m++){const d=m/26,v=256+f*(1-(1-d)**4)+p*Math.sin(d*5+g)*d,_=509-d*u;n(c,h,v,_,2.2-d*1.56,"#626437");for(const x of[-1,1]){const S=11+t()*19;s(v,_,x*(4+t()*17),-S,2.2+t()*3.7,o[b+Math.floor(t()*4)])}c=v,h=_}}else{let l=function(c,h,f,u,p){const g=p/4,b=Math.min(484,Math.max(92,c+u*Math.sin(f))),m=Math.max(29,h-u*Math.cos(f));if(n(c,h,b,m,.6+5*g*g,p>2?"#50422a":"#656137"),p)for(let d=-1;d<=1;d++)l(b,m,.68*f+d*(.53+.59*t()),u*(.56+t()*.27),p-1);else{const d=Math.floor(t()*3);for(let v=0;v<23;v++){const _=t()*Tn,x=28*Math.sqrt(t()),S=b+Math.sin(_)*x,w=m+Math.cos(_)*x,E=8+t()*10,T=E*Math.sin(_),M=E*Math.cos(_);if(S>481||S<94||w<24||w>488)continue;const y=o[d+Math.floor(t()*4)];s(S,w,T,M,E*(.47+.35*t()),y),v<6&&n(S,w,S+.81*T,w+.81*M,.8,"#d2c985")}}};l(278,505,.015,125,4),l(282,450,-1.08,117,3),l(282,448,1.04,123,3)}}else if(a===2||a===3){let l=function(c,h,f,u,p,g){n(c,h,f,u,g,"#403b2f");for(let b=0;b<p;b++){const m=b/p,d=b%2*2-1,v=c+(f-c)*m,_=h+(u-h)*m,x=(.32+t()*.63)*(1-m*.76),S=v+d*x*(u-h)*.36+(f-c)*.2,w=_-d*x*(f-c)*.36+(u-h)*.16-8;n(v,_,S,w,g*.6,"#3e482f");for(let E=0;E<23;E++){const T=t(),M=Tn*t(),y=6+t()*(a===2?38:11);s(v+(S-v)*T,_+(w-_)*T,y*Math.sin(M),y*Math.cos(M)-7,a===2?11:5,o[Math.min(5,Math.floor(4*t()+2*T))])}}};const o=["#23362c","#2e4031","#3d4f38","#526244","#627146","#858355"];if(a===2)l(255,510,255,58,82,9);else for(let c=0;c<2;c++){e.save(),e.translate(c*256,0),e.scale(.5,1);const h=c?26:41,f=c?433:347,u=c?39:30,p=(c?-1:1)*13;for(let b=0;b<18;b++){const m=505-(505-h)*b/18;n(255+p*b/18,m,255+p*(b+1)/18,m-(505-h)/18-1,4+19*(1-b/18),"#433b32")}const g=or(59241+c);for(let b=0;b<63;b++){const m=(b+.5*g())/63,d=255+p*m,v=f-(f-h-10)*m,_=(.38+.61*g())*(18+88*Math.pow(1-m,.69));for(let x=0;x<11;x++){const S=x%2?1:-1,w=_*(.26+.78*g()),E=(g()-.51)*27;s(d-S*6,v+g()*7,S*w,E-7+c*w*.21,8+7*g(),o[Math.floor(g()*4)])}}for(let b=0;b<u;b++){const m=(b+t()*.5)/u,d=1-b%2*2,v=(c?206:221)*Math.pow(1-m,c?.77:.51),_=f-(f-h-8)*m,x=v*(.46+.48*t()),S=255+p*m,w=_+(c?31:-17)*(1-m)-t()*13;n(S,_,S+d*x,w,5-3*m,"#4a4031");for(let E=0;E<7;E++){const T=.23+E*.121,M=S+d*x*T,y=_+(w-_)*T,A=6+(11+22*t())*(1-m);n(M,y,M+d*A,y-A*.45,2,"#384625");for(let R=0;R<34;R++){const C=t()*Tn,N=(.55+t()*.52)*A,k=N*Math.sin(C),D=.52*N*Math.cos(C),O=Math.min(5,Math.floor(t()*3+1.36*T+1.44*m)),I=M+k+d*A*.67,W=y+D-A*.32;I<15||I>495||W<17||s(I,W,d*(6+10*t()),-3-t()*12,5+4*t(),o[O])}}}n(255+p,h+35,255+p,h-7,4,"#455239"),e.restore()}}else{const o=a===5,l=a===6,c=o?["#71732d","#919041","#adb25b","#c0af56"]:a===7?["#b59550","#ceb06e","#f3da9e","#c1a65a"]:["#94813a","#b19b46","#dcbb6d","#cbaa53"];for(let h=0;h<156;h++){const f=134+t()*244,u=(f-256)*.79+(t()-.5)*74,p=(.28+t()*.72)*(1-Math.abs(f-256)/265)*(l?254:430),g=f+u,b=512-p,m=e.createLinearGradient(0,510,0,b);m.addColorStop(0,o?"#473f25":"#705831"),m.addColorStop(1,c[Math.floor(t()*4)]),e.fillStyle=m,e.beginPath(),e.moveTo(f,512),e.quadraticCurveTo(f,b+25,g,b),e.quadraticCurveTo(f+(o?8:4.5),b+44,f+(o?8:4),512),e.fill()}for(let h=0;h<(o?5:l?21:a===4?11:17);h++){const f=128+t()*256,u=(f-256)*.46+(t()-.5)*52,p=82+t()*155+.56*Math.abs(f-256),g=f+u,b=c[Math.floor(t()*4)];if(n(f,508,g,p,2.18,l?"#7a8348":b),l)for(let m=0;m<4;m++){const d=g+t()*31-15,v=p+t()*18-12;n(g,p+9,d,v,1.7,"#7c8941");for(let _=0;_<6;_++){const x=Tn*_/6+.4*m;s(d,v,Math.cos(x)*8,Math.sin(x)*7,4,h%4?"#fff2cd":"#ffc249")}e.fillStyle="#c69035",e.beginPath(),e.arc(d,v,3.6,0,Tn),e.fill()}else if(o)n(g,p,g+u*.12,p-54,12,"#72502b");else{const m=u*.13+t()*22-11,d=37+t()*27,v=a===4?"#af9659":"#d3b570";n(g,p,g+m,p-d,1.83,v);for(let _=0;_<12;_++){const x=_/12,S=g+m*x,w=p-d*x,E=(1-_%2*2)*(6-3.7*x)+m*.17;s(S,w,E,-10,2.9,_%3===1?b:v),n(S+E,w-8,S+E*2.4,w-20-t()*12,.97,v)}}}}e.restore()}e.clearRect(0,0,57,512),e.fillStyle="#d8cbbf",e.fillRect(0,0,42,512);for(let a=0;a<320;a++){const o=t()*42,l=t()*520;n(o,l,o+t()*4-2,l+t()*60,.5+t()*.9,t()<.45?"#f3e8d7":"#948370")}const r=new Qi(i);return r.colorSpace=Pt,r.anisotropy=4,r}class fh{pos=[];normal=[];uv=[];colors=[];index=[];flex=[];point(e,t,n,s,r,a){this.pos.push(...e),this.normal.push(...t),this.colors.push(...n),this.uv.push(s,r),this.flex.push(a)}limb(e,t,n,s,r,a=4){const o=t.clone().sub(e).normalize(),l=Math.abs(o.y)>.85?un(1,0,0):un(0,1,0),c=o.clone().cross(l).normalize(),h=o.clone().cross(c).normalize(),f=this.pos.length/3;for(let u=0;u<a;u++){let p=Tn*u/a,g=c.clone().multiplyScalar(Math.cos(p)).addScaledVector(h,Math.sin(p));const b=new Ce("#766451").multiplyScalar(.6+r()*.81);this.point(e.clone().addScaledVector(g,n),g,b,u%2?.016:.002,.99,0),this.point(t.clone().addScaledVector(g,s),g,b,u%2?.016:.002,.51,0);const m=f+2*u,d=f+2*((u+1)%a);this.index.push(m,d,d+1,m,d+1,m+1)}}card(e,t,n,s,r,a,o,l){const c=this.pos.length/3,h=Mi(s,0,r*.5);for(let f of[0,1])for(let u of[-1,1]){const p=(f?n:t).clone().addScaledVector(h,u*(e>=4&&!f?.71:1)),g=o.clone().multiplyScalar(f?1:e>=4?.34:.57),b=e===0?.565+.424*u:e===3?3.25+.237*u:e%4+.5+.489*u;this.point(p,a,g,b/4,1-(Math.floor(e/4)+.99-f*.98)/2,f*l)}this.index.push(c,c+1,c+2,c+2,c+1,c+3)}bough(e,t,n,s,r,a,o,l){const c=e===1,h=c?3:2,f=Mi(s-1.57,0,1);for(let u=0;u<=h;u++){const p=u/h,g=4*p*(1-p),b=Mi(s+p*l,.05*l*p,r*(.39+.119*g+.04*p)),m=t.clone().lerp(n,p).addScaledVector(f,g*(c?.455:.165));m.y+=g*(c?.047:.24);const d=this.pos.length/3;for(const v of[-1,1]){const _=m.clone().addScaledVector(b,v),x=a.clone().addScaledVector(b,v*.435);x.y+=c?.07-.63*p:.46-.57*p;const S=o.clone().multiplyScalar(.41+.5*p+.107*g+.062*v*l),w=c?1.5+.484*v:.565+.424*v;this.point(_,x.normalize(),S,w/4,.505+.49*p,(c?.27:.167)*p*p)}u&&this.index.push(d-2,d-1,d,d,d-1,d+1)}}geometry(){const e=new ot;for(let[t,n,s]of[["position",this.pos,3],["normal",this.normal,3],["color",this.colors,3],["uv",this.uv,2],["flex",this.flex,1]])e.setAttribute(t,new Ye(n,s));return e.setIndex(this.index),e}}function l2(i){const e=or(65934+i*395),t=new fh,n=i===1,s=i===2,r=s?15:n?7:10,a=n?13231297:i===3?16760949:16774858;let o=un(0,-.45,0);for(let l=0;l<6;l++){const c=l*Tn/6;t.limb(un(0,.51,0),Mi(c,-.18,.75+e()*.4),.21,.06,e)}for(let l=0;l<10;l++){const c=l/10,h=o.clone().add(un((e()-.5)*(s?.08:.34),r*.1,(e()-.5)*(s?.08:.34)));if(t.limb(o,h,.32*(1-c)+.02,.32*(.9-c)+.023,e,9),l>=(n?2:3))for(let f=0;f<(s?4:3);f++){const u=l*2.4+f*Tn/(s?4:3)+e()*.54,p=o.clone().lerp(h,e()),g=(s?3.7*(1-c)+.22:(n?4.1:3.7)*Math.sqrt(1-c)+.32)*(.63+e()*.57),b=p.clone().add(Mi(u,s?.25-e()*.82:.3+e()*1.27,g)),m=p.clone().lerp(b,.52).add(un(.28*e(),(n?.53:-.29)*e(),-.19*e()));t.limb(p,m,s?.069:.137,s?.048:.081,e),t.limb(m,b,s?.05:.087,.018,e);for(let d=-1;d<=1;d++){const v=d===0?b:m,_=u+d*(.48+.65*e()),x=v.clone().add(Mi(_,s?.14+e()*.51:.44+e()*1.13,.46+e()*(s?.46:1.02)));t.limb(v,x,.041,.01,e,3);const S=new Ce(a).multiplyScalar((.53+c*.55)*(.6+e()*.63)),w=Mi(_,.86,.47);for(let E=0;E<2;E++){const T=n&&E===1?x:v,M=x.clone().add(Mi(_+(E-.5)*1.3,n&&E===1?-1.36-e()*2.3:s?.26+e()*.55:.67+e()*1.78,s?.63:1.13));if(s)t.card(2,T,M,_+1.34+E*.6,1.76,w,S,.13);else{const y=n&&E===1;if(t.bough(y?1:0,T,M,_+1.22+E*.63,(y?1.63:2.25)+e()*.93,w,S,e()*.94-.47),y){const A=M.clone().lerp(T,.07+e()*.27).add(Mi(_+.86,0,.81));t.bough(1,T,A,_+.48,1.33+e()*.61,w,S,e()*.82-.41)}}}}}o=h}return t.geometry()}function h2(){const i=new fh;for(let e of[0,Math.PI/2])i.card(3,un(0,-1.16,0),un(0,16,0),e,9,un(0,1,0),new Ce(16117724),.1);return i.geometry()}function vd(i,e,t){const n=new uo({map:i,color:16777215,alphaTest:t?.285:.32,alphaToCoverage:!0,vertexColors:!0,side:Ot});return n.shadowSide=Ot,n.customProgramCacheKey=()=>t?"mc:meadow":"mc:trees",n.onBeforeCompile=s=>{s.uniforms.flora=e,s.vertexShader=`uniform vec4 flora; attribute float flex; varying float sunlightThrough;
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
      `).replace("#include <opaque_fragment>",xd)},n}const xd=`
  float scatter=max(0.,dot(-normalize(vViewPosition),directLight.direction));
  float through=sunlightThrough*(.034+.297*pow(scatter,3.7));
  outgoingLight+=through*directLight.color*sqrt(max(vec3(0.),diffuseColor.rgb))*vec3(1.,.73,.345);
  #include <opaque_fragment>
`;function f2(i){const e=new ot,t=[],n=[],s=[],r=[],a=[],o=or(41001);for(let c=0;c<27;c++){const h=Tn*o(),f=.136+.324*o(),u=f*Math.cos(h),p=f*Math.sin(h),g=h+1.57+(o()-.5)*1.57,b=.0033+o()*.0051,m=(1.17-f)*(.47+.73*o()),d=.09+.22*o(),v=o()*1.47-.7,_=new Ce([14399846,14395988,10984517,13482608,15187057,9669959][c%6]),x=t.length/3;for(let S=0;S<3;S++){const w=[0,.53,1][S],E=d*w*w,T=Math.cos(g+v*w),M=Math.sin(g+v*w);for(const y of S<2?[-1,1]:[0])t.push(u+E*Math.cos(h)+y*b*T*(1-.36*w),-.106+w*m,p+E*Math.sin(h)+y*b*M*(1-.36*w)),n.push(-M*.42,.71+.26*w,T*.42),s.push(_.r*(.25+.82*w),_.g*(.25+.76*w),_.b*(.29+.66*w)),r.push(w*w)}a.push(x,x+1,x+2,x+2,x+1,x+3,x+2,x+3,x+4)}for(const[c,h]of Object.entries({position:t,normal:n,color:s,flex:r}))e.setAttribute(c,new Ye(h,c==="flex"?1:3));e.setIndex(a);const l=new uo({side:Ot,vertexColors:!0});return l.customProgramCacheKey=()=>"meadow close blades",l.onBeforeCompile=c=>{c.uniforms.flora=i,c.vertexShader=`uniform vec4 flora; varying float sunlightThrough; attribute float species,flex;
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
normal*=faceDirection;`).replace("#include <opaque_fragment>",xd)},c=>{if(!c.blades){const f=new ot;f.index=e.index,f.attributes={...e.attributes,species:c.geometry.attributes.species};const u=new Zr(f,l,1);u.instanceMatrix=c.instanceMatrix,u.instanceColor=c.instanceColor,u.receiveShadow=!0,c.add(u),c.blades=u}const h=c.blades;h.count=c.count,h.boundingSphere=c.boundingSphere}}function Sl(i,e,t,n,s){const r=new Zr(e,t,n);return r.castShadow=s,r.receiveShadow=!0,r.count=0,r.instanceMatrix.setUsage(Ka),i.add(r),r}function wl(i){i.instanceMatrix.needsUpdate=!0,i.instanceColor&&(i.instanceColor.needsUpdate=!0),i.computeBoundingSphere()}function u2(i,e){const t=Math.abs(i);if(e>=89&&e<=180&&t<55){if(t>5.68&&t<6.59&&e>98&&e<178)return .13+.17*(t-5.68);if(t>22||e<98||e>178)return .72}if(e<-157&&e>-206&&i>-29&&i<17){if(i<-22||i>7||e<-195||e>-167)return .88;if(e>-179&&(i<-19||i>-2||i>-13&&i<-10))return .43}return 0}function d2(i,e,t){const n=vd(e,t,!0),s=f2(t),r=new Di(new Uint8Array(512*512),512,512,lo);r.magFilter=r.minFilter=zt;const a=new Re,o=new fh,l=545;for(let v of[0,Math.PI*.43])o.card(4,un(0,-.16,0),un(0,1,0),v,1.56,un(0,1,0),new Ce(16777215),1);const c=new Map,h=16,f=[],u=new We,p=new Ce,g=new F;function b(v,_){const x=or(Math.imul(v,22134589)^Math.imul(_,3274561)^256331),S=f.pop()||Sl(i,o.geometry().setAttribute("species",new Kr(new Float32Array(l),1)),n,l,!1),w=S.geometry.getAttribute("species");S.count=0;for(let E=0;E<l;E++){const T=(v+x())*h,M=(_+x())*h,y=Math.abs(M-In(T));if(y<3.73||Math.abs(T-30)<4.65)continue;const A=ms(T,M)?u2(T,M):1;if(!A||A===.72&&x()<.66)continue;const R=Math.min(1,Math.max(0,(ri(T,M)-3)*.65));if(R<x())continue;const C=y<6.7+.75*Math.sin(T*1.4),N=Math.sin(T*.46+Math.sin(M*.43)*2.4)+Math.cos(M*.92+T*.65)+Math.sin(M*.24-T*.08);if(C&&x()>.72+.4*Math.sin(T*.73+M*.33)||!C&&x()>.68+.27*N)continue;const k=Math.sin(T*.15+M*.12)+Math.sin(.47*T-.26*M),D=C?1:x()<.16&&N>1?2:k>.34?3:0,O=A*(.35+.65*R)*(C?.43+x()*.83:(.33+x()*.49)*(.93+N*.12)),I=(.64+x()*.72)*Math.sqrt(A);u.makeRotationY(x()*Tn),u.scale(g.set(I,O,I)),u.setPosition(T,Vt(T,M)-.02,M),p.setHex(C?16119261:k<-.66?11787978:16774623).multiplyScalar(.52+.48*x()),w.setX(S.count,D),S.setMatrixAt(S.count,u),S.setColorAt(S.count++,p)}return w.needsUpdate=!0,S.visible=S.count>0,wl(S),S}let m="";return{update:(v,_,x)=>{const S=Math.round(v/h),w=Math.round(_/h),E=S+","+w+":"+x;if(m===E)return;m=E;const T=new Set;for(let y=S-5;y<S+5;y++)for(let A=w-5;A<w+5;A++)Math.hypot(y+.5-S,A+.5-w)<5.4&&T.add(y+","+A);for(const[y,A]of c)T.has(y)||(A.visible=!1,f.push(A),c.delete(y));const M=r.image.data;M.fill(0),a.set(S*h,w*h);for(const y of T){const[A,R]=y.split(",").map(Number);c.has(y)||c.set(y,b(A,R));const C=c.get(y),N=Math.hypot(A+.5-S,R+.5-w),k=x>0&&N<2.71&&C.count>0;if(k&&s(C),C.blades&&(C.blades.visible=k,C.blades.geometry.setDrawRange(0,x===2?243:108)),N>3.6)continue;const D=C.instanceMatrix.array;for(let O=0;O<C.count*16;O+=16){const I=256+(D[O+12]-a.x)*6.4,W=256+(D[O+14]-a.y)*6.4;if(I<4||I>507||W<4||W>507)continue;const q=2.1+D[O+5]*1.41;for(let X=Math.floor(I-3);X<=I+3;X++)for(let re=Math.floor(W-3);re<=W+3;re++){const ce=Math.max(0,1-((X+.5-I)**2+(re+.5-W)**2)/(q*q)),he=X+re*512;M[he]=Math.min(255,M[he]+238*ce*ce)}}}r.needsUpdate=!0},uniforms:{meadowShade:{value:r},meadowCenter:{value:a}}}}function p2(i){const e={value:new lt(0,0,0,9)},t=c2(),n=[],s=or(246039),r=vd(t,e,!1),a=[0,1,2,3].map(d=>Sl(i,l2(d),r,480,!0)),o=Sl(i,h2(),r,13e3,!1);o.frustumCulled=!1,o.boundingSphere=new xn(un(0,0,0),800);const l=[],c=new We,h=new Set;function f(d,v,_,x){const S=Vt(d,v)-.09,w=Math.round(d/4)+","+Math.round(v/4);if(h.has(w))return;h.add(w);const E=_===2?.96+.21*Math.sin(d*1.65+v*2.9):1;if(c.makeRotationY(Tn*s()),c.scale(un(x*E,x,x*E)),c.setPosition(d,S,v),_===2){const M=.87+.29*Math.sin(d*.63+v*1.18),y=new Ce().setRGB(M,M+.03,M+.09*Math.cos(v));if(l.push([d,v,c.clone(),y]),Math.abs(d)>140||Math.abs(v+12)>218)return}else{const M=a[_];if(M.count>=480)return;M.setMatrixAt(M.count++,c)}const T=.31*x;n.push([d-T,v-T,d+T,v+T,x*7])}for(let d=-167;d<167;d+=2.1+s()*4.5)for(let v of[-1,1]){const _=In(d)+v*(5.6+s()*8);ms(d,_)||ri(d,_)<4.9||d>-5&&d<25||s()<.36||f(d,_,Math.abs(d+36)<27||s()<.22?1:s()<.35?3:0,.63+s()*.69)}for(let d=0;d<17700;d++){const v=(s()-.5)*810,_=(s()-.5)*920,x=Math.abs(v),S=Math.abs(_+11);if(ms(v,_)||Math.abs(_-In(v))<11||ri(v,_)<5.8)continue;const w=Math.sin(v*.073+_*.052)+Math.cos(.057*_-.04*v)+.6*Math.sin(.119*_),E=x>100||S>195;if(w<(E?-.23:1.12)||!E&&s()<.47)continue;const T=E||S>140||s()<.47?2:s()<.69?0:3;f(v,_,T,T===2?.41+s()*.9:.53+s()*.61)}const u=[[-10,185,3,4],[9,190,0,4],[-2,202,2,6],[2,220,2,6],[-35,-180,2,6],[-49,-189,2,6],[-23,-208,3,3],[16,-191,2,4],[-43,-198,3,2],[9,-205,2,5]];for(const[d,v,_,x]of u)for(let S=0;S<x;S++){const w=s()*Tn,E=S?4+s()*8:0,T=d+E*Math.cos(w),M=v+E*Math.sin(w);ri(T,M)<6.5||Math.abs(T-30)<5||M>0&&M<182||M<0&&M>-196&&T>-29&&T<14||f(T,M,_,S?.37+s()*.44:.88+s()*.26)}for(const d of a)wl(d);const p=d2(i,t,e);o2(i,e);let g=1/0,b=1/0;function m(d,{time:v,wet:_,x,z:S},w=2){if(e.value.set(v,_,x,S),p.update(x,S,w),(x-g)**2+(S-b)**2<64)return;g=x,b=S;const E=a[2];E.count=o.count=0;for(const[T,M,y,A]of l){const R=(T-x)**2+(M-S)**2,C=R<75**2&&E.count<480?E:o;R<425**2&&C.count<13e3&&(C.setColorAt(C.count,A),C.setMatrixAt(C.count++,y))}wl(E),o.instanceMatrix.needsUpdate=!0,o.instanceColor&&(o.instanceColor.needsUpdate=!0)}return m(0,{time:0,wet:0,x:0,z:9}),{blocks:n,update:m,uniforms:p.uniforms}}const{sin:si,cos:zn,abs:wi,hypot:Gs,min:m2,max:io,PI:lu}=Math,Kt=new F,zs=new F,El=i=>["proof","stable","law","witness"].includes(i);function Er(i,e){return i.add(e.root),e}function _i(i,e,t,n,s=dt(e,t)){i.root.position.set(e,s,t),i.root.rotation.y=-n}function g2(i,e){const t=Er(i,Kf()),n=Er(i,vc("nell")),s=[["sheriff","law"],["stable","stable"],["citizen","witness"],["merchant",-5,108],["citizen",4,126],["merchant",-3,131],["citizen",6,157],["citizen",-2,158],["merchant",4,149]].map(([f,u,p])=>({person:Er(i,vc(f)),k:u,x:p?u:An[u][0],z:p??An[u][1]})),r=[1,2,2].map((f,u)=>({mare:Er(i,Kf(f)),person:Er(i,vc(u?"pursuer":"printer"))})),a=[],o=lx(i,t),l=new F;let c,h=0;return(f,u,p)=>{const{horseX:g,horseZ:b,horseYaw:m,time:d,wet:v,mounted:_,ending:x}=u,S=dt(g,b);t.root.visible=n.root.visible=!p.photo&&!El(p.talk),_i(t,g,b,m,S);const w=wi(b)<9&&S<.98;t.update(f,{...u,speed:_?u.speed:u.call?5:0,drink:w&&wi(u.speed)<.12,tag:x!=="law",ear:d>5&&d<12,ground:(y,A)=>dt(g+zn(m)*y-si(m)*A,b+si(m)*y+zn(m)*A)-S});const E=p.climb,T=_&&!E?t.seat:i;if(n.root.parent!==T&&T.add(n.root),E){const y=E.lift;t.seat.getWorldPosition(l);const A=ut(.04,.86,y),R=ut(.11,.9,y),C=Tt(E.ground,l.y,R)+.24*si(lu*y);_i(n,Tt(E.x,l.x,A),Tt(E.z,l.z,A),E.yaw+oo(E.yaw,m)*A,C)}else _?_i(n,0,0,0,0):_i(n,u.x,u.z,u.yaw);n.update(f,{...u,mounted:_&&!E,lift:E?.lift,talk:!!p.talk,paper:p.book}),h=Tt(h,v,gt(f*1.8)),s.forEach(({person:y,x:A,z:R,k:C},N)=>{if(y.root.visible=u.z>35,!y.root.visible)return;const k=N>2,D=k&&!x?si(d*.37+N*13):0;let O=A,I=R;const W=x==="print"&&N>=2;if(k&&(O=Tt(A,Math.sign(A)*7.15,h),x&&N===5&&(O=-5.5,I=134),I+=D*3*(1-h),x==="law"&&N===8&&(O=4+3*zn(d*.61))),k&&Gs(e.position.x-O,e.position.z-I)<1.06){y.root.visible=!1;return}const q=Gs(u.x-O,u.z-I)<5,X=q?Math.atan2(u.x-O,I-u.z):k&&!x&&h<.5?zn(d*.37+N*13)>0?lu:0:O<0?1.57:-1.57;_i(y,O,I,X,2+(wi(O)>6.65?.103:0)),y.update(f,{time:d+N*3,wet:v,talk:p.talk===C,paper:W,speed:k&&!x&&!q?wi(zn(d*.37+N*13))*(1-h)*1.1:0})}),(c!==u.phase||Gs((a[0]?.x??u.x)-u.x,(a[0]?.z??u.z)-u.z)>5)&&(a.length=0),c=u.phase,(!a.length||Gs(a[0].x-u.x,a[0].z-u.z)>.27)&&(a.unshift({x:u.x,z:u.z,a:u.yaw}),a.length>155&&a.pop());for(let y=0;y<r.length;y++){const{mare:A,person:R}=r[y],C=u.phase==="chase"||!y&&u.phase==="choose",N=C||!y&&(x==="print"||!x&&u.z<-92);if(R.root.visible=N,A.root.visible=N,!N)continue;if(!C){R.root.parent!==i&&i.add(R.root);const re=x?6.6:-5,ce=x?146:-175;_i(R,re,ce,Math.atan2(u.x-re,ce-u.z)),_i(A,x?4.62:re+3,x?151:ce+1,2.3),R.update(f,{time:d,wet:v,talk:p.talk==="proof",paper:p.talk==="proof"||u.proof}),A.update(f,{time:d,wet:v,mounted:!1});continue}const k=y?3+(1-u.danger)*19+(y-1)*2:1.38;let D=a[0],O=k;for(const re of a){if(O<=0)break;O-=Gs(D.x-re.x,D.z-re.z),D=re}const I=y===1?-1.13:y===2?1.26:-1.84;let W=D.x+zn(D.a)*I-si(D.a)*io(0,O),q=D.z+si(D.a)*I+zn(D.a)*io(0,O);Math.abs(q)<26&&Math.abs(D.x-30)<3.45&&(W=gt(W,27.35,32.65)),q>96&&Math.abs(D.x)<3.3&&(W=gt(W,-3.1,3.1)),_i(A,W,q,D.a),R.root.parent!==A.seat&&(A.seat.add(R.root),_i(R,0,0,0,0));const X={time:d+y,wet:v,mounted:!0,speed:u.speed};R.update(f,X),A.update(f,X)}return{impacts:o(f,u,s,r),muzzle:t.root.visible?t.muzzle:null,stridePhase:t.root.userData.stride,pursuer:[r[1].mare.root.position.x,r[1].mare.root.position.z]}}}async function b2(i){const e=new ax({canvas:i,antialias:!0,powerPreference:"high-performance"});e.toneMapping=vu,e.toneMappingExposure=1,e.shadowMap.enabled=!0,e.shadowMap.type=bu;const t=e.getContext(),n=t.getExtension("WEBGL_debug_renderer_info"),s=n?t.getParameter(n.UNMASKED_RENDERER_WEBGL):"unknown",r=new Mm,a=new tn(55,1,.095,1800),o=Promise.all([s_(),o_()]);r.background=new Ce(16768953),r.fog=new Wl(16768953,.0034);const l=R_(e),c=e2(r),h=p2(r),f=O_(r,{...l.uniforms,...h.uniforms}),u=T_(r),p=h.blocks.concat(u.blocks.map(([O,I,W,q,X])=>[O,W,I,q,X]));await Promise.all([c.ready,o]);const g=g2(r,a),b=q_(r,e,c.cloud);b.illuminate(r);const m=i2(e,a,b),d=r.getObjectByName("Clove guard hairs"),v=d.parent.skeleton.getBoneByName("head"),_=r.getObjectByName("nell").getObjectByName("Head"),x=d.geometry;m.stats.coat=x.userData;const S=["light","balanced","high"];let w=S.indexOf(localStorage.getItem("mc-quality"));w<0&&(w=/SwiftShader|llvmpipe/i.test(s)?0:2),b.hdr||(w=0);function E(){a.aspect=innerWidth/innerHeight,a.updateProjectionMatrix();const O=[1440,1920,2560][w];e.setPixelRatio(m2(devicePixelRatio,1.75,O/innerWidth,Math.sqrt(O*O*.625/(innerHeight*innerWidth)))),e.setSize(innerWidth,innerHeight,!1),d.visible=w>0,x.setDrawRange(0,w===2?x.index.count:x.userData.longIndices),m.resize(w)}addEventListener("resize",E),E();let T,M=1.02,y=.13,A=0,R=1,C=null;async function N(O){const I=Ud(async()=>{const{createTown:W}=await import("./town-D8iZVokV.js");return{createTown:W}},__vite__mapDeps([0,1,2]),import.meta.url).then(({createTown:W})=>W(r,l.glass));m.prepare(r),T=await I,p.push(...T.blocks),b.illuminate(r),l.include(r),O("빛과 그림자를 준비합니다"),m.prepare(r)}async function k(){const O=t.fenceSync(t.SYNC_GPU_COMMANDS_COMPLETE,0);t.flush();try{for(let I=0;I<120&&(await new Promise(W=>requestAnimationFrame(W)),!(I>=4&&(!O||t.clientWaitSync(O,0,0)!==t.TIMEOUT_EXPIRED)));I++);}finally{O&&t.deleteSync(O)}}function D(O,I,W){const{wet:q,time:X}=I,re=W.climb?Tt(W.climb.x,I.horseX,W.climb.lift):I.x,ce=W.climb?Tt(W.climb.z,I.horseZ,W.climb.lift):I.z,he=dt(re,ce),ue=gt(wi(I.speed)/12),j=W.climb?W.climb.lift:Number(I.mounted),J=1.28+.64*j;b.update(re,he,ce,I),c.update(O,I),h.update(O,I,w),u.update(O,I),T?.update(O,I);const oe=g(O,I,W);f(O,I,oe),m.stats.muzzle=oe.muzzle?.toArray();const Le=wi(I.speed)>.18||wi(I.turn)>.1;(Le||W.climb||W.talk||W.photo||I.call||I.phase==="chase")&&(C=null),A-=O,A<=0&&Le&&(M+=oo(M,I.yaw)*(1-Math.exp(-O*6)),y=Tt(y,.185+ue*.046,1-Math.exp(-O*2.2)));let ge=M,Ae=y;const ze=3.3+1.5*j,z=W.talk&&An[W.talk];z&&(ge=Br(I,z)+.42,Ae=.31);const Se=z?0:1-ut(.397,.68,R),te=z?1.03:.84-.56*Se;C&&(ge=C.yaw,Ae=C.pitch);const le=si(ge),ee=-zn(ge),He=-ee,be=le;let we=z?ze*.77:(ze+1.8*ue)*R,je=he+J+Se*(.119+.204*j);Kt.set(re+He*te,je,ce+be*te);const ye=C?.subject==="nell";if(ye)_.localToWorld(Kt.set(0,.034,.087)),je=Kt.y,we=C.distance;else if(C){v.getWorldPosition(Kt);const pe=ut(-.095,.806,zn(ge-I.horseYaw)),ae=.084+pe*.48;Kt.x=Tt(Kt.x+si(I.horseYaw)*.073,I.horseX-si(I.horseYaw)*.65,pe),Kt.z=Tt(Kt.z-zn(I.horseYaw)*.073,I.horseZ+zn(I.horseYaw)*.65,pe),je=Kt.y=Tt(Kt.y-.163,dt(I.horseX,I.horseZ)+1.253,pe),we=C.distance+ae;const Me=(1-pe)*ut(1.34,1.68,C.distance)*j;je+=.119*Me,Kt.y=je,we+=.287*Me}let U=we;for(let pe=.32;pe<=we;pe+=.22){const ae=Kt.x-le*pe,Me=Kt.z-ee*pe;if(p.some(ne=>ae>ne[0]-.12&&ae<ne[2]+.12&&Me>ne[1]-.12&&Me<ne[3]+.12&&dt(ae,Me)+ne[4]>je+Math.tan(Ae)*pe)){U=io(.68,pe-.23);break}}const P=Kt.x-le*U,V=Kt.z-ee*U,Z=io(dt(P,V)+.25,.31,je+Math.tan(Ae)*U+.036*si(X*10)*ue);a.position.set(P,Z,V),zs.set(Kt.x,je,Kt.z),a.lookAt(zs),a.fov=C?38:54+ue*7-9*Se;let Q=a.position.distanceTo(zs)-(ye?.033:0);if(z&&El(W.talk)){const[pe,ae]=z,Me=Br(I,z),Ee=Math.sin(Me),ne=-Math.cos(Me),se=gt(vs(I,z)-.65,1.48,2.46),Pe=dt(pe,ae);a.position.set(pe-Ee*se-ne*.36,Pe+1.54,ae-ne*se+Ee*.36),zs.set(pe,Pe+1.13,ae),a.lookAt(zs),Q=a.position.distanceTo(zs)-.15,a.fov=42}a.updateProjectionMatrix(),m.stats.planar=!!T&&!!b.far.map&&l.paint(r,a,I,w),m.stats.shopReflection=l.glass.shopSide.value.y;const $=El(W.talk)?1:C?.7:.48*Se;return m.render(r,I,Q,$,W.photo),{...oe,yaw:ge}}return{draw:D,preload:N,present:k,blocks:p,gpu:s,camera:a,renderer:e,get quality(){return S[w]},canHDR:b.hdr,setQuality(O){const I=S.indexOf(O);I<0||I===w||!b.hdr||(w=I,localStorage.setItem("mc-quality",O),E())},get inspecting(){return!!C},inspect(O,I){return!I||C?.subject===I?(C=null,!0):O.phase==="chase"||O.call||wi(O.speed)>.18||wi(O.turn)>.1||I==="clove"&&Gs(O.horseX-O.x,O.horseZ-O.z)>3.8?!1:(C=I==="nell"?{subject:I,yaw:(O.mounted?O.horseYaw:O.yaw)-2.64,pitch:-.032,distance:.72}:{subject:I,yaw:O.horseYaw-2.17,pitch:.053,distance:1.68},!0)},orbit(O,I){C?(C.yaw+=O,C.pitch=gt(C.pitch+I,-.43,.95)):(M+=O,y=gt(y+I,-.2,1.07),A=1.12)},zoom(O){if(C?.subject==="nell"){C.distance=gt(C.distance+.68*O,.36,1.28);return}if(C){C.distance=gt(C.distance+1.38*O,.89,3.85);return}const I=gt(R+O,.397,1.6);R=(R-.68)*(I-.68)<0?.68:I},reset(O,I=.18){M=O,y=I,A=0,R=1,C=null},info(){return{yaw:M,pitch:y,zoom:R,inspection:C&&{...C},camera:a.position.toArray(),fov:a.fov,quality:S[w],...m.stats}}}}const Gt=24e3,Or=2*Math.PI,Hi=i=>Math.max(0,Math.min(1,i)),Ke=(i=0,e=1)=>i+Math.random()*(e-i),ei=(i,e)=>1/(1+(i/e)**2);function Ht(i,e,t){for(const[n,s,r]of t){const a=Or*n/Gt,o=Math.exp(-5/(Gt*r)),l=2*o*Math.cos(a),c=o*o;let h=0,f=-Math.sin(a)*s;const u=Math.min(i.length,Math.ceil((e+r)*Gt));for(let p=Math.floor(e*Gt);p<u;p++){const g=l*h-c*f;i[p]+=h,f=h,h=g}}}function kt(i,e,t,n,s,r,a=.01,o=0){const l=1-Math.exp(-Or*s/Gt),c=1-Math.exp(-Or*r/Gt),h=Math.floor(e*Gt),f=Math.min(i.length-h,t*Gt);let u=0,p=0;for(let g=0;g<f;g++){u+=c*(Ke(-1,1)-u),p+=l*(u-p);const b=g/Gt,m=Math.min(1,b/a)*(1-g/f)**2,d=o?.64+.36*Math.sin(Or*o*b*(1-.33*b)):1;i[h+g]+=n*m*d*(u-p)}}function v2(i,e,t){const n=e==="wood",s=e==="mud",r=e==="water",a=e==="gravel",o=Ke(76,94);if(Ht(i,.004,[[o,.43,.128],[o*1.49,.18,.08],[216,.2,.048]]),kt(i,0,.12,1.2,74,850,.002),t||(Ht(i,.008,[[373,.24,.045],[637,.15,.04],[1290,.045,.025]]),Ht(i,.024,[[451,.12,.038],[923,.05,.021]])),kt(i,.004,.06,t?.24:.39,650,4800,.001),n)Ht(i,.005,[[111,.34,.28],[307,.21,.176],[776,.19,.12],[1930,.09,.05]]),Ht(i,.037,[[173,.14,.18],[376,.12,.11]]);else if(s||r){kt(i,.014,.28,.84,330,r?5400:1460,.032),kt(i,.099,.23,.35,620,r?7100:2450,.033);for(let l=0;l<28;l++){const c=Ke(410,r?3400:1200);Ht(i,Ke(.04,.3),[[c,Ke(.012,.056),Ke(.01,.042)]])}}else{kt(i,.005,.17,a?.4:.27,1450,8e3,.021);for(let l=0;l<(a?20:6);l++)kt(i,Ke(.015,.14),.019,Ke(.03,.21),900,6300,.001)}}function x2(i,e){const t=Gt/e,n=Math.floor(t),s=t-n,r=Ke(.17,.32);let a=0;for(let o=0;o<n;o++){const l=o/n,c=Math.min(l/r,(1-l)/(1-r));i[o]=(c-.5)*.8+.16*Ke(-1,1)}for(let o=n;o<i.length;o++){const l=i[o-n]*(1-s)+(i[o-n-1]||0)*s;a=a*.3+l*.7,i[o]=.986*(l*.57+a*.43)}Ht(i,0,[[101,.19,.185],[205,.12,.13],[356,.09,.095]]),kt(i,0,.053,.11,1200,6e3,.001)}function hu(i,e){const t=e?[274,328,411,486,552]:[1250,2500],n=new Float64Array(t.length);for(let s=0;s<i.length;s++){const r=s/Gt,a=s/i.length,o=e?.986+.026*Math.sin(a*Math.PI)-.027*a:1+.28*Math.sin(Math.sqrt(a)*Math.PI)-.13*a,l=Math.min(1,a*11,(1-a)*5),c=(o+.005*Math.sin(r*36)+Ke(-.004,.004))/Gt;for(let h=0;h<t.length;h++){let f=n[h]+t[h]*c;f>.5&&(f-=1),n[h]=f;const u=f*8*(1-Math.abs(f)*2);i[s]+=u*l*(e?.13:h?.043:.53)}}kt(i,0,i.length/Gt,.52,320,4200,.1)}function _2(i){for(const[e,t,n,s]of[[0,.22,2240,760],[.33,.11,1810,390],[.46,.16,1640,525]]){let r=0;for(let a=0;a<Gt*t;a++){const o=a/(Gt*t),l=n+s*Math.sin(Math.PI*(o+.13))-560*o+47*Math.sin(o*29);r+=Or*l/Gt;const c=Math.sin(Math.PI*o);i[Math.floor(e*Gt)+a]=(.54*Math.sin(r)+.061*Math.sin(r*2))*c*c}}}function y2(){let i,e,t,n,s,r,a,o=-1,l=-1,c=null,h=0,f=0,u=0,p=0;const g=new Map,b=new Map;function m(y,A){const R=i.createGain();return R.gain.value=A,R.connect(y),R}function d(y,A,R=.08){y.setTargetAtTime(A,i.currentTime,R)}function v(y,A,R){if(!g.has(y)){const C=i.createBuffer(1,Math.ceil(A*Gt),Gt),N=C.getChannelData(0);R(N);const k=Math.min(N.length>>2,240);for(let D=0;D<k;D++)N[N.length-1-D]*=D/k;g.set(y,C)}return g.get(y)}function _(y,A,R=0,C=1,N=0,k=t){if(!(A>6e-4))return;const D=i.createBufferSource(),O=i.createStereoPanner();D.buffer=y,D.playbackRate.value=C,O.pan.value=Math.max(-1,Math.min(1,R)),D.connect(O).connect(m(k,A)),D.start(i.currentTime+N)}function x(y,A,R=0,C=0,N=t){_(v("string"+y,2.1,k=>x2(k,y)),A,C,1,R,N)}function S(y,A,R="bandpass"){const C=i.createBufferSource(),N=i.createBiquadFilter(),k=m(t,0),D=i.createStereoPanner();return C.buffer=r,C.loop=!0,C.playbackRate.value=Ke(.82,1.04),N.type=R,N.frequency.value=y,N.Q.value=A,C.connect(N).connect(D).connect(k),C.start(i.currentTime,Ke(0,2)),(O,I,W)=>{d(k.gain,O),d(D.pan,I),W&&d(N.frequency,W,.2)}}function w(){if(i){i.state==="suspended"&&i.resume().catch(()=>{});return}if(!window.AudioContext)return;i=new AudioContext;const y=i.createDynamicsCompressor();y.threshold.value=-13,y.ratio.value=6,y.knee.value=10,y.connect(i.destination),e=m(y,0),t=m(e,1),s=m(t,0),n=m(e,.08);for(const[A,R]of[[.069,-.69],[.112,.71]]){const C=i.createDelay(.25),N=i.createBiquadFilter(),k=i.createStereoPanner();k.pan.value=R,N.frequency.value=1800,C.delayTime.value=A,t.connect(C).connect(N).connect(k).connect(n),N.connect(m(C,.29))}r=v("air",4.7,A=>{for(let R=0;R<A.length;R++)A[R]=Ke(-1,1)}),a={gust:S(185,.66),grass:S(1340,.81),stream:S(568,.64),drizzle:S(2440,.64),rain:S(4900,.36),roof:S(323,1.1),mill:S(812,.78),train:S(110,.74),wheels:S(1480,1)},i.resume().catch(()=>{})}function E(y){if(i)if(y==="paper"||y==="talk"||y==="mount"){const A=y==="paper";_(v(y,.64,R=>{if(kt(R,0,.34,.44,230,A?8100:1750,.053),kt(R,.18,.36,.28,500,A?6600:3100,.026),A)for(let C=0;C<20;C++)kt(R,Ke(.045,.34),.024,.2,630,7e3,.002);else y==="mount"&&(Ht(R,.08,[[581,.21,.19],[1870,.13,.14],[2880,.085,.24]]),Ht(R,.28,[[84,.49,.22],[151,.23,.18],[360,.1,.14]]))}),A?.49:.36,-.18,Ke(.92,1.11))}else if(y==="clue")x(146.83,.185),x(220,.125,.093,-.3);else if(y==="whistle"){const A=v("whistle",.36,R=>hu(R,!1));_(A,.174,-.16,.95),_(A,.14,-.1,1.14,.335)}else(y==="fail"||y==="finish")&&(y==="finish"?[73.42,110,146.83,220,329.63]:[110,103.83,73.42]).forEach((R,C)=>x(R,.21,C*.16,Ke(-.38,.38)))}function T(y,A,R,C,N=1){const k=v(y+A+Math.floor(Ke(0,3)),.36,D=>v2(D,y,A));_(k,R*Ke(.81,1.03),C,N*Ke(.92,1.08))}function M(y,A){if(!i||!A)return;const R=A.paused?0:Hi(A.volume??.7);if(R!==o&&(d(e.gain,R,.025),o=R),!R||i.state!=="running")return;const{time:C,x:N,z:k,wet:D,yaw:O,mounted:I,surface:W,chase:q}=A,X=Math.abs(A.speed),re=Hi(A.danger||0),ce=(te,le)=>{const ee=te-N,He=le-k,be=Math.hypot(ee,He);return[be,.86*(ee*Math.cos(O)+He*Math.sin(O))/Math.max(2,be)]};(C<l||C-l>3)&&(b.clear(),p=0),l=C;function he(te,le,ee=0){return b.has(te)||b.set(te,C+ee),C<b.get(te)?!1:(b.set(te,C+le),!0)}const[ue,j]=ce(-17,-185),[J,oe]=ce(N,0),[Le,ge]=ce(30,-100+C*13),Ae=C<25?ei(Le,35)*Hi((25-C)/3):0,ze=Hi((10-Math.hypot(N+6,k+180))/3),z=Hi((8-Math.abs(N-30))/5)*Hi((29-Math.abs(k))/6);if(i.currentTime>=p){p=i.currentTime+.052;const te=Math.sin(C*.55)+Math.sin(C*1.3+.34)*.31;a.gust(.133+.048*te+.006*X,Math.sin(C*.23)*.39,181+te*32+X*6),a.grass(.017+.006*te+X*.001,-.52,1340+te*140),a.stream(.099*ei(J,10),oe,625+Math.sin(2*C)*75),a.drizzle(D*.061*(1-.7*ze),-.6),a.rain(D*.044*(1-.83*ze),.67),a.roof(D*.144*ze,-.18),a.mill(.17*ei(ue,24)*(1-.57*ze),j),a.train(.57*Ae,ge),a.wheels(.096*Ae,ge),d(n.gain,.091+.29*z+.16*ze)}if(X>.21){const te=I?Math.min(X*.94,.75+X*.14,2.4):.84+.19*X,le=h;h=I&&Number.isFinite(A.stridePhase)?A.stridePhase%1:(h+te*y)%1;const ee=I?X<3?[0,.25,.5,.75]:X<6?[0,.5]:X<9?[0,.2,.4]:[0,.12,.24,.36]:[0,.5];for(let He=0;He<ee.length;He++){const be=ee[He];if(!(le<h?be>le&&be<=h:le>h&&(be>le||be<=h)))continue;const we=I?.22+.012*X:.157;T(W,!I,we,He%2?-.17:.17),I&&He===0&&_(v("leather",.26,je=>{kt(je,0,.244,.36,350,1740,.043),Ht(je,.065,[[1379,.13,.147],[2250,.096,.099],[4120,.036,.168]])}),.24,-.23,Ke(.82,1.13))}}else h=I&&Number.isFinite(A.stridePhase)?A.stridePhase%1:.985;const Se=Math.max(1-Hi(A.stamina??1),Hi(X/11));if(he("snort",Se>.46?.82+(1-Se)*.87:Ke(5.1,10),1.1)){const[te,le]=I?[0,.061]:ce(A.horseX??2e3,A.horseZ??2e3);_(v("breath",.86,ee=>{kt(ee,0,.79,1.38,98,667,.095,28),kt(ee,.03,.58,.35,460,2180,.073,21),kt(ee,.38,.46,.23,610,3600,.15)}),(.2+Se*.265)*ei(te,6),le,Ke(.81,1.07)+Se*.22)}if(D>.06&&he("rain",Ke(.038,.22))){const te=ze>.42?"tin":"drop";_(v(te,.118,le=>{te==="tin"&&Ht(le,0,[[906,.21,.056],[410,.35,.11],[1381,.16,.07]]),kt(le,0,.07,.99,1200,6800,.001)}),D*Ke(.014,.066),Ke(-1,1),Ke(.64,1.35))}if(D<.35&&!q&&he("birds",Ke(8,22),Ke(2,6))){const te=v("lark",.65,_2),le=Ke(.79,1.17),ee=Ke(-.88,.88);_(te,Ke(.035,.068),ee,le),Math.random()<.6&&_(te,.029,-ee,le*.9,Ke(.84,1.65))}if(J<18&&he("ripple",Ke(.13,.58))){const te=v("ripple",.34,le=>{kt(le,0,.32,.66,440,2770,.082);for(let ee=0;ee<12;ee++)Ht(le,Ke(.02,.24),[[Ke(520,2130),Ke(.036,.15),Ke(.018,.052)]])});_(te,.13*ei(J,9),oe+Ke(-.45,.45),Ke(.64,1.16))}if(C<25&&Ae>.022){const te=1-.035*(-100+C*13-k)/Math.max(2,Le);he("rail",.258)&&_(v("piston",.29,le=>{kt(le,.02,.26,.55,120,1980,.02),Ht(le,.003,[[94,.33,.14],[409,.13,.19],[1520,.11,.076]]),Ht(le,.096,[[126,.19,.19],[782,.12,.13]])}),.38*Ae,ge,te),C>1&&C<10&&he("steam",4.08)&&_(v("steam",1.75,le=>hu(le,!0)),.34*ei(Le,86),ge,te)}if(he("bell",Ke(51,86),3.1)){const[te,le]=ce(0,93),ee=v("bell",3.5,He=>Ht(He,0,[[209,.24,3.4],[418,.38,3],[421,.17,2.9],[499,.18,2.31],[627,.11,1.75],[841,.19,1.7],[1385,.17,.66]]));_(ee,.25*ei(te,95),le),_(ee,.21*ei(te,95),le,.998,1.36)}if(ue<98&&he("mill",.853)&&_(v("spoke",.91,te=>{Ht(te,0,[[86,.4,.28],[155,.26,.24],[511,.14,.144]]),kt(te,.11,.76,.58,440,2900,.095),kt(te,.34,.55,.23,236,966,.19,14)}),.56*ei(ue,31),j,Ke(.78,1)),A.ending==="print"&&he("press",1.12)){const[te,le]=ce(9,146);_(v("press",1,ee=>{Ht(ee,0,[[117,.51,.18],[311,.24,.14],[2260,.12,.12]]),Ht(ee,.183,[[81,.53,.29],[443,.18,.14],[851,.11,.12]]),kt(ee,.36,.59,.54,650,4700,.105),Ht(ee,.71,[[217,.19,.22],[483,.081,.24]])}),.51*ei(te,13),le)}if(q!==c&&(c=q,d(s.gain,q?1:0,q?.53:.24),f=0,u=0),q){if(he("riders",Ke(.087,.17))){const te=A.pursuer?ce(...A.pursuer)[1]:.46*Math.sin(C*1.3);T(W,!1,.059+.162*re,te+Ke(-.22,.22),.79)}if(u-=y,u<=0){u+=.246-re*.052;const te=[73.42,0,110,0,146.83,0,110,82.41,73.42,0,110,0,164.81,174.61,110,0],le=te[f%te.length];le&&x(le,.175+.09*re,0,f%4?-.23:.23,s),f%4===0&&_(v("drum",.49,ee=>{Ht(ee,0,[[56,.59,.45],[83,.31,.29],[133,.16,.21]]),kt(ee,0,.094,.54,92,710,.008)}),.42,0,1,0,s),f++}}}return{start:w,update:M,cue:E}}const Wa=i=>Math.round(222+i*1.14),Tl=i=>Math.round(263+i*1.14),xc=([i,e])=>Wa(i)+","+Tl(e),Ct=(i,e="")=>`<path d="${i}" ${e}/>`,vo=(i,e,t)=>`<svg viewBox="0 0 ${i} ${e}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${t}</svg>`,ji=(i,e)=>Array.from({length:i},(t,n)=>e(n)).join(""),$i='fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round"';function Wi(i,e,t,n){const s=sn(n),r=[[0,28],[14,17],[25,20],[49,3],[53,6],[59,5],[74,14],[80,11],[100,29]];let a="";for(let o=1;o<r.length;o++){const[l,c]=r[o-1],[h,f]=r[o];for(let u=l;u<h;u+=1+s()*.7){const p=c+(f-c)*(u-l)/(h-l),g=(28-p)*(.1+s()*.8)*(f>c?1:.43);a+=Ct(`M${u.toFixed(1)} ${p.toFixed(1)}l${(g*.56).toFixed(1)} ${g.toFixed(1)}`)}}return`<g transform="translate(${i} ${e}) scale(${t})" ${$i}>
    ${Ct("M"+r.map(o=>o.join(",")).join("L"))}
    <g stroke-width=".58">${a}</g></g>`}function Cr(i,e,t){return`<g transform="translate(${i} ${e}) scale(${t})" ${$i}>
    ${Ct("M0 0V-18M-3 -10L0 -17 3 -11M-5 -6L0 -13 5 -6M-6 -3L0 -10 6 -3M-4 -3L0 -7 4 -3M-2 -2L0 -5 2 -2")}</g>`}function ni(i,e,t,n){const s=sn(n);return ji(t,r=>Cr(Math.round(i+r*7),Math.round(e+s()*12),(.48+.53*s()).toFixed(2)))}function M2(i){const e=Pl.map(a=>Ct("M"+a.map(xc).join("L"))).join(""),t="M"+Array.from({length:101},(a,o)=>xc([(o-50)*4,In((o-50)*4)])).join("L"),n=(a,o,l,c,h,f="#422f24")=>{const u=l<Wa(a),p=u?"end":"start";return`<g fill="${f}">
      ${Ct(`M${xc([a,o])}L${l+(u?6:-6)} ${c-6}`,`stroke="${f}" stroke-width="1.3"`)}
      <circle cx="${Wa(a)}" cy="${Tl(o)}" r="3.8"/>
      <text x="${l}" y="${c}" text-anchor="${p}">${h}</text></g>`},s=Wa(i.x||0),r=Tl(i.z||0);return vo(444,505,`
    <g opacity=".62">
      ${Wi(7,31,1.34,1)}${Wi(77,52,.94,2)}${Wi(293,95,1.55,3)}
      ${Wi(-8,356,1.28,6)}${Wi(321,314,1.38,7)}
      ${ni(45,99,14,3)}${ni(316,155,12,5)}${ni(29,230,10,6)}${ni(116,272,7,7)}
      ${ni(303,294,14,11)}${ni(76,344,9,12)}${ni(367,440,9,15)}
    </g>
    <g ${$i} stroke="#316469">
      ${Ct(t,'stroke="#396965" stroke-width="12" opacity=".36"')}
      ${[-6,-3,3,6].map(a=>Ct(t,`stroke="#234845" stroke-width="0.8" opacity="${Math.abs(a)===6?1:.55}" transform="translate(0 ${a})"`)).join("")}
      ${Ct("M0 0Q-16 -37 -7 -54T-16 -102T-14 -175T-11 -281",'transform="translate(213 262)" stroke="#335955" stroke-width="4" opacity=".52"')}
    </g>
    <g fill="none" stroke="#783e24" stroke-width="3" stroke-linejoin="round">${e}</g>
    <g fill="none" stroke="#f5e3b5" stroke-width="1.3" stroke-dasharray="4 2">${e}</g>
    <g ${$i}>${Ct("M254 -1V505M258 -1V505",'stroke-width="1.4"')}
      ${ji(76,a=>Ct(`M252 ${a*6.7}h8`))}
      ${Ct("M250 237V289M262 237V289",'stroke-width="2.8"')}</g>
    <g fill="currentColor">
      ${ji(5,a=>`<rect x="202" y="${375+a*15}" width="10" height="12"/><rect x="231" y="${374+a*16}" width="13" height="10"/>`)}
      ${Ct("M192 51h26v11h-26zM198 44h13v6h-13z")}
    </g>
    <g transform="translate(378 56)" ${$i}>
      <circle r="25"/><circle r="21" stroke-dasharray="1 3"/>
      ${ji(8,a=>`<g transform="rotate(${a*45}) scale(${a%2?.6:1})">${Ct("M-5 0L0 -32L5 0")}${Ct("M-5 0L0 -32V0Z",'fill="currentColor"')}</g>`)}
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
      ${Ct("M0 -15V-9M0 9V15M-15 0H-9M9 0H15",'stroke="#8e2319" stroke-width="2"')}
    </g>
    <text x="14" y="487" style="font:italic 20px Georgia">Mercy Creek</text>
    <circle cx="334" cy="481" r="5" fill="#a93022"/><text x="346" y="487" style="font-size:16px">현재 위치</text>
  `)}function S2(){return vo(410,100,`
    <g opacity=".8">
      ${Wi(35,5,1.35,72)}${Wi(121,16,1.1,63)}${Wi(245,12,1,74)}
      ${ni(54,46,10,91)}${ni(159,56,11,83)}${ni(300,48,10,38)}
    </g>
    <g ${$i}>
      ${Ct("M20 58Q92 49 145 66T293 61T392 64M14 75Q76 57 133 74T281 72T398 76M88 93Q145 74 209 92M294 90Q313 86 366 88")}
      ${ji(25,i=>Ct(`M${i*14+32} ${68+Math.round(Math.sin(i*.54)*5+i%4*2)}l-19 5`))}
      ${Ct("M234 57V38L251 26L266 38H311V61M266 38V57M251 26H295L311 38M280 26V11H287V26M283 10Q301 -1 316 8T355 8M242 56V42H252V58")}
      ${ji(9,i=>Ct(`M${233+i*2} ${38-1.3*i}l16 0`))}
      ${ji(6,i=>Ct("M266 "+(40+i*3)+"h43"))}
      <g transform="translate(267 59)"><circle r="17" fill="#dbbd83"/><circle r="14"/>
      ${ji(14,i=>Ct("M0 -3V-16",`transform="rotate(${i*360/14})"`))}</g>
      ${Cr(44,69,3.1)}${Cr(29,68,2.3)}${Cr(367,65,2.8)}${Cr(348,66,1.8)}
    </g>`)}function w2(){return vo(100,100,`<g ${$i} transform="translate(50 50)">
    <circle r="46" stroke-width="3"/><circle r="40" stroke-width="4" stroke-dasharray="1.5 4"/>
    <circle r="33" stroke-width="1.5"/>
    ${Ct("M0 -31 L7 -9 30 -9 12 4 19 26 0 13 -19 26 -12 4 -30 -9 -7 -9Z",'fill="currentColor"')}
    <circle r="9" fill="#ddc388" stroke="none"/>
    <text text-anchor="middle" y="4" font-size="12" font-weight="bold" stroke="none" fill="currentColor">M</text>
  </g>`)}function _d(i){const e=vo(200,77,`
    <g ${$i}>
      ${Ct("M8 38C43 55 85 -9 51 9C32 19 21 43 61 29C77 23 23 38 18 54C15 70 51 53 60 45M66 50L66 48M42 24C68 2 97 13 87 60Q104 43 130 7C144 -9 147 13 118 34C96 50 102 61 118 46C129 34 120 33 111 42Q102 56 123 40Q115 57 130 44C160 16 166 -5 146 20C130 39 123 65 158 36C164 25 145 36 147 45C149 54 159 50 191 25",'stroke-width="2.2"')}
      ${Ct("M22 67Q105 44 186 60M41 69Q135 52 162 65",'stroke-width="1.5"')}
    </g>`);return`<div class="ld-sign"><span>${i}</span>
    <div aria-label="E. Vale 서명">${e}</div></div>`}function E2(i){const e=[i.ink&&"마른 개울에 물이 돈다. 붉은 자국을 손끝으로 비벼 보니 잉크 냄새가 났다.",i.stable&&"마구간 주인 말로는 토비가 빌린 말의 왼쪽 뒷편자가 깨졌다.",i.tracks&&"왼쪽에 홈이 난 발굽 자국이 북쪽으로 이어진다.",i.witness&&!i.proof&&!i.law&&"메이가 제재소 수문이 열렸다고 했다.",i.cloth&&"울타리의 천에도 그 붉은 잉크가 묻었다. 북쪽에서 물레가 돈다.",i.law&&!i.proof&&"토비를 넘기면 48달러 빚을 지워 준단다. 말의 압류표를 뗄 수 있다.",i.proof&&"토비가 내민 교정쇄. 물도 급료도 회사로 흘러갔다. 보안관은 왜 입을 다물었을까?"].filter(Boolean);return`<span class="ld-fine">A LETTER CARRIER’S FIELD BOOK</span>
    <h2>넬의 수첩</h2>
    <div class="ld-art">${S2()}</div>
    <div class="ld-notes">
    ${e.length?e.map(t=>`<p>${t}</p>`).join(""):"<p>밤새 비 한 방울 안 왔는데 개울에서 물소리가 난다. 말도 무언가 맡은 모양이다.</p><p>북쪽 둑에 내려가 볼까. 남쪽 마을에서는 벌써 종이 울린다.</p>"}
    </div>
    <div class="ld-debt">${i.ending==="law"?"빚 청산 · 인쇄소 봉쇄":i.ending==="print"?"호외 발행 · 남은 빚 $48":"마구간에 갚을 돈　$48"}</div>`}function T2(i){return`<div class="ld-framed">
    <span class="ld-fine">★　MERCY CREEK COUNTY　★</span>
    <h2>SHERIFF’S OFFICE</h2>
    <div class="ld-sub"><b>제 48 호</b>　1894년 늦여름　<b>${i.law?"원본":"보관용 사본"}</b></div>
    <h3>인쇄공 인도 의뢰서</h3>
    <p>철도 노동자의 급료를 훔친 혐의로 인쇄공 토비를 수배한다. 신병을 확보하는 즉시 보안관 사무소로 인도할 것.</p>
    <p>${i.law?"우편 기수 넬이 그를 데려올 경우, 마구간에 진 빚 전액을 본관이 대신 갚는다.":"토비를 데려오는 우편 기수에게는 아래 금액을 수고비로 지급할 것을 약속한다."}</p>
    <div class="ld-price">FORTY-EIGHT DOLLARS <strong>$48</strong></div>
    <div class="ld-seal">${w2()}</div>
    ${_d("보안관 서명")}
    </div>`}function A2(){return`<div class="ld-proof">
    <span class="ld-fine">EST. 1886   ❖   THE INDEPENDENT WEEKLY</span>
    <h2>The Mercy Press</h2>
    <div class="ld-sub"><b>호외</b>　　　　머시 크리크　　　　<b>교정쇄</b></div>
    <h3>누가 물을 훔쳤나</h3>
    <p>철도회사는 농가의 수로를 막고 기관차 급수탑으로 물길을 돌렸다. 농부들에게 돌아갈 물은 한 방울도 남지 않았다.</p>
    <p>장부에는 급료를 지급했다고 적혀 있다. 회사가 숨긴 전표는 달랐다.</p>
    <div class="ld-receipt">급료 전액을 수로 공사비로 전용함</div>
    ${_d("전표 승인자")}
    </div>`}let Da;function R2(){if(Da)return Da;const i=document.createElement("canvas");i.width=i.height=280;const e=i.getContext("2d"),t=sn(431),n=e.createImageData(280,280);for(let s=0;s<n.data.length;s+=4)n.data[s]=65,n.data[s+1]=39,n.data[s+2]=13,n.data[s+3]=t()**4*55;e.putImageData(n,0,0),e.strokeStyle="rgba(85,52,19,.10)";for(let s=0;s<680;s++){e.beginPath(),e.lineWidth=t();const r=t()*280,a=t()*280;e.moveTo(r,a),e.lineTo(r+t()*10-5,a+t()*4-2),e.stroke()}return Da="url("+i.toDataURL()+")",Da}let Ws;function fu(){Ws&&(Ws.events.abort(),Ws.overlay.remove(),Ws.previous?.focus?.({preventScroll:!0}),Ws=null)}function C2(i,e){fu();const t=document.createElement("section"),n=document.activeElement,s=new AbortController,r={signal:s.signal};Ws={overlay:t,events:s,previous:n},t.id="mc-ledger",t.setAttribute("role","dialog"),t.setAttribute("aria-modal","true"),t.setAttribute("aria-label","넬의 여행 기록"),t.style.setProperty("--fibre",R2());const a=!!(i.law||i.proof);let o=i.page==="map"||!a,l=!1,c=!1;t.innerHTML=`<div class="ld-desk">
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
  </div>`,document.body.appendChild(t);const h=m=>t.querySelector(m),f=h(".ld-spread"),u=()=>t.style.setProperty("--fit",Math.min(innerWidth/1080,innerHeight/728,1.6));function p(){f.classList.toggle("ld-compare",l),h("footer").innerHTML=o||!i.proof?`<span>${a?"<kbd>←</kbd> <kbd>→</kbd>　쪽 넘기기":"여정에서 발견한 단서를 이곳에 적는다."}</span>`:l?'<span>두 서명 모두 E. 베일이다. 보안관은 돈의 행방을 알고 있었다.</span><button data-action="compare">표시 지우기</button>':'<button data-action="compare"><kbd>Space</kbd>　두 서명 대조하기</button>'}function g(){t.querySelectorAll("header [data-action]:not([data-action=close])").forEach(v=>{v.setAttribute("aria-pressed",String(v.dataset.action===(o?"map":"papers")))});const m=o?`<div class="ld-map">${M2(i)}</div>`:T2(i),d=!o&&i.proof?A2():E2(i);f.innerHTML=`<article>${m}</article><article>${d}</article>`,p()}function b(m){m==="close"?(fu(),e?.()):m==="compare"?!o&&i.proof&&(l=!l,p(),h("footer button")?.focus({preventScroll:!0})):a&&o!==(m==="map")&&(o=m==="map",l=!1,g(),h("button[data-action="+m+"]")?.focus({preventScroll:!0}))}t.addEventListener("click",m=>{const d=m.target.closest("button");d?b(d.dataset.action):m.target.closest(".ld-sign")&&b("compare")},r),window.addEventListener("keydown",m=>{if(!(m.ctrlKey||m.altKey||m.metaKey)&&(m.stopImmediatePropagation(),m.preventDefault(),!m.repeat&&(m.code==="Escape"&&b("close"),(m.code==="Enter"||m.code==="NumpadEnter")&&(b(c&&document.activeElement?.dataset.action||"close"),c=!1),m.code==="KeyM"&&b("map"),(m.code==="ArrowLeft"||m.code==="ArrowRight")&&b(o?"papers":"map"),m.code==="Space"&&(b(c&&document.activeElement?.dataset.action||"compare"),c=!1),m.code==="Tab"))){c=!0;const d=[...t.querySelectorAll("button")],v=d.indexOf(document.activeElement)+(m.shiftKey?-1:1);d[(v+d.length)%d.length].focus()}},{...r,capture:!0}),window.addEventListener("resize",u,r),u(),g(),h("button[aria-pressed=true]").focus({preventScroll:!0})}const Je=i=>document.getElementById(i),{PI:yd,abs:Bs,cos:P2,sin:L2,round:_c}=Math,Fe=Je("compass").getContext("2d"),D2=[0,1].map(i=>{const e=document.createElement("div");return e.className="way"+(i?" extra":""),Je("markers").append(e),e}),Hs=new F;function Ia(i,e,t,n){Fe.beginPath(),Fe.arc(0,0,i,0,2*yd),n&&(Fe.fillStyle=n,Fe.fill()),Fe.strokeStyle=e,Fe.lineWidth=t,Fe.stroke()}function hs(i,e,t){Fe.beginPath();for(const n of i)Fe.lineTo(n[0],n[1]);Fe.strokeStyle=e,Fe.lineWidth=t,Fe.stroke()}function I2(i,e,t){const n="#362618",s="#f0cd88";Fe.setTransform(1,0,0,1,207,207),Fe.clearRect(-207,-207,414,414),Ia(191,n,6,"#1f1a14ee"),Ia(182,s,2),Fe.save(),Fe.rotate(-e),Ia(151,"#b09367",3,"#dbbf87"),Fe.save(),Fe.clip(),Fe.scale(2.18,2.18),Fe.translate(-i.x,-i.z);const r=[];for(let a=-150;a<=150;a+=2)r.push([a,In(a)]);hs(r,"#776e50",11),hs(r,"#6e9390",9);for(const a of Pl)hs(a,"#9e794f",2.9),hs(a,"#ffe0a2",1.52);hs([[30,-300],[30,300]],n,1.7),Fe.setLineDash([1,2]),hs([[30,-300],[30,300]],n,3.2),Fe.setLineDash([]),Fe.fillStyle="#71523b";for(let a=0;a<6;a++)for(const o of[-19,9])Fe.fillRect(o,101+a*13,10,9);Fe.fillRect(-16,-193,19,13);for(const a of["stable","law","print","proof","witness"])Fe.save(),Fe.translate(...An[a].slice(0,2)),Ia(2,"#f5db9d",.7,n),Fe.restore();Fe.restore(),Fe.fillStyle=s,Fe.textAlign="center",Fe.textBaseline="middle",Fe.font="bold 23px Georgia";for(let a=0;a<48;a++)a%12===0?Fe.fillText("NESW"[a/12],0,-166):hs([[0,-154],[0,-(a%3?159:166)]],s,1.8),Fe.rotate(yd/24);t.forEach((a,o)=>{const l=Br(i,An[a]),c=gt(vs(i,An[a])*2.18,19,138);Fe.save(),Fe.translate(L2(l)*c,-P2(l)*c),Fe.rotate(.785),Fe.fillStyle=o?"#8c3021":"#ffe494",Fe.strokeStyle=n,Fe.lineWidth=4,Fe.fillRect(-9,-9,18,18),Fe.strokeRect(-9,-9,18,18),Fe.restore()}),Fe.rotate(i.yaw),Fe.beginPath(),Fe.moveTo(0,-19),Fe.lineTo(12,14),Fe.lineTo(0,9),Fe.lineTo(-12,14),Fe.closePath(),Fe.fillStyle=n,Fe.fill(),Fe.lineWidth=2,Fe.strokeStyle="#fff2d3",Fe.stroke(),Fe.restore()}function Tr(i,e){Je(i).textContent!==e&&(Je(i).textContent=e)}function yc(i,e){Je(i).innerHTML!==e&&(Je(i).innerHTML=e)}function Al(i,e,t,n){if(Je("hud").hidden=!!(n.hide||n.talk||n.pause||n.fail||n.book||e.inspecting),Je("hud").hidden)return;const[s,r,...a]=zd(i),o=pu(i),l=i.phase==="chase";Tr("title",s),Tr("goal",r),Tr("act",i.ending?"EPILOGUE":i.phase==="choose"?"THE VERDICT":l?"THE PURSUIT":"MERCY CREEK"),I2(i,t,a),D2.forEach((h,f)=>{const u=a[f];if(h.hidden=!0,!u)return;const p=An[u],g=vs(i,p);if(g<6||Bs(oo(t,Br(i,p)))>1.25||(Hs.set(p[0],dt(...p)+1.93,p[1]).project(e.camera),Bs(Hs.x)>.9||Bs(Hs.y)>.78||Hs.z>1))return;h.hidden=!1,h.style.left=50+Hs.x*50+"%",h.style.top=50-Hs.y*50+"%";const b=p[2]+"　"+_c(g)+" m<i></i>";h.innerHTML!==b&&(h.innerHTML=b)});const c=Bs(i.speed);Tr("pace",i.z>=89?"MERCY":i.z<-156?"MILL":i.x>21&&Bs(i.z)<28?"RAIL":Bs(i.z)<18?"CREEK":"PRAIRIE"),Tr("gait",i.mounted?c>8?"전력 질주":c>5?"구보":c>3?"속보":i.speed<0?"후진":c>.12?"평보":"클로버":"넬"),Je("energy").style.width=100*i.stamina+"%",Je("energy").style.background=i.stamina<.2?"#d25028":"",yc("mountHint",l?"마을까지 "+_c(vs(i,An.home))+" m":i.mounted?"<kbd>F</kbd> 내리기":Math.hypot(i.x-i.horseX,i.z-i.horseZ)<3.8?"<kbd>F</kbd> 말 타기":"<kbd>H</kbd> 말 부르기"),Je("danger").hidden=!l,l&&(Je("danger").querySelector("span").textContent=_c(3+(1-i.danger)*19)+" m",Je("danger").querySelector(".meter div").style.width=100*i.danger+"%"),yc("context",o?"<kbd>E</kbd>"+(i.phase==="read"&&o==="proof"?"마을로 출발":An[o][2]+(["ink","cloth","tracks","print"].includes(o)?" 조사":" 대화")):""),yc("tips",l?"<kbd>Shift</kbd> 질주　<kbd>S</kbd> 제동":i.travel<35?"<kbd>W</kbd> 전진　<kbd>A</kbd><kbd>D</kbd> 회전　<kbd>Shift</kbd> 질주　드래그로 둘러보기":"")}const Md="mercy-creek-v1",oi=new Set,vn=y2();let Ze=Od(localStorage.getItem(Md)),yt,Ua=!1,qi=null,Sd=!1,Rl,so=[],wd=0;const Ge={talk:null,pause:!1,fail:!1,book:!1,hide:!1},Js=()=>Ge.talk||Ge.pause||Ge.fail||Ge.book;function ci(i){Je("toast").textContent=i,Je("toast").style.opacity=1,clearTimeout(Rl),Rl=setTimeout(()=>Je("toast").style.opacity=0,3300)}function Ci(){if(!Ge.fail)try{localStorage.setItem(Md,Fd(Ze)),wd=Ze.time}catch{ci("이 브라우저에서 저장할 수 없습니다")}}function Pr(i){oi.clear(),Ge.pause=i,Je("pause").hidden=!i,Je("reset").textContent="새로운 여정",i&&Ci()}function ro(i=!1){oi.clear(),Ge.book=!0,vn.cue("paper"),C2({...Ze,page:i?"map":""},()=>{Ge.book=!1,vn.cue("paper"),Ze.phase==="read"&&ci("토비에게 다시 말을 걸어 출발하세요")})}function U2(){const i=pu(Ze);if(!i){ci("조금 더 가까이 다가가세요");return}oi.clear(),Ze.speed=0,Ge.talk=i,qi={text:Bd(Ze,i),line:0},vn.cue(["ink","cloth","tracks"].includes(i)?"clue":"talk"),Je("talk").hidden=!1,Ed()}function Ed(){const i=Je("talk");i.querySelector("h2").textContent=An[Ge.talk][2],i.querySelector("p").textContent=qi.text[qi.line],i.querySelector("footer").innerHTML="<kbd>E</kbd> "+(qi.line<qi.text.length-1?"다음":Ze.phase==="choose"?"선택 확정":"계속")+"　 <kbd>Esc</kbd> 물러나기"}function Cl(i=!1){if(!i&&++qi.line<qi.text.length){Ed();return}const e=Ge.talk;if(Ge.talk=null,Je("talk").hidden=!0,qi=null,i)return;const t=Hd(Ze,e);Ci(),t==="epilogue"&&(vn.cue("finish"),ci("여정 완료　·　비가 지운 길")),t==="book"&&ro(),t==="ride"&&(yt.reset(Math.PI),ci("남쪽으로 달려요!　Shift + W")),t==="end"&&(vn.cue("finish"),yt.reset(Ze.yaw),ci("다음 날 아침　·　"+(Ze.ending==="print"?"첫 호외가 나오다":"인쇄소가 문을 닫다")))}function Td(){oi.clear(),mu(Ze),Ge.fail=!1,Je("lost").hidden=!0,yt.reset(Ze.yaw),Ci()}function N2(i){if(!yt||Ge.book)return;vn.start();const e=i.code;if(!i.repeat){if(Ge.fail){(e==="Enter"||e==="KeyE"||e==="Space")&&Td();return}if(Ge.talk){e==="Escape"?Cl(!0):["KeyE","Enter","Space"].includes(e)&&Cl();return}if(e==="Escape"&&yt.inspecting&&!Ge.pause){yt.inspect(Ze);return}if(e==="Escape"){Pr(!Ge.pause);return}if(!Ge.pause&&!(Ge.climb&&["KeyE","KeyF","KeyH"].includes(e))){if((e==="KeyZ"||e==="KeyN")&&!Ge.climb){yt.inspect(Ze,e==="KeyN"?"nell":"clove")?(Ge.photo&&(Ge.hide=!1),Ge.photo=!1):ci(e==="KeyN"?"멈추면 넬을 가까이 볼 수 있습니다":"클로버 곁에 멈추면 가까이 볼 수 있습니다");return}if(oi.add(e),e==="KeyF"){const t={...Ze};if(Vd(Ze,yt.blocks)){const n=Ze.mounted?t:Ze;Ge.climb={x:n.x,z:n.z,yaw:n.yaw,ground:dt(n.x,n.z),elapsed:0,lift:Ze.mounted?0:1},vn.cue("mount"),Ci()}else ci(Ze.phase==="chase"?"추격 중에는 내릴 수 없습니다":"말 가까이의 평지에서 시도하세요")}e==="KeyH"&&!Ze.mounted&&(vn.cue("whistle"),Ze.call=!0),e==="KeyE"&&U2(),e==="KeyP"&&(Ge.photo=!Ge.photo,Ge.hide=Ge.photo),e==="KeyV"&&(Ge.hide=!Ge.hide),(e==="KeyM"||e==="KeyJ")&&ro(e==="KeyM")}}}function k2(){const i=Je("quality");i.value=yt.quality,i.disabled=!yt.canHDR,i.onchange=()=>{yt.setQuality(i.value),ao=!1},addEventListener("resize",()=>{ao=!1});for(const e of["sens","volume"]){const t=Je(e);t.value=localStorage.getItem("mc-"+e)??t.value,t.oninput=()=>localStorage.setItem("mc-"+e,t.value)}addEventListener("keydown",N2),addEventListener("keyup",e=>oi.delete(e.code)),addEventListener("blur",()=>{oi.clear(),Ua=!1}),document.addEventListener("visibilitychange",()=>{document.hidden&&(oi.clear(),Ci(),Js()||Pr(!0),vn.update(.01,{...Ze,volume:0,paused:!0}))}),addEventListener("pagehide",Ci),addEventListener("pointerdown",()=>vn.start()),Je("game").onpointerdown=e=>{Ua=!0,Je("game").setPointerCapture(e.pointerId)},addEventListener("pointerup",()=>Ua=!1),addEventListener("pointermove",e=>{!Js()&&Ua&&yt.orbit(e.movementX*.005*Je("sens").value,e.movementY*.004*Je("sens").value)}),Je("game").onwheel=e=>{Js()||yt.zoom(Math.sign(e.deltaY)*.104)},Je("talk").onclick=()=>Cl(),Je("retry").onclick=Td,Je("menuBtn").onclick=()=>Pr(!0),Je("bookBtn").onclick=()=>ro(),Je("mapBtn").onclick=()=>ro(!0),Je("resume").onclick=()=>Pr(!1),Je("reset").onclick=()=>{if(Je("reset").textContent==="새로운 여정"){Je("reset").textContent="저장 덮어쓰고 시작";return}clearTimeout(Rl),Je("toast").style.opacity=0,Ze=wc(),Ci(),Pr(!1),Ge.photo=!1,Ge.climb=null,Ge.hide=!1,yt.reset(1.02,.13)}}function F2(i){if(Ge.climb){const n=Ge.climb;n.elapsed+=i;const s=ut(0,.79,n.elapsed);n.lift=Ze.mounted?s:1-s,s>=1&&(Ge.climb=null);return}const e=(...n)=>n.some(s=>oi.has(s)),t={forward:+e("KeyW","ArrowUp")-e("KeyS","ArrowDown"),steer:+e("KeyD","ArrowRight")-e("KeyA","ArrowLeft"),run:e("ShiftLeft","ShiftRight"),slow:e("KeyC"),trot:e("KeyX")};for(;i>1e-6;){const n=Math.min(.016666666666666666,i);i-=n;const s=Gd(Ze,t,yt.blocks,n);if(s==="caught"){oi.clear(),vn.cue("fail"),Ge.fail=!0,Je("lost").hidden=!1;return}s==="escape"&&(vn.cue("finish"),ci("따돌렸다. 이제 토비의 운명은 내 손에 달렸다."),Ci())}Ze.time-wd>4&&Ze.phase!=="chase"&&Ci()}let Xa,ao=!1;function Ad(i){const e=Math.max(0,i-Xa),t=Math.min(.1,e*.001);if(Xa=Math.max(Xa,i),Js()||(F2(t),Sd&&so.length<1e4&&so.push(e)),!Js()||!ao||Ge.talk){const n=yt.draw(t,Ze,Ge);Al(Ze,yt,n.yaw,Ge),vn.update(t,{...Ze,...n,volume:+Je("volume").value,paused:Ge.pause||Ge.fail||Ge.book,chase:Ze.phase==="chase",surface:Wd(Ze)})}else Al(Ze,yt,0,Ge);ao=Js(),requestAnimationFrame(Ad)}async function O2(i){i("넬과 클로버, 초원을 준비합니다"),yt=await b2(Je("game")),Ze.time>0&&yt.reset(Ze.yaw),i("철교와 마을을 불러옵니다"),await yt.preload(i),yt.draw(0,Ze,Ge);const e=yt.draw(0,Ze,Ge);Al(Ze,yt,e.yaw,Ge),Je("gate").classList.add("present"),await yt.present(),k2(),vn.start();const t=performance.now();Xa=t,Ze.time>0&&Ze.phase!=="chase"&&ci("저장된 여정을 이어갑니다"),requestAnimationFrame(Ad),Sd=!0,location.search.includes("measure")&&(window.mercy={get state(){return{...Ze}},get ui(){return{...Ge}},get frames(){return so.slice()},resetFrames(){so=[]},info:()=>yt.info(),gpu:yt.gpu,ready:t,blocks:yt.blocks})}const B2=Object.freeze(Object.defineProperty({__proto__:null,boot:O2},Symbol.toStringTag,{value:"Module"}));export{_h as A,ot as B,Ce as C,Ot as D,Ye as F,Xn as G,Vu as L,Ei as M,js as N,f0 as P,Un as R,Pt as S,ju as T,Vl as U,Re as V,$t as a,ft as b,Rt as c,sh as d,ir as e,an as f,$n as g,Wn as h,Zl as i,B2 as j,Hf as m};
