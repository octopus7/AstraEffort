(()=>{var vm=Object.defineProperty;var ym=(n,e,t)=>e in n?vm(n,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):n[e]=t;var er=(n,e,t)=>ym(n,typeof e!="symbol"?e+"":e,t);var uf=0,xh=1,ff=2;var _h=1,hl=2,pi=3,Nn=0,ln=1,an=2,Bi=0,Ts=1,Er=2,vh=3,yh=4,df=5,es=100,pf=101,mf=102,gf=103,xf=104,_f=200,vf=201,yf=202,Mf=203,La=204,Da=205,bf=206,Sf=207,wf=208,Tf=209,Ef=210,Af=211,Cf=212,Rf=213,If=214,ul=0,fl=1,dl=2,Es=3,pl=4,ml=5,gl=6,xl=7,_l=0,Pf=1,Lf=2,Oi=0,Df=1,Uf=2,Ff=3,Nf=4,Bf=5,Of=6,kf=7;var Mh=300,Ds=301,Us=302,vl=303,yl=304,Do=306,ts=1e3,Qi=1001,Ua=1002,Tn=1003,zf=1004;var Uo=1005;var mn=1006,Ml=1007;var mi=1008;var ni=1009,bh=1010,Sh=1011,Ar=1012,bl=1013,as=1014,ii=1015,Cr=1016,Sl=1017,wl=1018,Rr=1020,wh=35902,Th=35899,Eh=1021,Ah=1022,qn=1023,vr=1026,Ir=1027,Tl=1028,El=1029,Ch=1030,Al=1031;var Cl=1033,Fo=33776,No=33777,Bo=33778,Oo=33779,Rl=35840,Il=35841,Pl=35842,Ll=35843,Dl=36196,Ul=37492,Fl=37496,Nl=37808,Bl=37809,Ol=37810,kl=37811,zl=37812,Vl=37813,Hl=37814,Gl=37815,Wl=37816,Xl=37817,ql=37818,Yl=37819,Zl=37820,Jl=37821,Kl=36492,$l=36494,jl=36495,Ql=36283,ec=36284,tc=36285,nc=36286;var co=2300,Fa=2301,Pa=2302,ch=2400,hh=2401,uh=2402;var Vf=3200,Hf=3201;var ic=0,Gf=1,ki="",Ot="srgb",As="srgb-linear",ho="linear",vt="srgb";var ws=7680;var fh=519,Wf=512,Xf=513,qf=514,Rh=515,Yf=516,Zf=517,Jf=518,Kf=519,Na=35044,vn=35048;var Ih="300 es",ti=2e3,uo=2001;var Li=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},cn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Ou=1234567,ro=Math.PI/180,Cs=180/Math.PI;function Ii(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(cn[n&255]+cn[n>>8&255]+cn[n>>16&255]+cn[n>>24&255]+"-"+cn[e&255]+cn[e>>8&255]+"-"+cn[e>>16&15|64]+cn[e>>24&255]+"-"+cn[t&63|128]+cn[t>>8&255]+"-"+cn[t>>16&255]+cn[t>>24&255]+cn[i&255]+cn[i>>8&255]+cn[i>>16&255]+cn[i>>24&255]).toLowerCase()}function ot(n,e,t){return Math.max(e,Math.min(t,n))}function Ph(n,e){return(n%e+e)%e}function Mm(n,e,t,i,s){return i+(n-e)*(s-i)/(t-e)}function bm(n,e,t){return n!==e?(t-n)/(e-n):0}function oo(n,e,t){return(1-t)*n+t*e}function Sm(n,e,t,i){return oo(n,e,1-Math.exp(-t*i))}function wm(n,e=1){return e-Math.abs(Ph(n,e*2)-e)}function Tm(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*(3-2*n))}function Em(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*n*(n*(n*6-15)+10))}function Am(n,e){return n+Math.floor(Math.random()*(e-n+1))}function Cm(n,e){return n+Math.random()*(e-n)}function Rm(n){return n*(.5-Math.random())}function Im(n){n!==void 0&&(Ou=n);let e=Ou+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Pm(n){return n*ro}function Lm(n){return n*Cs}function Dm(n){return(n&n-1)===0&&n!==0}function Um(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function Fm(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function Nm(n,e,t,i,s){let r=Math.cos,o=Math.sin,a=r(t/2),l=o(t/2),c=r((e+i)/2),h=o((e+i)/2),u=r((e-i)/2),f=o((e-i)/2),d=r((i-e)/2),g=o((i-e)/2);switch(s){case"XYX":n.set(a*h,l*u,l*f,a*c);break;case"YZY":n.set(l*f,a*h,l*u,a*c);break;case"ZXZ":n.set(l*u,l*f,a*h,a*c);break;case"XZX":n.set(a*h,l*g,l*d,a*c);break;case"YXY":n.set(l*d,a*h,l*g,a*c);break;case"ZYZ":n.set(l*g,l*d,a*h,a*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function ei(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function xt(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}var Be={DEG2RAD:ro,RAD2DEG:Cs,generateUUID:Ii,clamp:ot,euclideanModulo:Ph,mapLinear:Mm,inverseLerp:bm,lerp:oo,damp:Sm,pingpong:wm,smoothstep:Tm,smootherstep:Em,randInt:Am,randFloat:Cm,randFloatSpread:Rm,seededRandom:Im,degToRad:Pm,radToDeg:Lm,isPowerOfTwo:Dm,ceilPowerOfTwo:Um,floorPowerOfTwo:Fm,setQuaternionFromProperEuler:Nm,normalize:xt,denormalize:ei},me=class n{constructor(e=0,t=0){n.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=ot(this.x,e.x,t.x),this.y=ot(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=ot(this.x,e,t),this.y=ot(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ot(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(ot(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*i-o*s+e.x,this.y=r*s+o*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},St=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,o,a){let l=i[s+0],c=i[s+1],h=i[s+2],u=i[s+3],f=r[o+0],d=r[o+1],g=r[o+2],x=r[o+3];if(a===0){e[t+0]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u;return}if(a===1){e[t+0]=f,e[t+1]=d,e[t+2]=g,e[t+3]=x;return}if(u!==x||l!==f||c!==d||h!==g){let m=1-a,p=l*f+c*d+h*g+u*x,v=p>=0?1:-1,y=1-p*p;if(y>Number.EPSILON){let T=Math.sqrt(y),w=Math.atan2(T,p*v);m=Math.sin(m*w)/T,a=Math.sin(a*w)/T}let _=a*v;if(l=l*m+f*_,c=c*m+d*_,h=h*m+g*_,u=u*m+x*_,m===1-a){let T=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=T,c*=T,h*=T,u*=T}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,i,s,r,o){let a=i[s],l=i[s+1],c=i[s+2],h=i[s+3],u=r[o],f=r[o+1],d=r[o+2],g=r[o+3];return e[t]=a*g+h*u+l*d-c*f,e[t+1]=l*g+h*f+c*u-a*d,e[t+2]=c*g+h*d+a*f-l*u,e[t+3]=h*g-a*u-l*f-c*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(i/2),h=a(s/2),u=a(r/2),f=l(i/2),d=l(s/2),g=l(r/2);switch(o){case"XYZ":this._x=f*h*u+c*d*g,this._y=c*d*u-f*h*g,this._z=c*h*g+f*d*u,this._w=c*h*u-f*d*g;break;case"YXZ":this._x=f*h*u+c*d*g,this._y=c*d*u-f*h*g,this._z=c*h*g-f*d*u,this._w=c*h*u+f*d*g;break;case"ZXY":this._x=f*h*u-c*d*g,this._y=c*d*u+f*h*g,this._z=c*h*g+f*d*u,this._w=c*h*u-f*d*g;break;case"ZYX":this._x=f*h*u-c*d*g,this._y=c*d*u+f*h*g,this._z=c*h*g-f*d*u,this._w=c*h*u+f*d*g;break;case"YZX":this._x=f*h*u+c*d*g,this._y=c*d*u+f*h*g,this._z=c*h*g-f*d*u,this._w=c*h*u-f*d*g;break;case"XZY":this._x=f*h*u-c*d*g,this._y=c*d*u-f*h*g,this._z=c*h*g+f*d*u,this._w=c*h*u+f*d*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],o=t[1],a=t[5],l=t[9],c=t[2],h=t[6],u=t[10],f=i+a+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(o-s)*d}else if(i>a&&i>u){let d=2*Math.sqrt(1+i-a-u);this._w=(h-l)/d,this._x=.25*d,this._y=(s+o)/d,this._z=(r+c)/d}else if(a>u){let d=2*Math.sqrt(1+a-i-u);this._w=(r-c)/d,this._x=(s+o)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+u-i-a);this._w=(o-s)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(ot(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,o=e._w,a=t._x,l=t._y,c=t._z,h=t._w;return this._x=i*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-i*c,this._z=r*h+o*c+i*l-s*a,this._w=o*h-i*a-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let i=this._x,s=this._y,r=this._z,o=this._w,a=o*e._w+i*e._x+s*e._y+r*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=i,this._y=s,this._z=r,this;let l=1-a*a;if(l<=Number.EPSILON){let d=1-t;return this._w=d*o+t*this._w,this._x=d*i+t*this._x,this._y=d*s+t*this._y,this._z=d*r+t*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,a),u=Math.sin((1-t)*h)/c,f=Math.sin(t*h)/c;return this._w=o*u+this._w*f,this._x=i*u+this._x*f,this._y=s*u+this._y*f,this._z=r*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},C=class n{constructor(e=0,t=0,i=0){n.prototype.isVector3=!0,this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(ku.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(ku.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*s-a*i),h=2*(a*t-r*s),u=2*(r*i-o*t);return this.x=t+l*c+o*u-a*h,this.y=i+l*h+a*c-r*u,this.z=s+l*u+r*h-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=ot(this.x,e.x,t.x),this.y=ot(this.y,e.y,t.y),this.z=ot(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=ot(this.x,e,t),this.y=ot(this.y,e,t),this.z=ot(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ot(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,o=t.x,a=t.y,l=t.z;return this.x=s*l-r*a,this.y=r*o-i*l,this.z=i*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Nc.copy(this).projectOnVector(e),this.sub(Nc)}reflect(e){return this.sub(Nc.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(ot(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Nc=new C,ku=new St,Ke=class n{constructor(e,t,i,s,r,o,a,l,c){n.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,o,a,l,c)}set(e,t,i,s,r,o,a,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=a,h[3]=t,h[4]=r,h[5]=l,h[6]=i,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,o=i[0],a=i[3],l=i[6],c=i[1],h=i[4],u=i[7],f=i[2],d=i[5],g=i[8],x=s[0],m=s[3],p=s[6],v=s[1],y=s[4],_=s[7],T=s[2],w=s[5],A=s[8];return r[0]=o*x+a*v+l*T,r[3]=o*m+a*y+l*w,r[6]=o*p+a*_+l*A,r[1]=c*x+h*v+u*T,r[4]=c*m+h*y+u*w,r[7]=c*p+h*_+u*A,r[2]=f*x+d*v+g*T,r[5]=f*m+d*y+g*w,r[8]=f*p+d*_+g*A,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8];return t*o*h-t*a*c-i*r*h+i*a*l+s*r*c-s*o*l}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],u=h*o-a*c,f=a*l-h*r,d=c*r-o*l,g=t*u+i*f+s*d;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/g;return e[0]=u*x,e[1]=(s*c-h*i)*x,e[2]=(a*i-s*o)*x,e[3]=f*x,e[4]=(h*t-s*l)*x,e[5]=(s*r-a*t)*x,e[6]=d*x,e[7]=(i*l-c*t)*x,e[8]=(o*t-i*r)*x,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*o+c*a)+o+e,-s*c,s*l,-s*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(Bc.makeScale(e,t)),this}rotate(e){return this.premultiply(Bc.makeRotation(-e)),this}translate(e,t){return this.premultiply(Bc.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Bc=new Ke;function Lh(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function fo(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function $f(){let n=fo("canvas");return n.style.display="block",n}var zu={};function yr(n){n in zu||(zu[n]=!0,console.warn(n))}function jf(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}var Vu=new Ke().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Hu=new Ke().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Bm(){let n={enabled:!0,workingColorSpace:As,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===vt&&(s.r=Pi(s.r),s.g=Pi(s.g),s.b=Pi(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===vt&&(s.r=_r(s.r),s.g=_r(s.g),s.b=_r(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===ki?ho:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return yr("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return yr("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[As]:{primaries:e,whitePoint:i,transfer:ho,toXYZ:Vu,fromXYZ:Hu,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Ot},outputColorSpaceConfig:{drawingBufferColorSpace:Ot}},[Ot]:{primaries:e,whitePoint:i,transfer:vt,toXYZ:Vu,fromXYZ:Hu,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Ot}}}),n}var dt=Bm();function Pi(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function _r(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var tr,Ba=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{tr===void 0&&(tr=fo("canvas")),tr.width=e.width,tr.height=e.height;let s=tr.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=tr}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=fo("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Pi(r[o]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(Pi(t[i]/255)*255):t[i]=Pi(t[i]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Om=0,Mr=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Om++}),this.uuid=Ii(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Oc(s[o].image)):r.push(Oc(s[o]))}else r=Oc(s);i.url=r}return t||(e.images[this.uuid]=i),i}};function Oc(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Ba.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var km=0,kc=new C,gn=class n extends Li{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=Qi,s=Qi,r=mn,o=mi,a=qn,l=ni,c=n.DEFAULT_ANISOTROPY,h=ki){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:km++}),this.uuid=Ii(),this.name="",this.source=new Mr(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new me(0,0),this.repeat=new me(1,1),this.center=new me(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ke,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(kc).x}get height(){return this.source.getSize(kc).y}get depth(){return this.source.getSize(kc).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Mh)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case ts:e.x=e.x-Math.floor(e.x);break;case Qi:e.x=e.x<0?0:1;break;case Ua:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case ts:e.y=e.y-Math.floor(e.y);break;case Qi:e.y=e.y<0?0:1;break;case Ua:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};gn.DEFAULT_IMAGE=null;gn.DEFAULT_MAPPING=Mh;gn.DEFAULT_ANISOTROPY=1;var _t=class n{constructor(e=0,t=0,i=0,s=1){n.prototype.isVector4=!0,this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*i+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*i+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*i+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*i+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r,l=e.elements,c=l[0],h=l[4],u=l[8],f=l[1],d=l[5],g=l[9],x=l[2],m=l[6],p=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-x)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+x)<.1&&Math.abs(g+m)<.1&&Math.abs(c+d+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let y=(c+1)/2,_=(d+1)/2,T=(p+1)/2,w=(h+f)/4,A=(u+x)/4,R=(g+m)/4;return y>_&&y>T?y<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(y),s=w/i,r=A/i):_>T?_<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(_),i=w/s,r=R/s):T<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(T),i=A/r,s=R/r),this.set(i,s,r,t),this}let v=Math.sqrt((m-g)*(m-g)+(u-x)*(u-x)+(f-h)*(f-h));return Math.abs(v)<.001&&(v=1),this.x=(m-g)/v,this.y=(u-x)/v,this.z=(f-h)/v,this.w=Math.acos((c+d+p-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=ot(this.x,e.x,t.x),this.y=ot(this.y,e.y,t.y),this.z=ot(this.z,e.z,t.z),this.w=ot(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=ot(this.x,e,t),this.y=ot(this.y,e,t),this.z=ot(this.z,e,t),this.w=ot(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(ot(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Oa=class extends Li{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:mn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new _t(0,0,e,t),this.scissorTest=!1,this.viewport=new _t(0,0,e,t);let s={width:e,height:t,depth:i.depth},r=new gn(s);this.textures=[];let o=i.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview}_setTextureOptions(e={}){let t={minFilter:mn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=i,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Mr(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},ui=class extends Oa{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},po=class extends gn{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Tn,this.minFilter=Tn,this.wrapR=Qi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var ka=class extends gn{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Tn,this.minFilter=Tn,this.wrapR=Qi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Wn=class{constructor(e=new C(1/0,1/0,1/0),t=new C(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint($n.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint($n.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=$n.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,$n):$n.fromBufferAttribute(r,o),$n.applyMatrix4(e.matrixWorld),this.expandByPoint($n);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),la.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),la.copy(i.boundingBox)),la.applyMatrix4(e.matrixWorld),this.union(la)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,$n),$n.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Jr),ca.subVectors(this.max,Jr),nr.subVectors(e.a,Jr),ir.subVectors(e.b,Jr),sr.subVectors(e.c,Jr),Yi.subVectors(ir,nr),Zi.subVectors(sr,ir),ys.subVectors(nr,sr);let t=[0,-Yi.z,Yi.y,0,-Zi.z,Zi.y,0,-ys.z,ys.y,Yi.z,0,-Yi.x,Zi.z,0,-Zi.x,ys.z,0,-ys.x,-Yi.y,Yi.x,0,-Zi.y,Zi.x,0,-ys.y,ys.x,0];return!zc(t,nr,ir,sr,ca)||(t=[1,0,0,0,1,0,0,0,1],!zc(t,nr,ir,sr,ca))?!1:(ha.crossVectors(Yi,Zi),t=[ha.x,ha.y,ha.z],zc(t,nr,ir,sr,ca))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,$n).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize($n).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(wi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),wi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),wi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),wi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),wi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),wi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),wi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),wi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(wi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},wi=[new C,new C,new C,new C,new C,new C,new C,new C],$n=new C,la=new Wn,nr=new C,ir=new C,sr=new C,Yi=new C,Zi=new C,ys=new C,Jr=new C,ca=new C,ha=new C,Ms=new C;function zc(n,e,t,i,s){for(let r=0,o=n.length-3;r<=o;r+=3){Ms.fromArray(n,r);let a=s.x*Math.abs(Ms.x)+s.y*Math.abs(Ms.y)+s.z*Math.abs(Ms.z),l=e.dot(Ms),c=t.dot(Ms),h=i.dot(Ms);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var zm=new Wn,Kr=new C,Vc=new C,En=class{constructor(e=new C,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):zm.setFromPoints(e).getCenter(i);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Kr.subVectors(e,this.center);let t=Kr.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(Kr,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Vc.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Kr.copy(e.center).add(Vc)),this.expandByPoint(Kr.copy(e.center).sub(Vc))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Ti=new C,Hc=new C,ua=new C,Ji=new C,Gc=new C,fa=new C,Wc=new C,za=class{constructor(e=new C,t=new C(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Ti)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Ti.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Ti.copy(this.origin).addScaledVector(this.direction,t),Ti.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){Hc.copy(e).add(t).multiplyScalar(.5),ua.copy(t).sub(e).normalize(),Ji.copy(this.origin).sub(Hc);let r=e.distanceTo(t)*.5,o=-this.direction.dot(ua),a=Ji.dot(this.direction),l=-Ji.dot(ua),c=Ji.lengthSq(),h=Math.abs(1-o*o),u,f,d,g;if(h>0)if(u=o*l-a,f=o*a-l,g=r*h,u>=0)if(f>=-g)if(f<=g){let x=1/h;u*=x,f*=x,d=u*(u+o*f+2*a)+f*(o*u+f+2*l)+c}else f=r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;else f=-r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;else f<=-g?(u=Math.max(0,-(-o*r+a)),f=u>0?-r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c):f<=g?(u=0,f=Math.min(Math.max(-r,-l),r),d=f*(f+2*l)+c):(u=Math.max(0,-(o*r+a)),f=u>0?r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c);else f=o>0?-r:r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Hc).addScaledVector(ua,f),d}intersectSphere(e,t){Ti.subVectors(e.center,this.origin);let i=Ti.dot(this.direction),s=Ti.dot(Ti)-i*i,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=i-o,l=i+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(i=(e.min.x-f.x)*c,s=(e.max.x-f.x)*c):(i=(e.max.x-f.x)*c,s=(e.min.x-f.x)*c),h>=0?(r=(e.min.y-f.y)*h,o=(e.max.y-f.y)*h):(r=(e.max.y-f.y)*h,o=(e.min.y-f.y)*h),i>o||r>s||((r>i||isNaN(i))&&(i=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(e.min.z-f.z)*u,l=(e.max.z-f.z)*u):(a=(e.max.z-f.z)*u,l=(e.min.z-f.z)*u),i>l||a>s)||((a>i||i!==i)&&(i=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,Ti)!==null}intersectTriangle(e,t,i,s,r){Gc.subVectors(t,e),fa.subVectors(i,e),Wc.crossVectors(Gc,fa);let o=this.direction.dot(Wc),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Ji.subVectors(this.origin,e);let l=a*this.direction.dot(fa.crossVectors(Ji,fa));if(l<0)return null;let c=a*this.direction.dot(Gc.cross(Ji));if(c<0||l+c>o)return null;let h=-a*Ji.dot(Wc);return h<0?null:this.at(h/o,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Qe=class n{constructor(e,t,i,s,r,o,a,l,c,h,u,f,d,g,x,m){n.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,o,a,l,c,h,u,f,d,g,x,m)}set(e,t,i,s,r,o,a,l,c,h,u,f,d,g,x,m){let p=this.elements;return p[0]=e,p[4]=t,p[8]=i,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=f,p[3]=d,p[7]=g,p[11]=x,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,i=e.elements,s=1/rr.setFromMatrixColumn(e,0).length(),r=1/rr.setFromMatrixColumn(e,1).length(),o=1/rr.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*o,t[9]=i[9]*o,t[10]=i[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,o=Math.cos(i),a=Math.sin(i),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let f=o*h,d=o*u,g=a*h,x=a*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=d+g*c,t[5]=f-x*c,t[9]=-a*l,t[2]=x-f*c,t[6]=g+d*c,t[10]=o*l}else if(e.order==="YXZ"){let f=l*h,d=l*u,g=c*h,x=c*u;t[0]=f+x*a,t[4]=g*a-d,t[8]=o*c,t[1]=o*u,t[5]=o*h,t[9]=-a,t[2]=d*a-g,t[6]=x+f*a,t[10]=o*l}else if(e.order==="ZXY"){let f=l*h,d=l*u,g=c*h,x=c*u;t[0]=f-x*a,t[4]=-o*u,t[8]=g+d*a,t[1]=d+g*a,t[5]=o*h,t[9]=x-f*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){let f=o*h,d=o*u,g=a*h,x=a*u;t[0]=l*h,t[4]=g*c-d,t[8]=f*c+x,t[1]=l*u,t[5]=x*c+f,t[9]=d*c-g,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){let f=o*l,d=o*c,g=a*l,x=a*c;t[0]=l*h,t[4]=x-f*u,t[8]=g*u+d,t[1]=u,t[5]=o*h,t[9]=-a*h,t[2]=-c*h,t[6]=d*u+g,t[10]=f-x*u}else if(e.order==="XZY"){let f=o*l,d=o*c,g=a*l,x=a*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=f*u+x,t[5]=o*h,t[9]=d*u-g,t[2]=g*u-d,t[6]=a*h,t[10]=x*u+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Vm,e,Hm)}lookAt(e,t,i){let s=this.elements;return Dn.subVectors(e,t),Dn.lengthSq()===0&&(Dn.z=1),Dn.normalize(),Ki.crossVectors(i,Dn),Ki.lengthSq()===0&&(Math.abs(i.z)===1?Dn.x+=1e-4:Dn.z+=1e-4,Dn.normalize(),Ki.crossVectors(i,Dn)),Ki.normalize(),da.crossVectors(Dn,Ki),s[0]=Ki.x,s[4]=da.x,s[8]=Dn.x,s[1]=Ki.y,s[5]=da.y,s[9]=Dn.y,s[2]=Ki.z,s[6]=da.z,s[10]=Dn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,o=i[0],a=i[4],l=i[8],c=i[12],h=i[1],u=i[5],f=i[9],d=i[13],g=i[2],x=i[6],m=i[10],p=i[14],v=i[3],y=i[7],_=i[11],T=i[15],w=s[0],A=s[4],R=s[8],M=s[12],b=s[1],P=s[5],L=s[9],U=s[13],F=s[2],z=s[6],k=s[10],te=s[14],V=s[3],re=s[7],fe=s[11],ve=s[15];return r[0]=o*w+a*b+l*F+c*V,r[4]=o*A+a*P+l*z+c*re,r[8]=o*R+a*L+l*k+c*fe,r[12]=o*M+a*U+l*te+c*ve,r[1]=h*w+u*b+f*F+d*V,r[5]=h*A+u*P+f*z+d*re,r[9]=h*R+u*L+f*k+d*fe,r[13]=h*M+u*U+f*te+d*ve,r[2]=g*w+x*b+m*F+p*V,r[6]=g*A+x*P+m*z+p*re,r[10]=g*R+x*L+m*k+p*fe,r[14]=g*M+x*U+m*te+p*ve,r[3]=v*w+y*b+_*F+T*V,r[7]=v*A+y*P+_*z+T*re,r[11]=v*R+y*L+_*k+T*fe,r[15]=v*M+y*U+_*te+T*ve,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],o=e[1],a=e[5],l=e[9],c=e[13],h=e[2],u=e[6],f=e[10],d=e[14],g=e[3],x=e[7],m=e[11],p=e[15];return g*(+r*l*u-s*c*u-r*a*f+i*c*f+s*a*d-i*l*d)+x*(+t*l*d-t*c*f+r*o*f-s*o*d+s*c*h-r*l*h)+m*(+t*c*u-t*a*d-r*o*u+i*o*d+r*a*h-i*c*h)+p*(-s*a*h-t*l*u+t*a*f+s*o*u-i*o*f+i*l*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],u=e[9],f=e[10],d=e[11],g=e[12],x=e[13],m=e[14],p=e[15],v=u*m*c-x*f*c+x*l*d-a*m*d-u*l*p+a*f*p,y=g*f*c-h*m*c-g*l*d+o*m*d+h*l*p-o*f*p,_=h*x*c-g*u*c+g*a*d-o*x*d-h*a*p+o*u*p,T=g*u*l-h*x*l-g*a*f+o*x*f+h*a*m-o*u*m,w=t*v+i*y+s*_+r*T;if(w===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/w;return e[0]=v*A,e[1]=(x*f*r-u*m*r-x*s*d+i*m*d+u*s*p-i*f*p)*A,e[2]=(a*m*r-x*l*r+x*s*c-i*m*c-a*s*p+i*l*p)*A,e[3]=(u*l*r-a*f*r-u*s*c+i*f*c+a*s*d-i*l*d)*A,e[4]=y*A,e[5]=(h*m*r-g*f*r+g*s*d-t*m*d-h*s*p+t*f*p)*A,e[6]=(g*l*r-o*m*r-g*s*c+t*m*c+o*s*p-t*l*p)*A,e[7]=(o*f*r-h*l*r+h*s*c-t*f*c-o*s*d+t*l*d)*A,e[8]=_*A,e[9]=(g*u*r-h*x*r-g*i*d+t*x*d+h*i*p-t*u*p)*A,e[10]=(o*x*r-g*a*r+g*i*c-t*x*c-o*i*p+t*a*p)*A,e[11]=(h*a*r-o*u*r-h*i*c+t*u*c+o*i*d-t*a*d)*A,e[12]=T*A,e[13]=(h*x*s-g*u*s+g*i*f-t*x*f-h*i*m+t*u*m)*A,e[14]=(g*a*s-o*x*s-g*i*l+t*x*l+o*i*m-t*a*m)*A,e[15]=(o*u*s-h*a*s+h*i*l-t*u*l-o*i*f+t*a*f)*A,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,o=e.x,a=e.y,l=e.z,c=r*o,h=r*a;return this.set(c*o+i,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+i,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,o){return this.set(1,i,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,o=t._y,a=t._z,l=t._w,c=r+r,h=o+o,u=a+a,f=r*c,d=r*h,g=r*u,x=o*h,m=o*u,p=a*u,v=l*c,y=l*h,_=l*u,T=i.x,w=i.y,A=i.z;return s[0]=(1-(x+p))*T,s[1]=(d+_)*T,s[2]=(g-y)*T,s[3]=0,s[4]=(d-_)*w,s[5]=(1-(f+p))*w,s[6]=(m+v)*w,s[7]=0,s[8]=(g+y)*A,s[9]=(m-v)*A,s[10]=(1-(f+x))*A,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements,r=rr.set(s[0],s[1],s[2]).length(),o=rr.set(s[4],s[5],s[6]).length(),a=rr.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],jn.copy(this);let c=1/r,h=1/o,u=1/a;return jn.elements[0]*=c,jn.elements[1]*=c,jn.elements[2]*=c,jn.elements[4]*=h,jn.elements[5]*=h,jn.elements[6]*=h,jn.elements[8]*=u,jn.elements[9]*=u,jn.elements[10]*=u,t.setFromRotationMatrix(jn),i.x=r,i.y=o,i.z=a,this}makePerspective(e,t,i,s,r,o,a=ti,l=!1){let c=this.elements,h=2*r/(t-e),u=2*r/(i-s),f=(t+e)/(t-e),d=(i+s)/(i-s),g,x;if(l)g=r/(o-r),x=o*r/(o-r);else if(a===ti)g=-(o+r)/(o-r),x=-2*o*r/(o-r);else if(a===uo)g=-o/(o-r),x=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=u,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,o,a=ti,l=!1){let c=this.elements,h=2/(t-e),u=2/(i-s),f=-(t+e)/(t-e),d=-(i+s)/(i-s),g,x;if(l)g=1/(o-r),x=o/(o-r);else if(a===ti)g=-2/(o-r),x=-(o+r)/(o-r);else if(a===uo)g=-1/(o-r),x=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=u,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=g,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}},rr=new C,jn=new Qe,Vm=new C(0,0,0),Hm=new C(1,1,1),Ki=new C,da=new C,Dn=new C,Gu=new Qe,Wu=new St,An=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],u=s[2],f=s[6],d=s[10];switch(t){case"XYZ":this._y=Math.asin(ot(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ot(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(ot(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-ot(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(ot(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-ot(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return Gu.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Gu,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Wu.setFromEuler(this),this.setFromQuaternion(Wu,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};An.DEFAULT_ORDER="XYZ";var mo=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Gm=0,Xu=new C,or=new St,Ei=new Qe,pa=new C,$r=new C,Wm=new C,Xm=new St,qu=new C(1,0,0),Yu=new C(0,1,0),Zu=new C(0,0,1),Ju={type:"added"},qm={type:"removed"},ar={type:"childadded",child:null},Xc={type:"childremoved",child:null},Et=class n extends Li{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Gm++}),this.uuid=Ii(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new C,t=new An,i=new St,s=new C(1,1,1);function r(){i.setFromEuler(t,!1)}function o(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Qe},normalMatrix:{value:new Ke}}),this.matrix=new Qe,this.matrixWorld=new Qe,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new mo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return or.setFromAxisAngle(e,t),this.quaternion.multiply(or),this}rotateOnWorldAxis(e,t){return or.setFromAxisAngle(e,t),this.quaternion.premultiply(or),this}rotateX(e){return this.rotateOnAxis(qu,e)}rotateY(e){return this.rotateOnAxis(Yu,e)}rotateZ(e){return this.rotateOnAxis(Zu,e)}translateOnAxis(e,t){return Xu.copy(e).applyQuaternion(this.quaternion),this.position.add(Xu.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(qu,e)}translateY(e){return this.translateOnAxis(Yu,e)}translateZ(e){return this.translateOnAxis(Zu,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Ei.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?pa.copy(e):pa.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),$r.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ei.lookAt($r,pa,this.up):Ei.lookAt(pa,$r,this.up),this.quaternion.setFromRotationMatrix(Ei),s&&(Ei.extractRotation(s.matrixWorld),or.setFromRotationMatrix(Ei),this.quaternion.premultiply(or.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Ju),ar.child=e,this.dispatchEvent(ar),ar.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(qm),Xc.child=e,this.dispatchEvent(Xc),Xc.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Ei.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Ei.multiply(e.parent.matrixWorld)),e.applyMatrix4(Ei),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Ju),ar.child=e,this.dispatchEvent(ar),ar.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let o=this.children[i].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose($r,e,Wm),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose($r,Xm,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t){let i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(e.materials,this.material[l]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(e.animations,l))}}if(t){let a=o(e.geometries),l=o(e.materials),c=o(e.textures),h=o(e.images),u=o(e.shapes),f=o(e.skeletons),d=o(e.animations),g=o(e.nodes);a.length>0&&(i.geometries=a),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),f.length>0&&(i.skeletons=f),d.length>0&&(i.animations=d),g.length>0&&(i.nodes=g)}return i.object=s,i;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}};Et.DEFAULT_UP=new C(0,1,0);Et.DEFAULT_MATRIX_AUTO_UPDATE=!0;Et.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Qn=new C,Ai=new C,qc=new C,Ci=new C,lr=new C,cr=new C,Ku=new C,Yc=new C,Zc=new C,Jc=new C,Kc=new _t,$c=new _t,jc=new _t,Ri=class n{constructor(e=new C,t=new C,i=new C){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),Qn.subVectors(e,t),s.cross(Qn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){Qn.subVectors(s,t),Ai.subVectors(i,t),qc.subVectors(e,t);let o=Qn.dot(Qn),a=Qn.dot(Ai),l=Qn.dot(qc),c=Ai.dot(Ai),h=Ai.dot(qc),u=o*c-a*a;if(u===0)return r.set(0,0,0),null;let f=1/u,d=(c*l-a*h)*f,g=(o*h-a*l)*f;return r.set(1-d-g,g,d)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,Ci)===null?!1:Ci.x>=0&&Ci.y>=0&&Ci.x+Ci.y<=1}static getInterpolation(e,t,i,s,r,o,a,l){return this.getBarycoord(e,t,i,s,Ci)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Ci.x),l.addScaledVector(o,Ci.y),l.addScaledVector(a,Ci.z),l)}static getInterpolatedAttribute(e,t,i,s,r,o){return Kc.setScalar(0),$c.setScalar(0),jc.setScalar(0),Kc.fromBufferAttribute(e,t),$c.fromBufferAttribute(e,i),jc.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(Kc,r.x),o.addScaledVector($c,r.y),o.addScaledVector(jc,r.z),o}static isFrontFacing(e,t,i,s){return Qn.subVectors(i,t),Ai.subVectors(e,t),Qn.cross(Ai).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Qn.subVectors(this.c,this.b),Ai.subVectors(this.a,this.b),Qn.cross(Ai).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return n.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,s=this.b,r=this.c,o,a;lr.subVectors(s,i),cr.subVectors(r,i),Yc.subVectors(e,i);let l=lr.dot(Yc),c=cr.dot(Yc);if(l<=0&&c<=0)return t.copy(i);Zc.subVectors(e,s);let h=lr.dot(Zc),u=cr.dot(Zc);if(h>=0&&u<=h)return t.copy(s);let f=l*u-h*c;if(f<=0&&l>=0&&h<=0)return o=l/(l-h),t.copy(i).addScaledVector(lr,o);Jc.subVectors(e,r);let d=lr.dot(Jc),g=cr.dot(Jc);if(g>=0&&d<=g)return t.copy(r);let x=d*c-l*g;if(x<=0&&c>=0&&g<=0)return a=c/(c-g),t.copy(i).addScaledVector(cr,a);let m=h*g-d*u;if(m<=0&&u-h>=0&&d-g>=0)return Ku.subVectors(r,s),a=(u-h)/(u-h+(d-g)),t.copy(s).addScaledVector(Ku,a);let p=1/(m+x+f);return o=x*p,a=f*p,t.copy(i).addScaledVector(lr,o).addScaledVector(cr,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Qf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},$i={h:0,s:0,l:0},ma={h:0,s:0,l:0};function Qc(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var Te=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Ot){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,dt.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=dt.workingColorSpace){return this.r=e,this.g=t,this.b=i,dt.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=dt.workingColorSpace){if(e=Ph(e,1),t=ot(t,0,1),i=ot(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,o=2*i-r;this.r=Qc(o,r,e+1/3),this.g=Qc(o,r,e),this.b=Qc(o,r,e-1/3)}return dt.colorSpaceToWorking(this,s),this}setStyle(e,t=Ot){function i(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Ot){let i=Qf[e.toLowerCase()];return i!==void 0?this.setHex(i,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Pi(e.r),this.g=Pi(e.g),this.b=Pi(e.b),this}copyLinearToSRGB(e){return this.r=_r(e.r),this.g=_r(e.g),this.b=_r(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Ot){return dt.workingToColorSpace(hn.copy(this),e),Math.round(ot(hn.r*255,0,255))*65536+Math.round(ot(hn.g*255,0,255))*256+Math.round(ot(hn.b*255,0,255))}getHexString(e=Ot){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=dt.workingColorSpace){dt.workingToColorSpace(hn.copy(this),t);let i=hn.r,s=hn.g,r=hn.b,o=Math.max(i,s,r),a=Math.min(i,s,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case i:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-i)/u+2;break;case r:l=(i-s)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=dt.workingColorSpace){return dt.workingToColorSpace(hn.copy(this),t),e.r=hn.r,e.g=hn.g,e.b=hn.b,e}getStyle(e=Ot){dt.workingToColorSpace(hn.copy(this),e);let t=hn.r,i=hn.g,s=hn.b;return e!==Ot?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL($i),this.setHSL($i.h+e,$i.s+t,$i.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL($i),e.getHSL(ma);let i=oo($i.h,ma.h,t),s=oo($i.s,ma.s,t),r=oo($i.l,ma.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},hn=new Te;Te.NAMES=Qf;var Ym=0,fi=class extends Li{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Ym++}),this.uuid=Ii(),this.name="",this.type="Material",this.blending=Ts,this.side=Nn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=La,this.blendDst=Da,this.blendEquation=es,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Te(0,0,0),this.blendAlpha=0,this.depthFunc=Es,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=fh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ws,this.stencilZFail=ws,this.stencilZPass=ws,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==Ts&&(i.blending=this.blending),this.side!==Nn&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==La&&(i.blendSrc=this.blendSrc),this.blendDst!==Da&&(i.blendDst=this.blendDst),this.blendEquation!==es&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Es&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==fh&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==ws&&(i.stencilFail=this.stencilFail),this.stencilZFail!==ws&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==ws&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Di=class extends fi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Te(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new An,this.combine=_l,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var Kt=new C,ga=new me,Zm=0,kt=class{constructor(e,t,i=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Zm++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=Na,this.updateRanges=[],this.gpuType=ii,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)ga.fromBufferAttribute(this,t),ga.applyMatrix3(e),this.setXY(t,ga.x,ga.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)Kt.fromBufferAttribute(this,t),Kt.applyMatrix3(e),this.setXYZ(t,Kt.x,Kt.y,Kt.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)Kt.fromBufferAttribute(this,t),Kt.applyMatrix4(e),this.setXYZ(t,Kt.x,Kt.y,Kt.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Kt.fromBufferAttribute(this,t),Kt.applyNormalMatrix(e),this.setXYZ(t,Kt.x,Kt.y,Kt.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Kt.fromBufferAttribute(this,t),Kt.transformDirection(e),this.setXYZ(t,Kt.x,Kt.y,Kt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=ei(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=xt(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=ei(t,this.array)),t}setX(e,t){return this.normalized&&(t=xt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=ei(t,this.array)),t}setY(e,t){return this.normalized&&(t=xt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=ei(t,this.array)),t}setZ(e,t){return this.normalized&&(t=xt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=ei(t,this.array)),t}setW(e,t){return this.normalized&&(t=xt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=xt(t,this.array),i=xt(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=xt(t,this.array),i=xt(i,this.array),s=xt(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=xt(t,this.array),i=xt(i,this.array),s=xt(s,this.array),r=xt(r,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Na&&(e.usage=this.usage),e}};var go=class extends kt{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var xo=class extends kt{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var Je=class extends kt{constructor(e,t,i){super(new Float32Array(e),t,i)}},Jm=0,Gn=new Qe,eh=new Et,hr=new C,Un=new Wn,jr=new Wn,sn=new C,mt=class n extends Li{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Jm++}),this.uuid=Ii(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Lh(e)?xo:go)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new Ke().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Gn.makeRotationFromQuaternion(e),this.applyMatrix4(Gn),this}rotateX(e){return Gn.makeRotationX(e),this.applyMatrix4(Gn),this}rotateY(e){return Gn.makeRotationY(e),this.applyMatrix4(Gn),this}rotateZ(e){return Gn.makeRotationZ(e),this.applyMatrix4(Gn),this}translate(e,t,i){return Gn.makeTranslation(e,t,i),this.applyMatrix4(Gn),this}scale(e,t,i){return Gn.makeScale(e,t,i),this.applyMatrix4(Gn),this}lookAt(e){return eh.lookAt(e),eh.updateMatrix(),this.applyMatrix4(eh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(hr).negate(),this.translate(hr.x,hr.y,hr.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Je(i,3))}else{let i=Math.min(e.length,t.count);for(let s=0;s<i;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Wn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new C(-1/0,-1/0,-1/0),new C(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];Un.setFromBufferAttribute(r),this.morphTargetsRelative?(sn.addVectors(this.boundingBox.min,Un.min),this.boundingBox.expandByPoint(sn),sn.addVectors(this.boundingBox.max,Un.max),this.boundingBox.expandByPoint(sn)):(this.boundingBox.expandByPoint(Un.min),this.boundingBox.expandByPoint(Un.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new En);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new C,1/0);return}if(e){let i=this.boundingSphere.center;if(Un.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];jr.setFromBufferAttribute(a),this.morphTargetsRelative?(sn.addVectors(Un.min,jr.min),Un.expandByPoint(sn),sn.addVectors(Un.max,jr.max),Un.expandByPoint(sn)):(Un.expandByPoint(jr.min),Un.expandByPoint(jr.max))}Un.getCenter(i);let s=0;for(let r=0,o=e.count;r<o;r++)sn.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(sn));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)sn.fromBufferAttribute(a,c),l&&(hr.fromBufferAttribute(e,c),sn.add(hr)),s=Math.max(s,i.distanceToSquared(sn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new kt(new Float32Array(4*i.count),4));let o=this.getAttribute("tangent"),a=[],l=[];for(let R=0;R<i.count;R++)a[R]=new C,l[R]=new C;let c=new C,h=new C,u=new C,f=new me,d=new me,g=new me,x=new C,m=new C;function p(R,M,b){c.fromBufferAttribute(i,R),h.fromBufferAttribute(i,M),u.fromBufferAttribute(i,b),f.fromBufferAttribute(r,R),d.fromBufferAttribute(r,M),g.fromBufferAttribute(r,b),h.sub(c),u.sub(c),d.sub(f),g.sub(f);let P=1/(d.x*g.y-g.x*d.y);isFinite(P)&&(x.copy(h).multiplyScalar(g.y).addScaledVector(u,-d.y).multiplyScalar(P),m.copy(u).multiplyScalar(d.x).addScaledVector(h,-g.x).multiplyScalar(P),a[R].add(x),a[M].add(x),a[b].add(x),l[R].add(m),l[M].add(m),l[b].add(m))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let R=0,M=v.length;R<M;++R){let b=v[R],P=b.start,L=b.count;for(let U=P,F=P+L;U<F;U+=3)p(e.getX(U+0),e.getX(U+1),e.getX(U+2))}let y=new C,_=new C,T=new C,w=new C;function A(R){T.fromBufferAttribute(s,R),w.copy(T);let M=a[R];y.copy(M),y.sub(T.multiplyScalar(T.dot(M))).normalize(),_.crossVectors(w,M);let P=_.dot(l[R])<0?-1:1;o.setXYZW(R,y.x,y.y,y.z,P)}for(let R=0,M=v.length;R<M;++R){let b=v[R],P=b.start,L=b.count;for(let U=P,F=P+L;U<F;U+=3)A(e.getX(U+0)),A(e.getX(U+1)),A(e.getX(U+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new kt(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let f=0,d=i.count;f<d;f++)i.setXYZ(f,0,0,0);let s=new C,r=new C,o=new C,a=new C,l=new C,c=new C,h=new C,u=new C;if(e)for(let f=0,d=e.count;f<d;f+=3){let g=e.getX(f+0),x=e.getX(f+1),m=e.getX(f+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,x),o.fromBufferAttribute(t,m),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(i,g),l.fromBufferAttribute(i,x),c.fromBufferAttribute(i,m),a.add(h),l.add(h),c.add(h),i.setXYZ(g,a.x,a.y,a.z),i.setXYZ(x,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,d=t.count;f<d;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),o.fromBufferAttribute(t,f+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),i.setXYZ(f+0,h.x,h.y,h.z),i.setXYZ(f+1,h.x,h.y,h.z),i.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)sn.fromBufferAttribute(e,t),sn.normalize(),e.setXYZ(t,sn.x,sn.y,sn.z)}toNonIndexed(){function e(a,l){let c=a.array,h=a.itemSize,u=a.normalized,f=new c.constructor(l.length*h),d=0,g=0;for(let x=0,m=l.length;x<m;x++){a.isInterleavedBufferAttribute?d=l[x]*a.data.stride+a.offset:d=l[x]*h;for(let p=0;p<h;p++)f[g++]=c[d++]}return new kt(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=e(l,i);t.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,u=c.length;h<u;h++){let f=c[h],d=e(f,i);l.push(d)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){let d=c[u];h.push(d.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,h=o.length;c<h;c++){let u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},$u=new Qe,bs=new za,xa=new En,ju=new C,_a=new C,va=new C,ya=new C,th=new C,Ma=new C,Qu=new C,ba=new C,lt=class extends Et{constructor(e=new mt,t=new Di){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,o=i.morphTargetsRelative;t.fromBufferAttribute(s,e);let a=this.morphTargetInfluences;if(r&&a){Ma.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=a[l],u=r[l];h!==0&&(th.fromBufferAttribute(u,e),o?Ma.addScaledVector(th,h):Ma.addScaledVector(th.sub(t),h))}t.add(Ma)}return t}raycast(e,t){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),xa.copy(i.boundingSphere),xa.applyMatrix4(r),bs.copy(e.ray).recast(e.near),!(xa.containsPoint(bs.origin)===!1&&(bs.intersectSphere(xa,ju)===null||bs.origin.distanceToSquared(ju)>(e.far-e.near)**2))&&($u.copy(r).invert(),bs.copy(e.ray).applyMatrix4($u),!(i.boundingBox!==null&&bs.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,bs)))}_computeIntersections(e,t,i){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,x=f.length;g<x;g++){let m=f[g],p=o[m.materialIndex],v=Math.max(m.start,d.start),y=Math.min(a.count,Math.min(m.start+m.count,d.start+d.count));for(let _=v,T=y;_<T;_+=3){let w=a.getX(_),A=a.getX(_+1),R=a.getX(_+2);s=Sa(this,p,e,i,c,h,u,w,A,R),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let g=Math.max(0,d.start),x=Math.min(a.count,d.start+d.count);for(let m=g,p=x;m<p;m+=3){let v=a.getX(m),y=a.getX(m+1),_=a.getX(m+2);s=Sa(this,o,e,i,c,h,u,v,y,_),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let g=0,x=f.length;g<x;g++){let m=f[g],p=o[m.materialIndex],v=Math.max(m.start,d.start),y=Math.min(l.count,Math.min(m.start+m.count,d.start+d.count));for(let _=v,T=y;_<T;_+=3){let w=_,A=_+1,R=_+2;s=Sa(this,p,e,i,c,h,u,w,A,R),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let g=Math.max(0,d.start),x=Math.min(l.count,d.start+d.count);for(let m=g,p=x;m<p;m+=3){let v=m,y=m+1,_=m+2;s=Sa(this,o,e,i,c,h,u,v,y,_),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};function Km(n,e,t,i,s,r,o,a){let l;if(e.side===ln?l=i.intersectTriangle(o,r,s,!0,a):l=i.intersectTriangle(s,r,o,e.side===Nn,a),l===null)return null;ba.copy(a),ba.applyMatrix4(n.matrixWorld);let c=t.ray.origin.distanceTo(ba);return c<t.near||c>t.far?null:{distance:c,point:ba.clone(),object:n}}function Sa(n,e,t,i,s,r,o,a,l,c){n.getVertexPosition(a,_a),n.getVertexPosition(l,va),n.getVertexPosition(c,ya);let h=Km(n,e,t,i,_a,va,ya,Qu);if(h){let u=new C;Ri.getBarycoord(Qu,_a,va,ya,u),s&&(h.uv=Ri.getInterpolatedAttribute(s,a,l,c,u,new me)),r&&(h.uv1=Ri.getInterpolatedAttribute(r,a,l,c,u,new me)),o&&(h.normal=Ri.getInterpolatedAttribute(o,a,l,c,u,new C),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let f={a,b:l,c,normal:new C,materialIndex:0};Ri.getNormal(_a,va,ya,f.normal),h.face=f,h.barycoord=u}return h}var Bn=class n extends mt{constructor(e=1,t=1,i=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],u=[],f=0,d=0;g("z","y","x",-1,-1,i,t,e,o,r,0),g("z","y","x",1,-1,i,t,-e,o,r,1),g("x","z","y",1,1,e,i,t,s,o,2),g("x","z","y",1,-1,e,i,-t,s,o,3),g("x","y","z",1,-1,e,t,i,s,r,4),g("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new Je(c,3)),this.setAttribute("normal",new Je(h,3)),this.setAttribute("uv",new Je(u,2));function g(x,m,p,v,y,_,T,w,A,R,M){let b=_/A,P=T/R,L=_/2,U=T/2,F=w/2,z=A+1,k=R+1,te=0,V=0,re=new C;for(let fe=0;fe<k;fe++){let ve=fe*P-U;for(let J=0;J<z;J++){let ce=J*b-L;re[x]=ce*v,re[m]=ve*y,re[p]=F,c.push(re.x,re.y,re.z),re[x]=0,re[m]=0,re[p]=w>0?1:-1,h.push(re.x,re.y,re.z),u.push(J/A),u.push(1-fe/R),te+=1}}for(let fe=0;fe<R;fe++)for(let ve=0;ve<A;ve++){let J=f+ve+z*fe,ce=f+ve+z*(fe+1),ze=f+(ve+1)+z*(fe+1),Ve=f+(ve+1)+z*fe;l.push(J,ce,Ve),l.push(ce,ze,Ve),V+=6}a.addGroup(d,V,M),d+=V,f+=te}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Fs(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone():Array.isArray(s)?e[t][i]=s.slice():e[t][i]=s}}return e}function fn(n){let e={};for(let t=0;t<n.length;t++){let i=Fs(n[t]);for(let s in i)e[s]=i[s]}return e}function $m(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function Dh(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:dt.workingColorSpace}var ed={clone:Fs,merge:fn},jm=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Qm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,jt=class extends fi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=jm,this.fragmentShader=Qm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Fs(e.uniforms),this.uniformsGroups=$m(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}},_o=class extends Et{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Qe,this.projectionMatrix=new Qe,this.projectionMatrixInverse=new Qe,this.coordinateSystem=ti,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},ji=new C,ef=new me,tf=new me,rn=class extends _o{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Cs*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(ro*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Cs*2*Math.atan(Math.tan(ro*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){ji.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(ji.x,ji.y).multiplyScalar(-e/ji.z),ji.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(ji.x,ji.y).multiplyScalar(-e/ji.z)}getViewSize(e,t){return this.getViewBounds(e,ef,tf),t.subVectors(tf,ef)}setViewOffset(e,t,i,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(ro*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,t-=o.offsetY*i/c,s*=o.width/l,i*=o.height/c}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},ur=-90,fr=1,Va=class extends Et{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new rn(ur,fr,e,t);s.layers=this.layers,this.add(s);let r=new rn(ur,fr,e,t);r.layers=this.layers,this.add(r);let o=new rn(ur,fr,e,t);o.layers=this.layers,this.add(o);let a=new rn(ur,fr,e,t);a.layers=this.layers,this.add(a);let l=new rn(ur,fr,e,t);l.layers=this.layers,this.add(l);let c=new rn(ur,fr,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,s,r,o,a,l]=t;for(let c of t)this.remove(c);if(e===ti)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===uo)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,u=e.getRenderTarget(),f=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;let x=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,e.setRenderTarget(i,0,s),e.render(t,r),e.setRenderTarget(i,1,s),e.render(t,o),e.setRenderTarget(i,2,s),e.render(t,a),e.setRenderTarget(i,3,s),e.render(t,l),e.setRenderTarget(i,4,s),e.render(t,c),i.texture.generateMipmaps=x,e.setRenderTarget(i,5,s),e.render(t,h),e.setRenderTarget(u,f,d),e.xr.enabled=g,i.texture.needsPMREMUpdate=!0}},vo=class extends gn{constructor(e=[],t=Ds,i,s,r,o,a,l,c,h){super(e,t,i,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Ha=class extends ui{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new vo(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Bn(5,5,5),r=new jt({name:"CubemapFromEquirect",uniforms:Fs(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:ln,blending:Bi});r.uniforms.tEquirect.value=t;let o=new lt(s,r),a=t.minFilter;return t.minFilter===mi&&(t.minFilter=mn),new Va(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,i,s);e.setRenderTarget(r)}},$t=class extends Et{constructor(){super(),this.isGroup=!0,this.type="Group"}},e0={type:"move"},br=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new $t,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new $t,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new C,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new C),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new $t,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new C,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new C),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let x of e.hand.values()){let m=t.getJointPose(x,i),p=this._getHandJoint(c,x);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,g=.005;c.inputState.pinching&&f>d+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&f<=d-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(e0)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new $t;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}},yo=class n{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new Te(e),this.density=t}clone(){return new n(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var Mo=class extends Et{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new An,this.environmentIntensity=1,this.environmentRotation=new An,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},Ga=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Na,this.updateRanges=[],this.version=0,this.uuid=Ii()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,i){e*=this.stride,i*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[i+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Ii()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),i=new this.constructor(t,this.stride);return i.setUsage(this.usage),i}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Ii()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},pn=new C,bo=class n{constructor(e,t,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=i,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,i=this.data.count;t<i;t++)pn.fromBufferAttribute(this,t),pn.applyMatrix4(e),this.setXYZ(t,pn.x,pn.y,pn.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)pn.fromBufferAttribute(this,t),pn.applyNormalMatrix(e),this.setXYZ(t,pn.x,pn.y,pn.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)pn.fromBufferAttribute(this,t),pn.transformDirection(e),this.setXYZ(t,pn.x,pn.y,pn.z);return this}getComponent(e,t){let i=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(i=ei(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=xt(i,this.array)),this.data.array[e*this.data.stride+this.offset+t]=i,this}setX(e,t){return this.normalized&&(t=xt(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=xt(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=xt(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=xt(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=ei(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=ei(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=ei(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=ei(t,this.array)),t}setXY(e,t,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=xt(t,this.array),i=xt(i,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this}setXYZ(e,t,i,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=xt(t,this.array),i=xt(i,this.array),s=xt(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=xt(t,this.array),i=xt(i,this.array),s=xt(s,this.array),r=xt(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new kt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new n(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},Sr=class extends fi{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Te(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},dr,Qr=new C,pr=new C,mr=new C,gr=new me,eo=new me,td=new Qe,wa=new C,to=new C,Ta=new C,nf=new me,nh=new me,sf=new me,wr=class extends Et{constructor(e=new Sr){if(super(),this.isSprite=!0,this.type="Sprite",dr===void 0){dr=new mt;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new Ga(t,5);dr.setIndex([0,1,2,0,2,3]),dr.setAttribute("position",new bo(i,3,0,!1)),dr.setAttribute("uv",new bo(i,2,3,!1))}this.geometry=dr,this.material=e,this.center=new me(.5,.5),this.count=1}raycast(e,t){e.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),pr.setFromMatrixScale(this.matrixWorld),td.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),mr.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&pr.multiplyScalar(-mr.z);let i=this.material.rotation,s,r;i!==0&&(r=Math.cos(i),s=Math.sin(i));let o=this.center;Ea(wa.set(-.5,-.5,0),mr,o,pr,s,r),Ea(to.set(.5,-.5,0),mr,o,pr,s,r),Ea(Ta.set(.5,.5,0),mr,o,pr,s,r),nf.set(0,0),nh.set(1,0),sf.set(1,1);let a=e.ray.intersectTriangle(wa,to,Ta,!1,Qr);if(a===null&&(Ea(to.set(-.5,.5,0),mr,o,pr,s,r),nh.set(0,1),a=e.ray.intersectTriangle(wa,Ta,to,!1,Qr),a===null))return;let l=e.ray.origin.distanceTo(Qr);l<e.near||l>e.far||t.push({distance:l,point:Qr.clone(),uv:Ri.getInterpolation(Qr,wa,to,Ta,nf,nh,sf,new me),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}};function Ea(n,e,t,i,s,r){gr.subVectors(n,t).addScalar(.5).multiply(i),s!==void 0?(eo.x=r*gr.x-s*gr.y,eo.y=s*gr.x+r*gr.y):eo.copy(gr),n.copy(e),n.x+=eo.x,n.y+=eo.y,n.applyMatrix4(td)}var ns=class extends gn{constructor(e=null,t=1,i=1,s,r,o,a,l,c=Tn,h=Tn,u,f){super(null,o,a,l,c,h,s,r,u,f),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Ui=class extends kt{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},xr=new Qe,rf=new Qe,Aa=[],of=new Wn,t0=new Qe,no=new lt,io=new En,un=class extends lt{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Ui(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,t0)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Wn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,xr),of.copy(e.boundingBox).applyMatrix4(xr),this.boundingBox.union(of)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new En),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,xr),io.copy(e.boundingSphere).applyMatrix4(xr),this.boundingSphere.union(io)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let i=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,o=e*r+1;for(let a=0;a<i.length;a++)i[a]=s[o+a]}raycast(e,t){let i=this.matrixWorld,s=this.count;if(no.geometry=this.geometry,no.material=this.material,no.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),io.copy(this.boundingSphere),io.applyMatrix4(i),e.ray.intersectsSphere(io)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,xr),rf.multiplyMatrices(i,xr),no.matrixWorld=rf,no.raycast(e,Aa);for(let o=0,a=Aa.length;o<a;o++){let l=Aa[o];l.instanceId=r,l.object=this,t.push(l)}Aa.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Ui(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let i=t.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new ns(new Float32Array(s*this.count),s,this.count,Tl,ii));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<i.length;c++)o+=i[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=s*e;r[l]=a,r.set(i,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},ih=new C,n0=new C,i0=new Ke,Fn=class{constructor(e=new C(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let s=ih.subVectors(i,t).cross(n0.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let i=e.delta(ih),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(i,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||i0.getNormalMatrix(e),s=this.coplanarPoint(ih).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},Ss=new En,s0=new me(.5,.5),Ca=new C,is=class{constructor(e=new Fn,t=new Fn,i=new Fn,s=new Fn,r=new Fn,o=new Fn){this.planes=[e,t,i,s,r,o]}set(e,t,i,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(i),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=ti,i=!1){let s=this.planes,r=e.elements,o=r[0],a=r[1],l=r[2],c=r[3],h=r[4],u=r[5],f=r[6],d=r[7],g=r[8],x=r[9],m=r[10],p=r[11],v=r[12],y=r[13],_=r[14],T=r[15];if(s[0].setComponents(c-o,d-h,p-g,T-v).normalize(),s[1].setComponents(c+o,d+h,p+g,T+v).normalize(),s[2].setComponents(c+a,d+u,p+x,T+y).normalize(),s[3].setComponents(c-a,d-u,p-x,T-y).normalize(),i)s[4].setComponents(l,f,m,_).normalize(),s[5].setComponents(c-l,d-f,p-m,T-_).normalize();else if(s[4].setComponents(c-l,d-f,p-m,T-_).normalize(),t===ti)s[5].setComponents(c+l,d+f,p+m,T+_).normalize();else if(t===uo)s[5].setComponents(l,f,m,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ss.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ss.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ss)}intersectsSprite(e){Ss.center.set(0,0,0);let t=s0.distanceTo(e.center);return Ss.radius=.7071067811865476+t,Ss.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ss)}intersectsSphere(e){let t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let s=t[i];if(Ca.x=s.normal.x>0?e.max.x:e.min.x,Ca.y=s.normal.y>0?e.max.y:e.min.y,Ca.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Ca)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var xn=class extends gn{constructor(e,t,i,s,r,o,a,l,c){super(e,t,i,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},So=class extends gn{constructor(e,t,i=as,s,r,o,a=Tn,l=Tn,c,h=vr,u=1){if(h!==vr&&h!==Ir)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:e,height:t,depth:u};super(f,s,r,o,a,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Mr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},wo=class extends gn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}};var Fi=class n extends mt{constructor(e=1,t=1,i=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],f=[],d=[],g=0,x=[],m=i/2,p=0;v(),o===!1&&(e>0&&y(!0),t>0&&y(!1)),this.setIndex(h),this.setAttribute("position",new Je(u,3)),this.setAttribute("normal",new Je(f,3)),this.setAttribute("uv",new Je(d,2));function v(){let _=new C,T=new C,w=0,A=(t-e)/i;for(let R=0;R<=r;R++){let M=[],b=R/r,P=b*(t-e)+e;for(let L=0;L<=s;L++){let U=L/s,F=U*l+a,z=Math.sin(F),k=Math.cos(F);T.x=P*z,T.y=-b*i+m,T.z=P*k,u.push(T.x,T.y,T.z),_.set(z,A,k).normalize(),f.push(_.x,_.y,_.z),d.push(U,1-b),M.push(g++)}x.push(M)}for(let R=0;R<s;R++)for(let M=0;M<r;M++){let b=x[M][R],P=x[M+1][R],L=x[M+1][R+1],U=x[M][R+1];(e>0||M!==0)&&(h.push(b,P,U),w+=3),(t>0||M!==r-1)&&(h.push(P,L,U),w+=3)}c.addGroup(p,w,0),p+=w}function y(_){let T=g,w=new me,A=new C,R=0,M=_===!0?e:t,b=_===!0?1:-1;for(let L=1;L<=s;L++)u.push(0,m*b,0),f.push(0,b,0),d.push(.5,.5),g++;let P=g;for(let L=0;L<=s;L++){let F=L/s*l+a,z=Math.cos(F),k=Math.sin(F);A.x=M*k,A.y=m*b,A.z=M*z,u.push(A.x,A.y,A.z),f.push(0,b,0),w.x=z*.5+.5,w.y=k*.5*b+.5,d.push(w.x,w.y),g++}for(let L=0;L<s;L++){let U=T+L,F=P+L;_===!0?h.push(F,F+1,U):h.push(F+1,F,U),R+=3}c.addGroup(p,R,_===!0?1:2),p+=R}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var Wa=class n extends mt{constructor(e=[],t=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:i,detail:s};let r=[],o=[];a(s),c(i),h(),this.setAttribute("position",new Je(r,3)),this.setAttribute("normal",new Je(r.slice(),3)),this.setAttribute("uv",new Je(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(v){let y=new C,_=new C,T=new C;for(let w=0;w<t.length;w+=3)d(t[w+0],y),d(t[w+1],_),d(t[w+2],T),l(y,_,T,v)}function l(v,y,_,T){let w=T+1,A=[];for(let R=0;R<=w;R++){A[R]=[];let M=v.clone().lerp(_,R/w),b=y.clone().lerp(_,R/w),P=w-R;for(let L=0;L<=P;L++)L===0&&R===w?A[R][L]=M:A[R][L]=M.clone().lerp(b,L/P)}for(let R=0;R<w;R++)for(let M=0;M<2*(w-R)-1;M++){let b=Math.floor(M/2);M%2===0?(f(A[R][b+1]),f(A[R+1][b]),f(A[R][b])):(f(A[R][b+1]),f(A[R+1][b+1]),f(A[R+1][b]))}}function c(v){let y=new C;for(let _=0;_<r.length;_+=3)y.x=r[_+0],y.y=r[_+1],y.z=r[_+2],y.normalize().multiplyScalar(v),r[_+0]=y.x,r[_+1]=y.y,r[_+2]=y.z}function h(){let v=new C;for(let y=0;y<r.length;y+=3){v.x=r[y+0],v.y=r[y+1],v.z=r[y+2];let _=m(v)/2/Math.PI+.5,T=p(v)/Math.PI+.5;o.push(_,1-T)}g(),u()}function u(){for(let v=0;v<o.length;v+=6){let y=o[v+0],_=o[v+2],T=o[v+4],w=Math.max(y,_,T),A=Math.min(y,_,T);w>.9&&A<.1&&(y<.2&&(o[v+0]+=1),_<.2&&(o[v+2]+=1),T<.2&&(o[v+4]+=1))}}function f(v){r.push(v.x,v.y,v.z)}function d(v,y){let _=v*3;y.x=e[_+0],y.y=e[_+1],y.z=e[_+2]}function g(){let v=new C,y=new C,_=new C,T=new C,w=new me,A=new me,R=new me;for(let M=0,b=0;M<r.length;M+=9,b+=6){v.set(r[M+0],r[M+1],r[M+2]),y.set(r[M+3],r[M+4],r[M+5]),_.set(r[M+6],r[M+7],r[M+8]),w.set(o[b+0],o[b+1]),A.set(o[b+2],o[b+3]),R.set(o[b+4],o[b+5]),T.copy(v).add(y).add(_).divideScalar(3);let P=m(T);x(w,b+0,v,P),x(A,b+2,y,P),x(R,b+4,_,P)}}function x(v,y,_,T){T<0&&v.x===1&&(o[y]=v.x-1),_.x===0&&_.z===0&&(o[y]=T/2/Math.PI+.5)}function m(v){return Math.atan2(v.z,-v.x)}function p(v){return Math.atan2(-v.y,Math.sqrt(v.x*v.x+v.z*v.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.vertices,e.indices,e.radius,e.details)}};var Xn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(e,t){let i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],i,s=this.getPoint(0),r=0;t.push(0);for(let o=1;o<=e;o++)i=this.getPoint(o/e),r+=i.distanceTo(s),t.push(r),s=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let i=this.getLengths(),s=0,r=i.length,o;t?o=t:o=e*i[r-1];let a=0,l=r-1,c;for(;a<=l;)if(s=Math.floor(a+(l-a)/2),c=i[s]-o,c<0)a=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,i[s]===o)return s/(r-1);let h=i[s],f=i[s+1]-h,d=(o-h)/f;return(s+d)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),l=t||(o.isVector2?new me:new C);return l.copy(a).sub(o).normalize(),l}getTangentAt(e,t){let i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t=!1){let i=new C,s=[],r=[],o=[],a=new C,l=new Qe;for(let d=0;d<=e;d++){let g=d/e;s[d]=this.getTangentAt(g,new C)}r[0]=new C,o[0]=new C;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=c&&(c=h,i.set(1,0,0)),u<=c&&(c=u,i.set(0,1,0)),f<=c&&i.set(0,0,1),a.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let d=1;d<=e;d++){if(r[d]=r[d-1].clone(),o[d]=o[d-1].clone(),a.crossVectors(s[d-1],s[d]),a.length()>Number.EPSILON){a.normalize();let g=Math.acos(ot(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(l.makeRotationAxis(a,g))}o[d].crossVectors(s[d],r[d])}if(t===!0){let d=Math.acos(ot(r[0].dot(r[e]),-1,1));d/=e,s[0].dot(a.crossVectors(r[0],r[e]))>0&&(d=-d);for(let g=1;g<=e;g++)r[g].applyMatrix4(l.makeRotationAxis(s[g],d*g)),o[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},To=class extends Xn{constructor(e=0,t=0,i=1,s=1,r=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(e,t=new me){let i=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=l-this.aX,d=c-this.aY;l=f*h-d*u+this.aX,c=f*u+d*h+this.aY}return i.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Xa=class extends To{constructor(e,t,i,s,r,o){super(e,t,i,i,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function Uh(){let n=0,e=0,t=0,i=0;function s(r,o,a,l){n=r,e=a,t=-3*r+3*o-2*a-l,i=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){s(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,h,u){let f=(o-r)/c-(a-r)/(c+h)+(a-o)/h,d=(a-o)/h-(l-o)/(h+u)+(l-a)/u;f*=h,d*=h,s(o,a,f,d)},calc:function(r){let o=r*r,a=o*r;return n+e*r+t*o+i*a}}}var Ra=new C,sh=new Uh,rh=new Uh,oh=new Uh,di=class extends Xn{constructor(e=[],t=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=s}getPoint(e,t=new C){let i=t,s=this.points,r=s.length,o=(r-(this.closed?0:1))*e,a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,h;this.closed||a>0?c=s[(a-1)%r]:(Ra.subVectors(s[0],s[1]).add(s[0]),c=Ra);let u=s[a%r],f=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(Ra.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Ra),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,g=Math.pow(c.distanceToSquared(u),d),x=Math.pow(u.distanceToSquared(f),d),m=Math.pow(f.distanceToSquared(h),d);x<1e-4&&(x=1),g<1e-4&&(g=x),m<1e-4&&(m=x),sh.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,g,x,m),rh.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,g,x,m),oh.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,g,x,m)}else this.curveType==="catmullrom"&&(sh.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),rh.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),oh.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return i.set(sh.calc(l),rh.calc(l),oh.calc(l)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new C().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function af(n,e,t,i,s){let r=(i-e)*.5,o=(s-t)*.5,a=n*n,l=n*a;return(2*t-2*i+r+o)*l+(-3*t+3*i-2*r-o)*a+r*n+t}function r0(n,e){let t=1-n;return t*t*e}function o0(n,e){return 2*(1-n)*n*e}function a0(n,e){return n*n*e}function ao(n,e,t,i){return r0(n,e)+o0(n,t)+a0(n,i)}function l0(n,e){let t=1-n;return t*t*t*e}function c0(n,e){let t=1-n;return 3*t*t*n*e}function h0(n,e){return 3*(1-n)*n*n*e}function u0(n,e){return n*n*n*e}function lo(n,e,t,i,s){return l0(n,e)+c0(n,t)+h0(n,i)+u0(n,s)}var qa=class extends Xn{constructor(e=new me,t=new me,i=new me,s=new me){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new me){let i=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(lo(e,s.x,r.x,o.x,a.x),lo(e,s.y,r.y,o.y,a.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Ya=class extends Xn{constructor(e=new C,t=new C,i=new C,s=new C){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new C){let i=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(lo(e,s.x,r.x,o.x,a.x),lo(e,s.y,r.y,o.y,a.y),lo(e,s.z,r.z,o.z,a.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Za=class extends Xn{constructor(e=new me,t=new me){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new me){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new me){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ja=class extends Xn{constructor(e=new C,t=new C){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new C){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new C){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ka=class extends Xn{constructor(e=new me,t=new me,i=new me){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new me){let i=t,s=this.v0,r=this.v1,o=this.v2;return i.set(ao(e,s.x,r.x,o.x),ao(e,s.y,r.y,o.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Eo=class extends Xn{constructor(e=new C,t=new C,i=new C){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new C){let i=t,s=this.v0,r=this.v1,o=this.v2;return i.set(ao(e,s.x,r.x,o.x),ao(e,s.y,r.y,o.y),ao(e,s.z,r.z,o.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},$a=class extends Xn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new me){let i=t,s=this.points,r=(s.length-1)*e,o=Math.floor(r),a=r-o,l=s[o===0?o:o-1],c=s[o],h=s[o>s.length-2?s.length-1:o+1],u=s[o>s.length-3?s.length-1:o+2];return i.set(af(a,l.x,c.x,h.x,u.x),af(a,l.y,c.y,h.y,u.y)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new me().fromArray(s))}return this}},f0=Object.freeze({__proto__:null,ArcCurve:Xa,CatmullRomCurve3:di,CubicBezierCurve:qa,CubicBezierCurve3:Ya,EllipseCurve:To,LineCurve:Za,LineCurve3:Ja,QuadraticBezierCurve:Ka,QuadraticBezierCurve3:Eo,SplineCurve:$a});var Cn=class n extends Wa{constructor(e=1,t=0){let i=(1+Math.sqrt(5))/2,s=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new n(e.radius,e.detail)}},Ni=class n extends mt{constructor(e=[new me(0,-.5),new me(.5,0),new me(0,.5)],t=12,i=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:i,phiLength:s},t=Math.floor(t),s=ot(s,0,Math.PI*2);let r=[],o=[],a=[],l=[],c=[],h=1/t,u=new C,f=new me,d=new C,g=new C,x=new C,m=0,p=0;for(let v=0;v<=e.length-1;v++)switch(v){case 0:m=e[v+1].x-e[v].x,p=e[v+1].y-e[v].y,d.x=p*1,d.y=-m,d.z=p*0,x.copy(d),d.normalize(),l.push(d.x,d.y,d.z);break;case e.length-1:l.push(x.x,x.y,x.z);break;default:m=e[v+1].x-e[v].x,p=e[v+1].y-e[v].y,d.x=p*1,d.y=-m,d.z=p*0,g.copy(d),d.x+=x.x,d.y+=x.y,d.z+=x.z,d.normalize(),l.push(d.x,d.y,d.z),x.copy(g)}for(let v=0;v<=t;v++){let y=i+v*h*s,_=Math.sin(y),T=Math.cos(y);for(let w=0;w<=e.length-1;w++){u.x=e[w].x*_,u.y=e[w].y,u.z=e[w].x*T,o.push(u.x,u.y,u.z),f.x=v/t,f.y=w/(e.length-1),a.push(f.x,f.y);let A=l[3*w+0]*_,R=l[3*w+1],M=l[3*w+0]*T;c.push(A,R,M)}}for(let v=0;v<t;v++)for(let y=0;y<e.length-1;y++){let _=y+v*e.length,T=_,w=_+e.length,A=_+e.length+1,R=_+1;r.push(T,w,R),r.push(A,R,w)}this.setIndex(r),this.setAttribute("position",new Je(o,3)),this.setAttribute("uv",new Je(a,2)),this.setAttribute("normal",new Je(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.points,e.segments,e.phiStart,e.phiLength)}};var on=class n extends mt{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(i),l=Math.floor(s),c=a+1,h=l+1,u=e/a,f=t/l,d=[],g=[],x=[],m=[];for(let p=0;p<h;p++){let v=p*f-o;for(let y=0;y<c;y++){let _=y*u-r;g.push(_,-v,0),x.push(0,0,1),m.push(y/a),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let v=0;v<a;v++){let y=v+c*p,_=v+c*(p+1),T=v+1+c*(p+1),w=v+1+c*p;d.push(y,_,w),d.push(_,T,w)}this.setIndex(d),this.setAttribute("position",new Je(g,3)),this.setAttribute("normal",new Je(x,3)),this.setAttribute("uv",new Je(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}};var Rs=class n extends mt{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let l=Math.min(o+a,Math.PI),c=0,h=[],u=new C,f=new C,d=[],g=[],x=[],m=[];for(let p=0;p<=i;p++){let v=[],y=p/i,_=0;p===0&&o===0?_=.5/t:p===i&&l===Math.PI&&(_=-.5/t);for(let T=0;T<=t;T++){let w=T/t;u.x=-e*Math.cos(s+w*r)*Math.sin(o+y*a),u.y=e*Math.cos(o+y*a),u.z=e*Math.sin(s+w*r)*Math.sin(o+y*a),g.push(u.x,u.y,u.z),f.copy(u).normalize(),x.push(f.x,f.y,f.z),m.push(w+_,1-y),v.push(c++)}h.push(v)}for(let p=0;p<i;p++)for(let v=0;v<t;v++){let y=h[p][v+1],_=h[p][v],T=h[p+1][v],w=h[p+1][v+1];(p!==0||o>0)&&d.push(y,_,w),(p!==i-1||l<Math.PI)&&d.push(_,T,w)}this.setIndex(d),this.setAttribute("position",new Je(g,3)),this.setAttribute("normal",new Je(x,3)),this.setAttribute("uv",new Je(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var _n=class n extends mt{constructor(e=1,t=.4,i=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:i,tubularSegments:s,arc:r},i=Math.floor(i),s=Math.floor(s);let o=[],a=[],l=[],c=[],h=new C,u=new C,f=new C;for(let d=0;d<=i;d++)for(let g=0;g<=s;g++){let x=g/s*r,m=d/i*Math.PI*2;u.x=(e+t*Math.cos(m))*Math.cos(x),u.y=(e+t*Math.cos(m))*Math.sin(x),u.z=t*Math.sin(m),a.push(u.x,u.y,u.z),h.x=e*Math.cos(x),h.y=e*Math.sin(x),f.subVectors(u,h).normalize(),l.push(f.x,f.y,f.z),c.push(g/s),c.push(d/i)}for(let d=1;d<=i;d++)for(let g=1;g<=s;g++){let x=(s+1)*d+g-1,m=(s+1)*(d-1)+g-1,p=(s+1)*(d-1)+g,v=(s+1)*d+g;o.push(x,m,v),o.push(m,p,v)}this.setIndex(o),this.setAttribute("position",new Je(a,3)),this.setAttribute("normal",new Je(l,3)),this.setAttribute("uv",new Je(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}};var Is=class n extends mt{constructor(e=new Eo(new C(-1,-1,0),new C(-1,1,0),new C(1,1,0)),t=64,i=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:i,radialSegments:s,closed:r};let o=e.computeFrenetFrames(t,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;let a=new C,l=new C,c=new me,h=new C,u=[],f=[],d=[],g=[];x(),this.setIndex(g),this.setAttribute("position",new Je(u,3)),this.setAttribute("normal",new Je(f,3)),this.setAttribute("uv",new Je(d,2));function x(){for(let y=0;y<t;y++)m(y);m(r===!1?t:0),v(),p()}function m(y){h=e.getPointAt(y/t,h);let _=o.normals[y],T=o.binormals[y];for(let w=0;w<=s;w++){let A=w/s*Math.PI*2,R=Math.sin(A),M=-Math.cos(A);l.x=M*_.x+R*T.x,l.y=M*_.y+R*T.y,l.z=M*_.z+R*T.z,l.normalize(),f.push(l.x,l.y,l.z),a.x=h.x+i*l.x,a.y=h.y+i*l.y,a.z=h.z+i*l.z,u.push(a.x,a.y,a.z)}}function p(){for(let y=1;y<=t;y++)for(let _=1;_<=s;_++){let T=(s+1)*(y-1)+(_-1),w=(s+1)*y+(_-1),A=(s+1)*y+_,R=(s+1)*(y-1)+_;g.push(T,w,R),g.push(w,A,R)}}function v(){for(let y=0;y<=t;y++)for(let _=0;_<=s;_++)c.x=y/t,c.y=_/s,d.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new n(new f0[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}};var ss=class extends fi{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Te(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Te(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ic,this.normalScale=new me(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new An,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var Ht=class extends fi{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Te(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Te(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ic,this.normalScale=new me(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new An,this.combine=_l,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},ja=class extends fi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Vf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Qa=class extends fi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Ia(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function d0(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}var Ps=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=i+2;;){if(s===void 0){if(e<r)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(r=s,s=t[++i],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(i=2,r=a);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=t[--i-1],e>=r)break e}o=i,i=0;break t}break n}for(;i<o;){let a=i+o>>>1;e<t[a]?o=a:i=a+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=i[r+o];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},el=class extends Ps{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:ch,endingEnd:ch}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case hh:r=e,a=2*t-i;break;case uh:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=i}if(l===void 0)switch(this.getSettings_().endingEnd){case hh:o=e,l=2*i-t;break;case uh:o=1,l=i+s[1]-s[0];break;default:o=e-1,l=t}let c=(i-t)*.5,h=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,g=(i-t)/(s-t),x=g*g,m=x*g,p=-f*m+2*f*x-f*g,v=(1+f)*m+(-1.5-2*f)*x+(-.5+f)*g+1,y=(-1-d)*m+(1.5+d)*x+.5*g,_=d*m-d*x;for(let T=0;T!==a;++T)r[T]=p*o[h+T]+v*o[c+T]+y*o[l+T]+_*o[u+T];return r}},tl=class extends Ps{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=(i-t)/(s-t),u=1-h;for(let f=0;f!==a;++f)r[f]=o[c+f]*u+o[l+f]*h;return r}},nl=class extends Ps{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},On=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Ia(t,this.TimeBufferType),this.values=Ia(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:Ia(e.times,Array),values:Ia(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s)}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new nl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new tl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new el(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case co:t=this.InterpolantFactoryMethodDiscrete;break;case Fa:t=this.InterpolantFactoryMethodLinear;break;case Pa:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return console.warn("THREE.KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return co;case this.InterpolantFactoryMethodLinear:return Fa;case this.InterpolantFactoryMethodSmooth:return Pa}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e}return this}trim(e,t){let i=this.times,s=i.length,r=0,o=s-1;for(;r!==s&&i[r]<e;)++r;for(;o!==-1&&i[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=i.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let l=i[a];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(s!==void 0&&d0(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===Pa,r=e.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=e[a],h=e[a+1];if(c!==h&&(a!==1||c!==e[0]))if(s)l=!0;else{let u=a*i,f=u-i,d=u+i;for(let g=0;g!==i;++g){let x=t[u+g];if(x!==t[f+g]||x!==t[d+g]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];let u=a*i,f=o*i;for(let d=0;d!==i;++d)t[f+d]=t[u+d]}++o}}if(r>0){e[o]=e[r];for(let a=r*i,l=o*i,c=0;c!==i;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};On.prototype.ValueTypeName="";On.prototype.TimeBufferType=Float32Array;On.prototype.ValueBufferType=Float32Array;On.prototype.DefaultInterpolation=Fa;var rs=class extends On{constructor(e,t,i){super(e,t,i)}};rs.prototype.ValueTypeName="bool";rs.prototype.ValueBufferType=Array;rs.prototype.DefaultInterpolation=co;rs.prototype.InterpolantFactoryMethodLinear=void 0;rs.prototype.InterpolantFactoryMethodSmooth=void 0;var il=class extends On{constructor(e,t,i,s){super(e,t,i,s)}};il.prototype.ValueTypeName="color";var sl=class extends On{constructor(e,t,i,s){super(e,t,i,s)}};sl.prototype.ValueTypeName="number";var rl=class extends Ps{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(i-t)/(s-t),c=e*a;for(let h=c+a;c!==h;c+=4)St.slerpFlat(r,0,o,c-a,o,c,l);return r}},Ao=class extends On{constructor(e,t,i,s){super(e,t,i,s)}InterpolantFactoryMethodLinear(e){return new rl(this.times,this.values,this.getValueSize(),e)}};Ao.prototype.ValueTypeName="quaternion";Ao.prototype.InterpolantFactoryMethodSmooth=void 0;var os=class extends On{constructor(e,t,i){super(e,t,i)}};os.prototype.ValueTypeName="string";os.prototype.ValueBufferType=Array;os.prototype.DefaultInterpolation=co;os.prototype.InterpolantFactoryMethodLinear=void 0;os.prototype.InterpolantFactoryMethodSmooth=void 0;var ol=class extends On{constructor(e,t,i,s){super(e,t,i,s)}};ol.prototype.ValueTypeName="vector";var al=class{constructor(e,t,i){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this.abortController=new AbortController,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=c.length;u<f;u+=2){let d=c[u],g=c[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return g}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},nd=new al,ll=class{constructor(e){this.manager=e!==void 0?e:nd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};ll.DEFAULT_MATERIAL_NAME="__DEFAULT";var Ls=class extends Et{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Te(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},Co=class extends Ls{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Et.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Te(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},ah=new Qe,lf=new C,cf=new C,Ro=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new me(512,512),this.mapType=ni,this.map=null,this.mapPass=null,this.matrix=new Qe,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new is,this._frameExtents=new me(1,1),this._viewportCount=1,this._viewports=[new _t(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,i=this.matrix;lf.setFromMatrixPosition(e.matrixWorld),t.position.copy(lf),cf.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(cf),t.updateMatrixWorld(),ah.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(ah,t.coordinateSystem,t.reversedDepth),t.reversedDepth?i.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(ah)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},dh=class extends Ro{constructor(){super(new rn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,i=Cs*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(i!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=i,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}},Io=class extends Ls{constructor(e,t,i=0,s=Math.PI/3,r=0,o=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Et.DEFAULT_UP),this.updateMatrix(),this.target=new Et,this.distance=i,this.angle=s,this.penumbra=r,this.decay=o,this.map=null,this.shadow=new dh}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},hf=new Qe,so=new C,lh=new C,ph=class extends Ro{constructor(){super(new rn(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new me(4,2),this._viewportCount=6,this._viewports=[new _t(2,1,1,1),new _t(0,1,1,1),new _t(3,1,1,1),new _t(1,1,1,1),new _t(3,0,1,1),new _t(1,0,1,1)],this._cubeDirections=[new C(1,0,0),new C(-1,0,0),new C(0,0,1),new C(0,0,-1),new C(0,1,0),new C(0,-1,0)],this._cubeUps=[new C(0,1,0),new C(0,1,0),new C(0,1,0),new C(0,1,0),new C(0,0,1),new C(0,0,-1)]}updateMatrices(e,t=0){let i=this.camera,s=this.matrix,r=e.distance||i.far;r!==i.far&&(i.far=r,i.updateProjectionMatrix()),so.setFromMatrixPosition(e.matrixWorld),i.position.copy(so),lh.copy(i.position),lh.add(this._cubeDirections[t]),i.up.copy(this._cubeUps[t]),i.lookAt(lh),i.updateMatrixWorld(),s.makeTranslation(-so.x,-so.y,-so.z),hf.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),this._frustum.setFromProjectionMatrix(hf,i.coordinateSystem,i.reversedDepth)}},Po=class extends Ls{constructor(e,t,i=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=s,this.shadow=new ph}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}},Lo=class extends _o{constructor(e=-1,t=1,i=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,o=i+e,a=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},mh=class extends Ro{constructor(){super(new Lo(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Tr=class extends Ls{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Et.DEFAULT_UP),this.updateMatrix(),this.target=new Et,this.shadow=new mh}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var cl=class extends rn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var Fh="\\[\\]\\.:\\/",p0=new RegExp("["+Fh+"]","g"),Nh="[^"+Fh+"]",m0="[^"+Fh.replace("\\.","")+"]",g0=/((?:WC+[\/:])*)/.source.replace("WC",Nh),x0=/(WCOD+)?/.source.replace("WCOD",m0),_0=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Nh),v0=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Nh),y0=new RegExp("^"+g0+x0+_0+v0+"$"),M0=["material","materials","bones","map"],gh=class{constructor(e,t,i){let s=i||Ut.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},Ut=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(p0,"")}static parseTrackName(e){let t=y0.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);M0.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let l=i(a.children);if(l)return l}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[s];if(o===void 0){let c=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ut.Composite=gh;Ut.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ut.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ut.prototype.GetterByBindingType=[Ut.prototype._getValue_direct,Ut.prototype._getValue_array,Ut.prototype._getValue_arrayElement,Ut.prototype._getValue_toArray];Ut.prototype.SetterByBindingTypeAndVersioning=[[Ut.prototype._setValue_direct,Ut.prototype._setValue_direct_setNeedsUpdate,Ut.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ut.prototype._setValue_array,Ut.prototype._setValue_array_setNeedsUpdate,Ut.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ut.prototype._setValue_arrayElement,Ut.prototype._setValue_arrayElement_setNeedsUpdate,Ut.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ut.prototype._setValue_fromArray,Ut.prototype._setValue_fromArray_setNeedsUpdate,Ut.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Uv=new Float32Array(1);function Bh(n,e,t,i){let s=b0(i);switch(t){case Eh:return n*e;case Tl:return n*e/s.components*s.byteLength;case El:return n*e/s.components*s.byteLength;case Ch:return n*e*2/s.components*s.byteLength;case Al:return n*e*2/s.components*s.byteLength;case Ah:return n*e*3/s.components*s.byteLength;case qn:return n*e*4/s.components*s.byteLength;case Cl:return n*e*4/s.components*s.byteLength;case Fo:case No:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Bo:case Oo:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Il:case Ll:return Math.max(n,16)*Math.max(e,8)/4;case Rl:case Pl:return Math.max(n,8)*Math.max(e,8)/2;case Dl:case Ul:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Fl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Nl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Bl:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case Ol:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case kl:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case zl:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case Vl:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case Hl:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case Gl:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case Wl:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Xl:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case ql:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case Yl:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case Zl:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case Jl:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case Kl:case $l:case jl:return Math.ceil(n/4)*Math.ceil(e/4)*16;case Ql:case ec:return Math.ceil(n/4)*Math.ceil(e/4)*8;case tc:case nc:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function b0(n){switch(n){case ni:case bh:return{byteLength:1,components:1};case Ar:case Sh:case Cr:return{byteLength:2,components:1};case Sl:case wl:return{byteLength:2,components:4};case as:case bl:case ii:return{byteLength:4,components:1};case wh:case Th:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");function Ed(){let n=null,e=!1,t=null,i=null;function s(r,o){t(r,o),i=n.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function w0(n){let e=new WeakMap;function t(a,l){let c=a.array,h=a.usage,u=c.byteLength,f=n.createBuffer();n.bindBuffer(l,f),n.bufferData(l,c,h),a.onUploadCallback();let d;if(c instanceof Float32Array)d=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=n.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?d=n.HALF_FLOAT:d=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=n.SHORT;else if(c instanceof Uint32Array)d=n.UNSIGNED_INT;else if(c instanceof Int32Array)d=n.INT;else if(c instanceof Int8Array)d=n.BYTE;else if(c instanceof Uint8Array)d=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function i(a,l,c){let h=l.array,u=l.updateRanges;if(n.bindBuffer(c,a),u.length===0)n.bufferSubData(c,0,h);else{u.sort((d,g)=>d.start-g.start);let f=0;for(let d=1;d<u.length;d++){let g=u[f],x=u[d];x.start<=g.start+g.count+1?g.count=Math.max(g.count,x.start+x.count-g.start):(++f,u[f]=x)}u.length=f+1;for(let d=0,g=u.length;d<g;d++){let x=u[d];n.bufferSubData(c,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=e.get(a);l&&(n.deleteBuffer(l.buffer),e.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=e.get(a);if(c===void 0)e.set(a,t(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var T0=`#ifdef USE_ALPHAHASH
if(diffuseColor.a < getAlphaHashThreshold(vPosition))discard;
#endif`,E0=`#ifdef USE_ALPHAHASH
const float ALPHA_HASH_SCALE = 0.05;
float hash2D(vec2 value){
return fract(1.0e4 * sin(17.0 * value.x + 0.1 * value.y)*(0.1 + abs(sin(13.0 * value.y + value.x))));
}
float hash3D(vec3 value){
return hash2D(vec2(hash2D(value.xy),value.z));
}
float getAlphaHashThreshold(vec3 position){
float maxDeriv = max(
length(dFdx(position.xyz)),
length(dFdy(position.xyz))
);
float pixScale = 1.0 /(ALPHA_HASH_SCALE * maxDeriv);
vec2 pixScales = vec2(
exp2(floor(log2(pixScale))),
exp2(ceil(log2(pixScale)))
);
vec2 alpha = vec2(
hash3D(floor(pixScales.x * position.xyz)),
hash3D(floor(pixScales.y * position.xyz))
);
float lerpFactor = fract(log2(pixScale));
float x =(1.0 - lerpFactor)* alpha.x + lerpFactor * alpha.y;
float a = min(lerpFactor,1.0 - lerpFactor);
vec3 cases = vec3(
x * x /(2.0 * a *(1.0 - a)),
(x - 0.5 * a)/(1.0 - a),
1.0 -((1.0 - x)*(1.0 - x)/(2.0 * a *(1.0 - a)))
);
float threshold =(x <(1.0 - a))
?((x < a)? cases.x : cases.y)
: cases.z;
return clamp(threshold,1.0e-6,1.0);
}
#endif`,A0=`#ifdef USE_ALPHAMAP
diffuseColor.a *= texture2D(alphaMap,vAlphaMapUv).g;
#endif`,C0=`#ifdef USE_ALPHAMAP
uniform sampler2D alphaMap;
#endif`,R0=`#ifdef USE_ALPHATEST
#ifdef ALPHA_TO_COVERAGE
diffuseColor.a = smoothstep(alphaTest,alphaTest + fwidth(diffuseColor.a),diffuseColor.a);
if(diffuseColor.a == 0.0)discard;
#else
if(diffuseColor.a < alphaTest)discard;
#endif
#endif`,I0=`#ifdef USE_ALPHATEST
uniform float alphaTest;
#endif`,P0=`#ifdef USE_AOMAP
float ambientOcclusion =(texture2D(aoMap,vAoMapUv).r - 1.0)* aoMapIntensity + 1.0;
reflectedLight.indirectDiffuse *= ambientOcclusion;
#if defined( USE_CLEARCOAT )
clearcoatSpecularIndirect *= ambientOcclusion;
#endif
#if defined( USE_SHEEN )
sheenSpecularIndirect *= ambientOcclusion;
#endif
#if defined( USE_ENVMAP ) && defined( STANDARD )
float dotNV = saturate(dot(geometryNormal,geometryViewDir));
reflectedLight.indirectSpecular *= computeSpecularOcclusion(dotNV,ambientOcclusion,material.roughness);
#endif
#endif`,L0=`#ifdef USE_AOMAP
uniform sampler2D aoMap;
uniform float aoMapIntensity;
#endif`,D0=`#ifdef USE_BATCHING
#if ! defined( GL_ANGLE_multi_draw )
#define gl_DrawID _gl_DrawID
uniform int _gl_DrawID;
#endif
uniform highp sampler2D batchingTexture;
uniform highp usampler2D batchingIdTexture;
mat4 getBatchingMatrix(const in float i){
int size = textureSize(batchingTexture,0).x;
int j = int(i)* 4;
int x = j % size;
int y = j / size;
vec4 v1 = texelFetch(batchingTexture,ivec2(x,y),0);
vec4 v2 = texelFetch(batchingTexture,ivec2(x + 1,y),0);
vec4 v3 = texelFetch(batchingTexture,ivec2(x + 2,y),0);
vec4 v4 = texelFetch(batchingTexture,ivec2(x + 3,y),0);
return mat4(v1,v2,v3,v4);
}
float getIndirectIndex(const in int i){
int size = textureSize(batchingIdTexture,0).x;
int x = i % size;
int y = i / size;
return float(texelFetch(batchingIdTexture,ivec2(x,y),0).r);
}
#endif
#ifdef USE_BATCHING_COLOR
uniform sampler2D batchingColorTexture;
vec3 getBatchingColor(const in float i){
int size = textureSize(batchingColorTexture,0).x;
int j = int(i);
int x = j % size;
int y = j / size;
return texelFetch(batchingColorTexture,ivec2(x,y),0).rgb;
}
#endif`,U0=`#ifdef USE_BATCHING
mat4 batchingMatrix = getBatchingMatrix(getIndirectIndex(gl_DrawID));
#endif`,F0=`vec3 transformed = vec3(position);
#ifdef USE_ALPHAHASH
vPosition = vec3(position);
#endif`,N0=`vec3 objectNormal = vec3(normal);
#ifdef USE_TANGENT
vec3 objectTangent = vec3(tangent.xyz);
#endif`,B0=`float G_BlinnPhong_Implicit(){
return 0.25;
}
float D_BlinnPhong(const in float shininess,const in float dotNH){
return RECIPROCAL_PI *(shininess * 0.5 + 1.0)* pow(dotNH,shininess);
}
vec3 BRDF_BlinnPhong(const in vec3 lightDir,const in vec3 viewDir,const in vec3 normal,const in vec3 specularColor,const in float shininess){
vec3 halfDir = normalize(lightDir + viewDir);
float dotNH = saturate(dot(normal,halfDir));
float dotVH = saturate(dot(viewDir,halfDir));
vec3 F = F_Schlick(specularColor,1.0,dotVH);
float G = G_BlinnPhong_Implicit();
float D = D_BlinnPhong(shininess,dotNH);
return F *(G * D);
}// validated`,O0=`#ifdef USE_IRIDESCENCE
const mat3 XYZ_TO_REC709 = mat3(
3.2404542,-0.9692660,0.0556434,
-1.5371385,1.8760108,-0.2040259,
-0.4985314,0.0415560,1.0572252
);
vec3 Fresnel0ToIor(vec3 fresnel0){
vec3 sqrtF0 = sqrt(fresnel0);
return(vec3(1.0)+ sqrtF0)/(vec3(1.0)- sqrtF0);
}
vec3 IorToFresnel0(vec3 transmittedIor,float incidentIor){
return pow2((transmittedIor - vec3(incidentIor))/(transmittedIor + vec3(incidentIor)));
}
float IorToFresnel0(float transmittedIor,float incidentIor){
return pow2((transmittedIor - incidentIor)/(transmittedIor + incidentIor));
}
vec3 evalSensitivity(float OPD,vec3 shift){
float phase = 2.0 * PI * OPD * 1.0e-9;
vec3 val = vec3(5.4856e-13,4.4201e-13,5.2481e-13);
vec3 pos = vec3(1.6810e+06,1.7953e+06,2.2084e+06);
vec3 var = vec3(4.3278e+09,9.3046e+09,6.6121e+09);
vec3 xyz = val * sqrt(2.0 * PI * var)* cos(pos * phase + shift)* exp(- pow2(phase)* var);
xyz.x += 9.7470e-14 * sqrt(2.0 * PI * 4.5282e+09)* cos(2.2399e+06 * phase + shift[ 0 ])* exp(- 4.5282e+09 * pow2(phase));
xyz /= 1.0685e-7;
vec3 rgb = XYZ_TO_REC709 * xyz;
return rgb;
}
vec3 evalIridescence(float outsideIOR,float eta2,float cosTheta1,float thinFilmThickness,vec3 baseF0){
vec3 I;
float iridescenceIOR = mix(outsideIOR,eta2,smoothstep(0.0,0.03,thinFilmThickness));
float sinTheta2Sq = pow2(outsideIOR / iridescenceIOR)*(1.0 - pow2(cosTheta1));
float cosTheta2Sq = 1.0 - sinTheta2Sq;
if(cosTheta2Sq < 0.0){
return vec3(1.0);
}
float cosTheta2 = sqrt(cosTheta2Sq);
float R0 = IorToFresnel0(iridescenceIOR,outsideIOR);
float R12 = F_Schlick(R0,1.0,cosTheta1);
float T121 = 1.0 - R12;
float phi12 = 0.0;
if(iridescenceIOR < outsideIOR)phi12 = PI;
float phi21 = PI - phi12;
vec3 baseIOR = Fresnel0ToIor(clamp(baseF0,0.0,0.9999));		vec3 R1 = IorToFresnel0(baseIOR,iridescenceIOR);
vec3 R23 = F_Schlick(R1,1.0,cosTheta2);
vec3 phi23 = vec3(0.0);
if(baseIOR[ 0 ] < iridescenceIOR)phi23[ 0 ] = PI;
if(baseIOR[ 1 ] < iridescenceIOR)phi23[ 1 ] = PI;
if(baseIOR[ 2 ] < iridescenceIOR)phi23[ 2 ] = PI;
float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
vec3 phi = vec3(phi21)+ phi23;
vec3 R123 = clamp(R12 * R23,1e-5,0.9999);
vec3 r123 = sqrt(R123);
vec3 Rs = pow2(T121)* R23 /(vec3(1.0)- R123);
vec3 C0 = R12 + Rs;
I = C0;
vec3 Cm = Rs - T121;
for(int m = 1;m <= 2;++ m){
Cm *= r123;
vec3 Sm = 2.0 * evalSensitivity(float(m)* OPD,float(m)* phi);
I += Cm * Sm;
}
return max(I,vec3(0.0));
}
#endif`,k0=`#ifdef USE_BUMPMAP
uniform sampler2D bumpMap;
uniform float bumpScale;
vec2 dHdxy_fwd(){
vec2 dSTdx = dFdx(vBumpMapUv);
vec2 dSTdy = dFdy(vBumpMapUv);
float Hll = bumpScale * texture2D(bumpMap,vBumpMapUv).x;
float dBx = bumpScale * texture2D(bumpMap,vBumpMapUv + dSTdx).x - Hll;
float dBy = bumpScale * texture2D(bumpMap,vBumpMapUv + dSTdy).x - Hll;
return vec2(dBx,dBy);
}
vec3 perturbNormalArb(vec3 surf_pos,vec3 surf_norm,vec2 dHdxy,float faceDirection){
vec3 vSigmaX = normalize(dFdx(surf_pos.xyz));
vec3 vSigmaY = normalize(dFdy(surf_pos.xyz));
vec3 vN = surf_norm;
vec3 R1 = cross(vSigmaY,vN);
vec3 R2 = cross(vN,vSigmaX);
float fDet = dot(vSigmaX,R1)* faceDirection;
vec3 vGrad = sign(fDet)*(dHdxy.x * R1 + dHdxy.y * R2);
return normalize(abs(fDet)* surf_norm - vGrad);
}
#endif`,z0=`#if NUM_CLIPPING_PLANES > 0
vec4 plane;
#ifdef ALPHA_TO_COVERAGE
float distanceToPlane,distanceGradient;
float clipOpacity = 1.0;
#pragma unroll_loop_start
for(int i = 0;i < UNION_CLIPPING_PLANES;i ++){
plane = clippingPlanes[ i ];
distanceToPlane = - dot(vClipPosition,plane.xyz)+ plane.w;
distanceGradient = fwidth(distanceToPlane)/ 2.0;
clipOpacity *= smoothstep(- distanceGradient,distanceGradient,distanceToPlane);
if(clipOpacity == 0.0)discard;
}
#pragma unroll_loop_end
#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
float unionClipOpacity = 1.0;
#pragma unroll_loop_start
for(int i = UNION_CLIPPING_PLANES;i < NUM_CLIPPING_PLANES;i ++){
plane = clippingPlanes[ i ];
distanceToPlane = - dot(vClipPosition,plane.xyz)+ plane.w;
distanceGradient = fwidth(distanceToPlane)/ 2.0;
unionClipOpacity *= 1.0 - smoothstep(- distanceGradient,distanceGradient,distanceToPlane);
}
#pragma unroll_loop_end
clipOpacity *= 1.0 - unionClipOpacity;
#endif
diffuseColor.a *= clipOpacity;
if(diffuseColor.a == 0.0)discard;
#else
#pragma unroll_loop_start
for(int i = 0;i < UNION_CLIPPING_PLANES;i ++){
plane = clippingPlanes[ i ];
if(dot(vClipPosition,plane.xyz)> plane.w)discard;
}
#pragma unroll_loop_end
#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
bool clipped = true;
#pragma unroll_loop_start
for(int i = UNION_CLIPPING_PLANES;i < NUM_CLIPPING_PLANES;i ++){
plane = clippingPlanes[ i ];
clipped =(dot(vClipPosition,plane.xyz)> plane.w)&& clipped;
}
#pragma unroll_loop_end
if(clipped)discard;
#endif
#endif
#endif`,V0=`#if NUM_CLIPPING_PLANES > 0
varying vec3 vClipPosition;
uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,H0=`#if NUM_CLIPPING_PLANES > 0
varying vec3 vClipPosition;
#endif`,G0=`#if NUM_CLIPPING_PLANES > 0
vClipPosition = - mvPosition.xyz;
#endif`,W0=`#if defined( USE_COLOR_ALPHA )
diffuseColor *= vColor;
#elif defined( USE_COLOR )
diffuseColor.rgb *= vColor;
#endif`,X0=`#if defined( USE_COLOR_ALPHA )
varying vec4 vColor;
#elif defined( USE_COLOR )
varying vec3 vColor;
#endif`,q0=`#if defined( USE_COLOR_ALPHA )
varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
varying vec3 vColor;
#endif`,Y0=`#if defined( USE_COLOR_ALPHA )
vColor = vec4(1.0);
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
vColor = vec3(1.0);
#endif
#ifdef USE_COLOR
vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
vec3 batchingColor = getBatchingColor(getIndirectIndex(gl_DrawID));
vColor.xyz *= batchingColor.xyz;
#endif`,Z0=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2(const in float x){return x*x;}
vec3 pow2(const in vec3 x){return x*x;}
float pow3(const in float x){return x*x*x;}
float pow4(const in float x){float x2 = x*x;return x2*x2;}
float max3(const in vec3 v){return max(max(v.x,v.y),v.z);}
float average(const in vec3 v){return dot(v,vec3(0.3333333));}
highp float rand(const in vec2 uv){
const highp float a = 12.9898,b = 78.233,c = 43758.5453;
highp float dt = dot(uv.xy,vec2(a,b)),sn = mod(dt,PI);
return fract(sin(sn)* c);
}
#ifdef HIGH_PRECISION
float precisionSafeLength(vec3 v){return length(v);}
#else
float precisionSafeLength(vec3 v){
float maxComponent = max3(abs(v));
return length(v / maxComponent)* maxComponent;
}
#endif
struct IncidentLight{
vec3 color;
vec3 direction;
bool visible;
};
struct ReflectedLight{
vec3 directDiffuse;
vec3 directSpecular;
vec3 indirectDiffuse;
vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
varying vec3 vPosition;
#endif
vec3 transformDirection(in vec3 dir,in mat4 matrix){
return normalize((matrix * vec4(dir,0.0)).xyz);
}
vec3 inverseTransformDirection(in vec3 dir,in mat4 matrix){
return normalize((vec4(dir,0.0)* matrix).xyz);
}
mat3 transposeMat3(const in mat3 m){
mat3 tmp;
tmp[ 0 ] = vec3(m[ 0 ].x,m[ 1 ].x,m[ 2 ].x);
tmp[ 1 ] = vec3(m[ 0 ].y,m[ 1 ].y,m[ 2 ].y);
tmp[ 2 ] = vec3(m[ 0 ].z,m[ 1 ].z,m[ 2 ].z);
return tmp;
}
bool isPerspectiveMatrix(mat4 m){
return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv(in vec3 dir){
float u = atan(dir.z,dir.x)* RECIPROCAL_PI2 + 0.5;
float v = asin(clamp(dir.y,- 1.0,1.0))* RECIPROCAL_PI + 0.5;
return vec2(u,v);
}
vec3 BRDF_Lambert(const in vec3 diffuseColor){
return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick(const in vec3 f0,const in float f90,const in float dotVH){
float fresnel = exp2((- 5.55473 * dotVH - 6.98316)* dotVH);
return f0 *(1.0 - fresnel)+(f90 * fresnel);
}
float F_Schlick(const in float f0,const in float f90,const in float dotVH){
float fresnel = exp2((- 5.55473 * dotVH - 6.98316)* dotVH);
return f0 *(1.0 - fresnel)+(f90 * fresnel);
}// validated`,J0=`#ifdef ENVMAP_TYPE_CUBE_UV
#define cubeUV_minMipLevel 4.0
#define cubeUV_minTileSize 16.0
float getFace(vec3 direction){
vec3 absDirection = abs(direction);
float face = - 1.0;
if(absDirection.x > absDirection.z){
if(absDirection.x > absDirection.y)
face = direction.x > 0.0 ? 0.0 : 3.0;
else
face = direction.y > 0.0 ? 1.0 : 4.0;
}else{
if(absDirection.z > absDirection.y)
face = direction.z > 0.0 ? 2.0 : 5.0;
else
face = direction.y > 0.0 ? 1.0 : 4.0;
}
return face;
}
vec2 getUV(vec3 direction,float face){
vec2 uv;
if(face == 0.0){
uv = vec2(direction.z,direction.y)/ abs(direction.x);
}else if(face == 1.0){
uv = vec2(- direction.x,- direction.z)/ abs(direction.y);
}else if(face == 2.0){
uv = vec2(- direction.x,direction.y)/ abs(direction.z);
}else if(face == 3.0){
uv = vec2(- direction.z,direction.y)/ abs(direction.x);
}else if(face == 4.0){
uv = vec2(- direction.x,direction.z)/ abs(direction.y);
}else{
uv = vec2(direction.x,direction.y)/ abs(direction.z);
}
return 0.5 *(uv + 1.0);
}
vec3 bilinearCubeUV(sampler2D envMap,vec3 direction,float mipInt){
float face = getFace(direction);
float filterInt = max(cubeUV_minMipLevel - mipInt,0.0);
mipInt = max(mipInt,cubeUV_minMipLevel);
float faceSize = exp2(mipInt);
highp vec2 uv = getUV(direction,face)*(faceSize - 2.0)+ 1.0;
if(face > 2.0){
uv.y += faceSize;
face -= 3.0;
}
uv.x += face * faceSize;
uv.x += filterInt * 3.0 * cubeUV_minTileSize;
uv.y += 4.0 *(exp2(CUBEUV_MAX_MIP)- faceSize);
uv.x *= CUBEUV_TEXEL_WIDTH;
uv.y *= CUBEUV_TEXEL_HEIGHT;
#ifdef texture2DGradEXT
return texture2DGradEXT(envMap,uv,vec2(0.0),vec2(0.0)).rgb;
#else
return texture2D(envMap,uv).rgb;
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
float roughnessToMip(float roughness){
float mip = 0.0;
if(roughness >= cubeUV_r1){
mip =(cubeUV_r0 - roughness)*(cubeUV_m1 - cubeUV_m0)/(cubeUV_r0 - cubeUV_r1)+ cubeUV_m0;
}else if(roughness >= cubeUV_r4){
mip =(cubeUV_r1 - roughness)*(cubeUV_m4 - cubeUV_m1)/(cubeUV_r1 - cubeUV_r4)+ cubeUV_m1;
}else if(roughness >= cubeUV_r5){
mip =(cubeUV_r4 - roughness)*(cubeUV_m5 - cubeUV_m4)/(cubeUV_r4 - cubeUV_r5)+ cubeUV_m4;
}else if(roughness >= cubeUV_r6){
mip =(cubeUV_r5 - roughness)*(cubeUV_m6 - cubeUV_m5)/(cubeUV_r5 - cubeUV_r6)+ cubeUV_m5;
}else{
mip = - 2.0 * log2(1.16 * roughness);		}
return mip;
}
vec4 textureCubeUV(sampler2D envMap,vec3 sampleDir,float roughness){
float mip = clamp(roughnessToMip(roughness),cubeUV_m0,CUBEUV_MAX_MIP);
float mipF = fract(mip);
float mipInt = floor(mip);
vec3 color0 = bilinearCubeUV(envMap,sampleDir,mipInt);
if(mipF == 0.0){
return vec4(color0,1.0);
}else{
vec3 color1 = bilinearCubeUV(envMap,sampleDir,mipInt + 1.0);
return vec4(mix(color0,color1,mipF),1.0);
}
}
#endif`,K0=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
mat3 bm = mat3(batchingMatrix);
transformedNormal /= vec3(dot(bm[ 0 ],bm[ 0 ]),dot(bm[ 1 ],bm[ 1 ]),dot(bm[ 2 ],bm[ 2 ]));
transformedNormal = bm * transformedNormal;
#ifdef USE_TANGENT
transformedTangent = bm * transformedTangent;
#endif
#endif
#ifdef USE_INSTANCING
mat3 im = mat3(instanceMatrix);
transformedNormal /= vec3(dot(im[ 0 ],im[ 0 ]),dot(im[ 1 ],im[ 1 ]),dot(im[ 2 ],im[ 2 ]));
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
transformedTangent =(modelViewMatrix * vec4(transformedTangent,0.0)).xyz;
#ifdef FLIP_SIDED
transformedTangent = - transformedTangent;
#endif
#endif`,$0=`#ifdef USE_DISPLACEMENTMAP
uniform sampler2D displacementMap;
uniform float displacementScale;
uniform float displacementBias;
#endif`,j0=`#ifdef USE_DISPLACEMENTMAP
transformed += normalize(objectNormal)*(texture2D(displacementMap,vDisplacementMapUv).x * displacementScale + displacementBias);
#endif`,Q0=`#ifdef USE_EMISSIVEMAP
vec4 emissiveColor = texture2D(emissiveMap,vEmissiveMapUv);
#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
emissiveColor = sRGBTransferEOTF(emissiveColor);
#endif
totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,e1=`#ifdef USE_EMISSIVEMAP
uniform sampler2D emissiveMap;
#endif`,t1="gl_FragColor = linearToOutputTexel( gl_FragColor );",n1=`vec4 LinearTransferOETF(in vec4 value){
return value;
}
vec4 sRGBTransferEOTF(in vec4 value){
return vec4(mix(pow(value.rgb * 0.9478672986 + vec3(0.0521327014),vec3(2.4)),value.rgb * 0.0773993808,vec3(lessThanEqual(value.rgb,vec3(0.04045)))),value.a);
}
vec4 sRGBTransferOETF(in vec4 value){
return vec4(mix(pow(value.rgb,vec3(0.41666))* 1.055 - vec3(0.055),value.rgb * 12.92,vec3(lessThanEqual(value.rgb,vec3(0.0031308)))),value.a);
}`,i1=`#ifdef USE_ENVMAP
#ifdef ENV_WORLDPOS
vec3 cameraToFrag;
if(isOrthographic){
cameraToFrag = normalize(vec3(- viewMatrix[ 0 ][ 2 ],- viewMatrix[ 1 ][ 2 ],- viewMatrix[ 2 ][ 2 ]));
}else{
cameraToFrag = normalize(vWorldPosition - cameraPosition);
}
vec3 worldNormal = inverseTransformDirection(normal,viewMatrix);
#ifdef ENVMAP_MODE_REFLECTION
vec3 reflectVec = reflect(cameraToFrag,worldNormal);
#else
vec3 reflectVec = refract(cameraToFrag,worldNormal,refractionRatio);
#endif
#else
vec3 reflectVec = vReflect;
#endif
#ifdef ENVMAP_TYPE_CUBE
vec4 envColor = textureCube(envMap,envMapRotation * vec3(flipEnvMap * reflectVec.x,reflectVec.yz));
#else
vec4 envColor = vec4(0.0);
#endif
#ifdef ENVMAP_BLENDING_MULTIPLY
outgoingLight = mix(outgoingLight,outgoingLight * envColor.xyz,specularStrength * reflectivity);
#elif defined( ENVMAP_BLENDING_MIX )
outgoingLight = mix(outgoingLight,envColor.xyz,specularStrength * reflectivity);
#elif defined( ENVMAP_BLENDING_ADD )
outgoingLight += envColor.xyz * specularStrength * reflectivity;
#endif
#endif`,s1=`#ifdef USE_ENVMAP
uniform float envMapIntensity;
uniform float flipEnvMap;
uniform mat3 envMapRotation;
#ifdef ENVMAP_TYPE_CUBE
uniform samplerCube envMap;
#else
uniform sampler2D envMap;
#endif

#endif`,r1=`#ifdef USE_ENVMAP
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
#endif`,o1=`#ifdef USE_ENVMAP
#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
#define ENV_WORLDPOS
#endif
#ifdef ENV_WORLDPOS

varying vec3 vWorldPosition;
#else
varying vec3 vReflect;
uniform float refractionRatio;
#endif
#endif`,a1=`#ifdef USE_ENVMAP
#ifdef ENV_WORLDPOS
vWorldPosition = worldPosition.xyz;
#else
vec3 cameraToVertex;
if(isOrthographic){
cameraToVertex = normalize(vec3(- viewMatrix[ 0 ][ 2 ],- viewMatrix[ 1 ][ 2 ],- viewMatrix[ 2 ][ 2 ]));
}else{
cameraToVertex = normalize(worldPosition.xyz - cameraPosition);
}
vec3 worldNormal = inverseTransformDirection(transformedNormal,viewMatrix);
#ifdef ENVMAP_MODE_REFLECTION
vReflect = reflect(cameraToVertex,worldNormal);
#else
vReflect = refract(cameraToVertex,worldNormal,refractionRatio);
#endif
#endif
#endif`,l1=`#ifdef USE_FOG
vFogDepth = - mvPosition.z;
#endif`,c1=`#ifdef USE_FOG
varying float vFogDepth;
#endif`,h1=`#ifdef USE_FOG
#ifdef FOG_EXP2
float fogFactor = 1.0 - exp(- fogDensity * fogDensity * vFogDepth * vFogDepth);
#else
float fogFactor = smoothstep(fogNear,fogFar,vFogDepth);
#endif
gl_FragColor.rgb = mix(gl_FragColor.rgb,fogColor,fogFactor);
#endif`,u1=`#ifdef USE_FOG
uniform vec3 fogColor;
varying float vFogDepth;
#ifdef FOG_EXP2
uniform float fogDensity;
#else
uniform float fogNear;
uniform float fogFar;
#endif
#endif`,f1=`#ifdef USE_GRADIENTMAP
uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance(vec3 normal,vec3 lightDirection){
float dotNL = dot(normal,lightDirection);
vec2 coord = vec2(dotNL * 0.5 + 0.5,0.0);
#ifdef USE_GRADIENTMAP
return vec3(texture2D(gradientMap,coord).r);
#else
vec2 fw = fwidth(coord)* 0.5;
return mix(vec3(0.7),vec3(1.0),smoothstep(0.7 - fw.x,0.7 + fw.x,coord.x));
#endif
}`,d1=`#ifdef USE_LIGHTMAP
uniform sampler2D lightMap;
uniform float lightMapIntensity;
#endif`,p1=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,m1=`varying vec3 vViewPosition;
struct LambertMaterial{
vec3 diffuseColor;
float specularStrength;
};
void RE_Direct_Lambert(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in LambertMaterial material,inout ReflectedLight reflectedLight){
float dotNL = saturate(dot(geometryNormal,directLight.direction));
vec3 irradiance = dotNL * directLight.color;
reflectedLight.directDiffuse += irradiance * BRDF_Lambert(material.diffuseColor);
}
void RE_IndirectDiffuse_Lambert(const in vec3 irradiance,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in LambertMaterial material,inout ReflectedLight reflectedLight){
reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert(material.diffuseColor);
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,g1=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt(in vec3 normal,in vec3 shCoefficients[ 9 ]){
float x = normal.x,y = normal.y,z = normal.z;
vec3 result = shCoefficients[ 0 ] * 0.886227;
result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
result += shCoefficients[ 6 ] *(0.743125 * z * z - 0.247708);
result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
result += shCoefficients[ 8 ] * 0.429043 *(x * x - y * y);
return result;
}
vec3 getLightProbeIrradiance(const in vec3 lightProbe[ 9 ],const in vec3 normal){
vec3 worldNormal = inverseTransformDirection(normal,viewMatrix);
vec3 irradiance = shGetIrradianceAt(worldNormal,lightProbe);
return irradiance;
}
vec3 getAmbientLightIrradiance(const in vec3 ambientLightColor){
vec3 irradiance = ambientLightColor;
return irradiance;
}
float getDistanceAttenuation(const in float lightDistance,const in float cutoffDistance,const in float decayExponent){
float distanceFalloff = 1.0 / max(pow(lightDistance,decayExponent),0.01);
if(cutoffDistance > 0.0){
distanceFalloff *= pow2(saturate(1.0 - pow4(lightDistance / cutoffDistance)));
}
return distanceFalloff;
}
float getSpotAttenuation(const in float coneCosine,const in float penumbraCosine,const in float angleCosine){
return smoothstep(coneCosine,penumbraCosine,angleCosine);
}
#if NUM_DIR_LIGHTS > 0
struct DirectionalLight{
vec3 direction;
vec3 color;
};
uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
void getDirectionalLightInfo(const in DirectionalLight directionalLight,out IncidentLight light){
light.color = directionalLight.color;
light.direction = directionalLight.direction;
light.visible = true;
}
#endif
#if NUM_POINT_LIGHTS > 0
struct PointLight{
vec3 position;
vec3 color;
float distance;
float decay;
};
uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
void getPointLightInfo(const in PointLight pointLight,const in vec3 geometryPosition,out IncidentLight light){
vec3 lVector = pointLight.position - geometryPosition;
light.direction = normalize(lVector);
float lightDistance = length(lVector);
light.color = pointLight.color;
light.color *= getDistanceAttenuation(lightDistance,pointLight.distance,pointLight.decay);
light.visible =(light.color != vec3(0.0));
}
#endif
#if NUM_SPOT_LIGHTS > 0
struct SpotLight{
vec3 position;
vec3 direction;
vec3 color;
float distance;
float decay;
float coneCos;
float penumbraCos;
};
uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
void getSpotLightInfo(const in SpotLight spotLight,const in vec3 geometryPosition,out IncidentLight light){
vec3 lVector = spotLight.position - geometryPosition;
light.direction = normalize(lVector);
float angleCos = dot(light.direction,spotLight.direction);
float spotAttenuation = getSpotAttenuation(spotLight.coneCos,spotLight.penumbraCos,angleCos);
if(spotAttenuation > 0.0){
float lightDistance = length(lVector);
light.color = spotLight.color * spotAttenuation;
light.color *= getDistanceAttenuation(lightDistance,spotLight.distance,spotLight.decay);
light.visible =(light.color != vec3(0.0));
}else{
light.color = vec3(0.0);
light.visible = false;
}
}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
struct RectAreaLight{
vec3 color;
vec3 position;
vec3 halfWidth;
vec3 halfHeight;
};
uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
struct HemisphereLight{
vec3 direction;
vec3 skyColor;
vec3 groundColor;
};
uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
vec3 getHemisphereLightIrradiance(const in HemisphereLight hemiLight,const in vec3 normal){
float dotNL = dot(normal,hemiLight.direction);
float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
vec3 irradiance = mix(hemiLight.groundColor,hemiLight.skyColor,hemiDiffuseWeight);
return irradiance;
}
#endif`,x1=`#ifdef USE_ENVMAP
vec3 getIBLIrradiance(const in vec3 normal){
#ifdef ENVMAP_TYPE_CUBE_UV
vec3 worldNormal = inverseTransformDirection(normal,viewMatrix);
vec4 envMapColor = textureCubeUV(envMap,envMapRotation * worldNormal,1.0);
return PI * envMapColor.rgb * envMapIntensity;
#else
return vec3(0.0);
#endif
}
vec3 getIBLRadiance(const in vec3 viewDir,const in vec3 normal,const in float roughness){
#ifdef ENVMAP_TYPE_CUBE_UV
vec3 reflectVec = reflect(- viewDir,normal);
reflectVec = normalize(mix(reflectVec,normal,roughness * roughness));
reflectVec = inverseTransformDirection(reflectVec,viewMatrix);
vec4 envMapColor = textureCubeUV(envMap,envMapRotation * reflectVec,roughness);
return envMapColor.rgb * envMapIntensity;
#else
return vec3(0.0);
#endif
}
#ifdef USE_ANISOTROPY
vec3 getIBLAnisotropyRadiance(const in vec3 viewDir,const in vec3 normal,const in float roughness,const in vec3 bitangent,const in float anisotropy){
#ifdef ENVMAP_TYPE_CUBE_UV
vec3 bentNormal = cross(bitangent,viewDir);
bentNormal = normalize(cross(bentNormal,bitangent));
bentNormal = normalize(mix(bentNormal,normal,pow2(pow2(1.0 - anisotropy *(1.0 - roughness)))));
return getIBLRadiance(viewDir,bentNormal,roughness);
#else
return vec3(0.0);
#endif
}
#endif
#endif`,_1=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,v1=`varying vec3 vViewPosition;
struct ToonMaterial{
vec3 diffuseColor;
};
void RE_Direct_Toon(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in ToonMaterial material,inout ReflectedLight reflectedLight){
vec3 irradiance = getGradientIrradiance(geometryNormal,directLight.direction)* directLight.color;
reflectedLight.directDiffuse += irradiance * BRDF_Lambert(material.diffuseColor);
}
void RE_IndirectDiffuse_Toon(const in vec3 irradiance,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in ToonMaterial material,inout ReflectedLight reflectedLight){
reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert(material.diffuseColor);
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,y1=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,M1=`varying vec3 vViewPosition;
struct BlinnPhongMaterial{
vec3 diffuseColor;
vec3 specularColor;
float specularShininess;
float specularStrength;
};
void RE_Direct_BlinnPhong(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in BlinnPhongMaterial material,inout ReflectedLight reflectedLight){
float dotNL = saturate(dot(geometryNormal,directLight.direction));
vec3 irradiance = dotNL * directLight.color;
reflectedLight.directDiffuse += irradiance * BRDF_Lambert(material.diffuseColor);
reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong(directLight.direction,geometryViewDir,geometryNormal,material.specularColor,material.specularShininess)* material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong(const in vec3 irradiance,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in BlinnPhongMaterial material,inout ReflectedLight reflectedLight){
reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert(material.diffuseColor);
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,b1=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb *(1.0 - metalnessFactor);
vec3 dxy = max(abs(dFdx(nonPerturbedNormal)),abs(dFdy(nonPerturbedNormal)));
float geometryRoughness = max(max(dxy.x,dxy.y),dxy.z);
material.roughness = max(roughnessFactor,0.0525);material.roughness += geometryRoughness;
material.roughness = min(material.roughness,1.0);
#ifdef IOR
material.ior = ior;
#ifdef USE_SPECULAR
float specularIntensityFactor = specularIntensity;
vec3 specularColorFactor = specularColor;
#ifdef USE_SPECULAR_COLORMAP
specularColorFactor *= texture2D(specularColorMap,vSpecularColorMapUv).rgb;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
specularIntensityFactor *= texture2D(specularIntensityMap,vSpecularIntensityMapUv).a;
#endif
material.specularF90 = mix(specularIntensityFactor,1.0,metalnessFactor);
#else
float specularIntensityFactor = 1.0;
vec3 specularColorFactor = vec3(1.0);
material.specularF90 = 1.0;
#endif
material.specularColor = mix(min(pow2((material.ior - 1.0)/(material.ior + 1.0))* specularColorFactor,vec3(1.0))* specularIntensityFactor,diffuseColor.rgb,metalnessFactor);
#else
material.specularColor = mix(vec3(0.04),diffuseColor.rgb,metalnessFactor);
material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
material.clearcoat = clearcoat;
material.clearcoatRoughness = clearcoatRoughness;
material.clearcoatF0 = vec3(0.04);
material.clearcoatF90 = 1.0;
#ifdef USE_CLEARCOATMAP
material.clearcoat *= texture2D(clearcoatMap,vClearcoatMapUv).x;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
material.clearcoatRoughness *= texture2D(clearcoatRoughnessMap,vClearcoatRoughnessMapUv).y;
#endif
material.clearcoat = saturate(material.clearcoat);	material.clearcoatRoughness = max(material.clearcoatRoughness,0.0525);
material.clearcoatRoughness += geometryRoughness;
material.clearcoatRoughness = min(material.clearcoatRoughness,1.0);
#endif
#ifdef USE_DISPERSION
material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
material.iridescence = iridescence;
material.iridescenceIOR = iridescenceIOR;
#ifdef USE_IRIDESCENCEMAP
material.iridescence *= texture2D(iridescenceMap,vIridescenceMapUv).r;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
material.iridescenceThickness =(iridescenceThicknessMaximum - iridescenceThicknessMinimum)* texture2D(iridescenceThicknessMap,vIridescenceThicknessMapUv).g + iridescenceThicknessMinimum;
#else
material.iridescenceThickness = iridescenceThicknessMaximum;
#endif
#endif
#ifdef USE_SHEEN
material.sheenColor = sheenColor;
#ifdef USE_SHEEN_COLORMAP
material.sheenColor *= texture2D(sheenColorMap,vSheenColorMapUv).rgb;
#endif
material.sheenRoughness = clamp(sheenRoughness,0.07,1.0);
#ifdef USE_SHEEN_ROUGHNESSMAP
material.sheenRoughness *= texture2D(sheenRoughnessMap,vSheenRoughnessMapUv).a;
#endif
#endif
#ifdef USE_ANISOTROPY
#ifdef USE_ANISOTROPYMAP
mat2 anisotropyMat = mat2(anisotropyVector.x,anisotropyVector.y,- anisotropyVector.y,anisotropyVector.x);
vec3 anisotropyPolar = texture2D(anisotropyMap,vAnisotropyMapUv).rgb;
vec2 anisotropyV = anisotropyMat * normalize(2.0 * anisotropyPolar.rg - vec2(1.0))* anisotropyPolar.b;
#else
vec2 anisotropyV = anisotropyVector;
#endif
material.anisotropy = length(anisotropyV);
if(material.anisotropy == 0.0){
anisotropyV = vec2(1.0,0.0);
}else{
anisotropyV /= material.anisotropy;
material.anisotropy = saturate(material.anisotropy);
}
material.alphaT = mix(pow2(material.roughness),1.0,pow2(material.anisotropy));
material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,S1=`struct PhysicalMaterial{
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
vec3 clearcoatSpecularDirect = vec3(0.0);
vec3 clearcoatSpecularIndirect = vec3(0.0);
vec3 sheenSpecularDirect = vec3(0.0);
vec3 sheenSpecularIndirect = vec3(0.0);
vec3 Schlick_to_F0(const in vec3 f,const in float f90,const in float dotVH){
float x = clamp(1.0 - dotVH,0.0,1.0);
float x2 = x * x;
float x5 = clamp(x * x2 * x2,0.0,0.9999);
return(f - vec3(f90)* x5)/(1.0 - x5);
}
float V_GGX_SmithCorrelated(const in float alpha,const in float dotNL,const in float dotNV){
float a2 = pow2(alpha);
float gv = dotNL * sqrt(a2 +(1.0 - a2)* pow2(dotNV));
float gl = dotNV * sqrt(a2 +(1.0 - a2)* pow2(dotNL));
return 0.5 / max(gv + gl,EPSILON);
}
float D_GGX(const in float alpha,const in float dotNH){
float a2 = pow2(alpha);
float denom = pow2(dotNH)*(a2 - 1.0)+ 1.0;
return RECIPROCAL_PI * a2 / pow2(denom);
}
#ifdef USE_ANISOTROPY
float V_GGX_SmithCorrelated_Anisotropic(const in float alphaT,const in float alphaB,const in float dotTV,const in float dotBV,const in float dotTL,const in float dotBL,const in float dotNV,const in float dotNL){
float gv = dotNL * length(vec3(alphaT * dotTV,alphaB * dotBV,dotNV));
float gl = dotNV * length(vec3(alphaT * dotTL,alphaB * dotBL,dotNL));
float v = 0.5 /(gv + gl);
return saturate(v);
}
float D_GGX_Anisotropic(const in float alphaT,const in float alphaB,const in float dotNH,const in float dotTH,const in float dotBH){
float a2 = alphaT * alphaB;
highp vec3 v = vec3(alphaB * dotTH,alphaT * dotBH,a2 * dotNH);
highp float v2 = dot(v,v);
float w2 = a2 / v2;
return RECIPROCAL_PI * a2 * pow2(w2);
}
#endif
#ifdef USE_CLEARCOAT
vec3 BRDF_GGX_Clearcoat(const in vec3 lightDir,const in vec3 viewDir,const in vec3 normal,const in PhysicalMaterial material){
vec3 f0 = material.clearcoatF0;
float f90 = material.clearcoatF90;
float roughness = material.clearcoatRoughness;
float alpha = pow2(roughness);
vec3 halfDir = normalize(lightDir + viewDir);
float dotNL = saturate(dot(normal,lightDir));
float dotNV = saturate(dot(normal,viewDir));
float dotNH = saturate(dot(normal,halfDir));
float dotVH = saturate(dot(viewDir,halfDir));
vec3 F = F_Schlick(f0,f90,dotVH);
float V = V_GGX_SmithCorrelated(alpha,dotNL,dotNV);
float D = D_GGX(alpha,dotNH);
return F *(V * D);
}
#endif
vec3 BRDF_GGX(const in vec3 lightDir,const in vec3 viewDir,const in vec3 normal,const in PhysicalMaterial material){
vec3 f0 = material.specularColor;
float f90 = material.specularF90;
float roughness = material.roughness;
float alpha = pow2(roughness);
vec3 halfDir = normalize(lightDir + viewDir);
float dotNL = saturate(dot(normal,lightDir));
float dotNV = saturate(dot(normal,viewDir));
float dotNH = saturate(dot(normal,halfDir));
float dotVH = saturate(dot(viewDir,halfDir));
vec3 F = F_Schlick(f0,f90,dotVH);
#ifdef USE_IRIDESCENCE
F = mix(F,material.iridescenceFresnel,material.iridescence);
#endif
#ifdef USE_ANISOTROPY
float dotTL = dot(material.anisotropyT,lightDir);
float dotTV = dot(material.anisotropyT,viewDir);
float dotTH = dot(material.anisotropyT,halfDir);
float dotBL = dot(material.anisotropyB,lightDir);
float dotBV = dot(material.anisotropyB,viewDir);
float dotBH = dot(material.anisotropyB,halfDir);
float V = V_GGX_SmithCorrelated_Anisotropic(material.alphaT,alpha,dotTV,dotBV,dotTL,dotBL,dotNV,dotNL);
float D = D_GGX_Anisotropic(material.alphaT,alpha,dotNH,dotTH,dotBH);
#else
float V = V_GGX_SmithCorrelated(alpha,dotNL,dotNV);
float D = D_GGX(alpha,dotNH);
#endif
return F *(V * D);
}
vec2 LTC_Uv(const in vec3 N,const in vec3 V,const in float roughness){
const float LUT_SIZE = 64.0;
const float LUT_SCALE =(LUT_SIZE - 1.0)/ LUT_SIZE;
const float LUT_BIAS = 0.5 / LUT_SIZE;
float dotNV = saturate(dot(N,V));
vec2 uv = vec2(roughness,sqrt(1.0 - dotNV));
uv = uv * LUT_SCALE + LUT_BIAS;
return uv;
}
float LTC_ClippedSphereFormFactor(const in vec3 f){
float l = length(f);
return max((l * l + f.z)/(l + 1.0),0.0);
}
vec3 LTC_EdgeVectorFormFactor(const in vec3 v1,const in vec3 v2){
float x = dot(v1,v2);
float y = abs(x);
float a = 0.8543985 +(0.4965155 + 0.0145206 * y)* y;
float b = 3.4175940 +(4.1616724 + y)* y;
float v = a / b;
float theta_sintheta =(x > 0.0)? v : 0.5 * inversesqrt(max(1.0 - x * x,1e-7))- v;
return cross(v1,v2)* theta_sintheta;
}
vec3 LTC_Evaluate(const in vec3 N,const in vec3 V,const in vec3 P,const in mat3 mInv,const in vec3 rectCoords[ 4 ]){
vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
vec3 lightNormal = cross(v1,v2);
if(dot(lightNormal,P - rectCoords[ 0 ])< 0.0)return vec3(0.0);
vec3 T1,T2;
T1 = normalize(V - N * dot(V,N));
T2 = - cross(N,T1);
mat3 mat = mInv * transposeMat3(mat3(T1,T2,N));
vec3 coords[ 4 ];
coords[ 0 ] = mat *(rectCoords[ 0 ] - P);
coords[ 1 ] = mat *(rectCoords[ 1 ] - P);
coords[ 2 ] = mat *(rectCoords[ 2 ] - P);
coords[ 3 ] = mat *(rectCoords[ 3 ] - P);
coords[ 0 ] = normalize(coords[ 0 ]);
coords[ 1 ] = normalize(coords[ 1 ]);
coords[ 2 ] = normalize(coords[ 2 ]);
coords[ 3 ] = normalize(coords[ 3 ]);
vec3 vectorFormFactor = vec3(0.0);
vectorFormFactor += LTC_EdgeVectorFormFactor(coords[ 0 ],coords[ 1 ]);
vectorFormFactor += LTC_EdgeVectorFormFactor(coords[ 1 ],coords[ 2 ]);
vectorFormFactor += LTC_EdgeVectorFormFactor(coords[ 2 ],coords[ 3 ]);
vectorFormFactor += LTC_EdgeVectorFormFactor(coords[ 3 ],coords[ 0 ]);
float result = LTC_ClippedSphereFormFactor(vectorFormFactor);
return vec3(result);
}
#if defined( USE_SHEEN )
float D_Charlie(float roughness,float dotNH){
float alpha = pow2(roughness);
float invAlpha = 1.0 / alpha;
float cos2h = dotNH * dotNH;
float sin2h = max(1.0 - cos2h,0.0078125);
return(2.0 + invAlpha)* pow(sin2h,invAlpha * 0.5)/(2.0 * PI);
}
float V_Neubelt(float dotNV,float dotNL){
return saturate(1.0 /(4.0 *(dotNL + dotNV - dotNL * dotNV)));
}
vec3 BRDF_Sheen(const in vec3 lightDir,const in vec3 viewDir,const in vec3 normal,vec3 sheenColor,const in float sheenRoughness){
vec3 halfDir = normalize(lightDir + viewDir);
float dotNL = saturate(dot(normal,lightDir));
float dotNV = saturate(dot(normal,viewDir));
float dotNH = saturate(dot(normal,halfDir));
float D = D_Charlie(sheenRoughness,dotNH);
float V = V_Neubelt(dotNV,dotNL);
return sheenColor *(D * V);
}
#endif
float IBLSheenBRDF(const in vec3 normal,const in vec3 viewDir,const in float roughness){
float dotNV = saturate(dot(normal,viewDir));
float r2 = roughness * roughness;
float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
float DG = exp(a * dotNV + b)+(roughness < 0.25 ? 0.0 : 0.1 *(roughness - 0.25));
return saturate(DG * RECIPROCAL_PI);
}
vec2 DFGApprox(const in vec3 normal,const in vec3 viewDir,const in float roughness){
float dotNV = saturate(dot(normal,viewDir));
const vec4 c0 = vec4(- 1,- 0.0275,- 0.572,0.022);
const vec4 c1 = vec4(1,0.0425,1.04,- 0.04);
vec4 r = roughness * c0 + c1;
float a004 = min(r.x * r.x,exp2(- 9.28 * dotNV))* r.x + r.y;
vec2 fab = vec2(- 1.04,1.04)* a004 + r.zw;
return fab;
}
vec3 EnvironmentBRDF(const in vec3 normal,const in vec3 viewDir,const in vec3 specularColor,const in float specularF90,const in float roughness){
vec2 fab = DFGApprox(normal,viewDir,roughness);
return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence(const in vec3 normal,const in vec3 viewDir,const in vec3 specularColor,const in float specularF90,const in float iridescence,const in vec3 iridescenceF0,const in float roughness,inout vec3 singleScatter,inout vec3 multiScatter){
#else
void computeMultiscattering(const in vec3 normal,const in vec3 viewDir,const in vec3 specularColor,const in float specularF90,const in float roughness,inout vec3 singleScatter,inout vec3 multiScatter){
#endif
vec2 fab = DFGApprox(normal,viewDir,roughness);
#ifdef USE_IRIDESCENCE
vec3 Fr = mix(specularColor,iridescenceF0,iridescence);
#else
vec3 Fr = specularColor;
#endif
vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
float Ess = fab.x + fab.y;
float Ems = 1.0 - Ess;
vec3 Favg = Fr +(1.0 - Fr)* 0.047619;	vec3 Fms = FssEss * Favg /(1.0 - Ems * Favg);
singleScatter += FssEss;
multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
void RE_Direct_RectArea_Physical(const in RectAreaLight rectAreaLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){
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
vec2 uv = LTC_Uv(normal,viewDir,roughness);
vec4 t1 = texture2D(ltc_1,uv);
vec4 t2 = texture2D(ltc_2,uv);
mat3 mInv = mat3(
vec3(t1.x,0,t1.y),
vec3(0,1,0),
vec3(t1.z,0,t1.w)
);
vec3 fresnel =(material.specularColor * t2.x +(vec3(1.0)- material.specularColor)* t2.y);
reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate(normal,viewDir,position,mInv,rectCoords);
reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate(normal,viewDir,position,mat3(1.0),rectCoords);
}
#endif
void RE_Direct_Physical(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){
float dotNL = saturate(dot(geometryNormal,directLight.direction));
vec3 irradiance = dotNL * directLight.color;
#ifdef USE_CLEARCOAT
float dotNLcc = saturate(dot(geometryClearcoatNormal,directLight.direction));
vec3 ccIrradiance = dotNLcc * directLight.color;
clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat(directLight.direction,geometryViewDir,geometryClearcoatNormal,material);
#endif
#ifdef USE_SHEEN
sheenSpecularDirect += irradiance * BRDF_Sheen(directLight.direction,geometryViewDir,geometryNormal,material.sheenColor,material.sheenRoughness);
#endif
reflectedLight.directSpecular += irradiance * BRDF_GGX(directLight.direction,geometryViewDir,geometryNormal,material);
reflectedLight.directDiffuse += irradiance * BRDF_Lambert(material.diffuseColor);
}
void RE_IndirectDiffuse_Physical(const in vec3 irradiance,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){
reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert(material.diffuseColor);
}
void RE_IndirectSpecular_Physical(const in vec3 radiance,const in vec3 irradiance,const in vec3 clearcoatRadiance,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){
#ifdef USE_CLEARCOAT
clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF(geometryClearcoatNormal,geometryViewDir,material.clearcoatF0,material.clearcoatF90,material.clearcoatRoughness);
#endif
#ifdef USE_SHEEN
sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF(geometryNormal,geometryViewDir,material.sheenRoughness);
#endif
vec3 singleScattering = vec3(0.0);
vec3 multiScattering = vec3(0.0);
vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
#ifdef USE_IRIDESCENCE
computeMultiscatteringIridescence(geometryNormal,geometryViewDir,material.specularColor,material.specularF90,material.iridescence,material.iridescenceFresnel,material.roughness,singleScattering,multiScattering);
#else
computeMultiscattering(geometryNormal,geometryViewDir,material.specularColor,material.specularF90,material.roughness,singleScattering,multiScattering);
#endif
vec3 totalScattering = singleScattering + multiScattering;
vec3 diffuse = material.diffuseColor *(1.0 - max(max(totalScattering.r,totalScattering.g),totalScattering.b));
reflectedLight.indirectSpecular += radiance * singleScattering;
reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion(const in float dotNV,const in float ambientOcclusion,const in float roughness){
return saturate(pow(dotNV + ambientOcclusion,exp2(- 16.0 * roughness - 1.0))- 1.0 + ambientOcclusion);
}`,w1=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir =(isOrthographic)? vec3(0,0,1): normalize(vViewPosition);
vec3 geometryClearcoatNormal = vec3(0.0);
#ifdef USE_CLEARCOAT
geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
float dotNVi = saturate(dot(normal,geometryViewDir));
if(material.iridescenceThickness == 0.0){
material.iridescence = 0.0;
}else{
material.iridescence = saturate(material.iridescence);
}
if(material.iridescence > 0.0){
material.iridescenceFresnel = evalIridescence(1.0,material.iridescenceIOR,dotNVi,material.iridescenceThickness,material.specularColor);
material.iridescenceF0 = Schlick_to_F0(material.iridescenceFresnel,1.0,dotNVi);
}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
PointLight pointLight;
#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
PointLightShadow pointLightShadow;
#endif
#pragma unroll_loop_start
for(int i = 0;i < NUM_POINT_LIGHTS;i ++){
pointLight = pointLights[ i ];
getPointLightInfo(pointLight,geometryPosition,directLight);
#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
pointLightShadow = pointLightShadows[ i ];
directLight.color *=(directLight.visible && receiveShadow)? getPointShadow(pointShadowMap[ i ],pointLightShadow.shadowMapSize,pointLightShadow.shadowIntensity,pointLightShadow.shadowBias,pointLightShadow.shadowRadius,vPointShadowCoord[ i ],pointLightShadow.shadowCameraNear,pointLightShadow.shadowCameraFar): 1.0;
#endif
RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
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
for(int i = 0;i < NUM_SPOT_LIGHTS;i ++){
spotLight = spotLights[ i ];
getSpotLightInfo(spotLight,geometryPosition,directLight);
#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
#else
#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
#endif
#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
inSpotLightMap = all(lessThan(abs(spotLightCoord * 2. - 1.),vec3(1.0)));
spotColor = texture2D(spotLightMap[ SPOT_LIGHT_MAP_INDEX ],spotLightCoord.xy);
directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
#endif
#undef SPOT_LIGHT_MAP_INDEX
#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
spotLightShadow = spotLightShadows[ i ];
directLight.color *=(directLight.visible && receiveShadow)? getShadow(spotShadowMap[ i ],spotLightShadow.shadowMapSize,spotLightShadow.shadowIntensity,spotLightShadow.shadowBias,spotLightShadow.shadowRadius,vSpotLightCoord[ i ]): 1.0;
#endif
RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
}
#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
DirectionalLight directionalLight;
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
DirectionalLightShadow directionalLightShadow;
#endif
#pragma unroll_loop_start
for(int i = 0;i < NUM_DIR_LIGHTS;i ++){
directionalLight = directionalLights[ i ];
getDirectionalLightInfo(directionalLight,directLight);
#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
directionalLightShadow = directionalLightShadows[ i ];
directLight.color *=(directLight.visible && receiveShadow)? getShadow(directionalShadowMap[ i ],directionalLightShadow.shadowMapSize,directionalLightShadow.shadowIntensity,directionalLightShadow.shadowBias,directionalLightShadow.shadowRadius,vDirectionalShadowCoord[ i ]): 1.0;
#endif
RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
}
#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
RectAreaLight rectAreaLight;
#pragma unroll_loop_start
for(int i = 0;i < NUM_RECT_AREA_LIGHTS;i ++){
rectAreaLight = rectAreaLights[ i ];
RE_Direct_RectArea(rectAreaLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
}
#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
vec3 iblIrradiance = vec3(0.0);
vec3 irradiance = getAmbientLightIrradiance(ambientLightColor);
#if defined( USE_LIGHT_PROBES )
irradiance += getLightProbeIrradiance(lightProbe,geometryNormal);
#endif
#if ( NUM_HEMI_LIGHTS > 0 )
#pragma unroll_loop_start
for(int i = 0;i < NUM_HEMI_LIGHTS;i ++){
irradiance += getHemisphereLightIrradiance(hemisphereLights[ i ],geometryNormal);
}
#pragma unroll_loop_end
#endif
#endif
#if defined( RE_IndirectSpecular )
vec3 radiance = vec3(0.0);
vec3 clearcoatRadiance = vec3(0.0);
#endif`,T1=`#if defined( RE_IndirectDiffuse )
#ifdef USE_LIGHTMAP
vec4 lightMapTexel = texture2D(lightMap,vLightMapUv);
vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
irradiance += lightMapIrradiance;
#endif
#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
iblIrradiance += getIBLIrradiance(geometryNormal);
#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
#ifdef USE_ANISOTROPY
radiance += getIBLAnisotropyRadiance(geometryViewDir,geometryNormal,material.roughness,material.anisotropyB,material.anisotropy);
#else
radiance += getIBLRadiance(geometryViewDir,geometryNormal,material.roughness);
#endif
#ifdef USE_CLEARCOAT
clearcoatRadiance += getIBLRadiance(geometryViewDir,geometryClearcoatNormal,material.clearcoatRoughness);
#endif
#endif`,E1=`#if defined( RE_IndirectDiffuse )
RE_IndirectDiffuse(irradiance,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
#endif
#if defined( RE_IndirectSpecular )
RE_IndirectSpecular(radiance,iblIrradiance,clearcoatRadiance,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
#endif`,A1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2(vFragDepth)* logDepthBufFC * 0.5;
#endif`,C1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
uniform float logDepthBufFC;
varying float vFragDepth;
varying float vIsPerspective;
#endif`,R1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
varying float vFragDepth;
varying float vIsPerspective;
#endif`,I1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
vFragDepth = 1.0 + gl_Position.w;
vIsPerspective = float(isPerspectiveMatrix(projectionMatrix));
#endif`,P1=`#ifdef USE_MAP
vec4 sampledDiffuseColor = texture2D(map,vMapUv);
#ifdef DECODE_VIDEO_TEXTURE
sampledDiffuseColor = sRGBTransferEOTF(sampledDiffuseColor);
#endif
diffuseColor *= sampledDiffuseColor;
#endif`,L1=`#ifdef USE_MAP
uniform sampler2D map;
#endif`,D1=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
#if defined( USE_POINTS_UV )
vec2 uv = vUv;
#else
vec2 uv =(uvTransform * vec3(gl_PointCoord.x,1.0 - gl_PointCoord.y,1)).xy;
#endif
#endif
#ifdef USE_MAP
diffuseColor *= texture2D(map,uv);
#endif
#ifdef USE_ALPHAMAP
diffuseColor.a *= texture2D(alphaMap,uv).g;
#endif`,U1=`#if defined( USE_POINTS_UV )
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
#endif`,F1=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
vec4 texelMetalness = texture2D(metalnessMap,vMetalnessMapUv);
metalnessFactor *= texelMetalness.b;
#endif`,N1=`#ifdef USE_METALNESSMAP
uniform sampler2D metalnessMap;
#endif`,B1=`#ifdef USE_INSTANCING_MORPH
float morphTargetInfluences[ MORPHTARGETS_COUNT ];
float morphTargetBaseInfluence = texelFetch(morphTexture,ivec2(0,gl_InstanceID),0).r;
for(int i = 0;i < MORPHTARGETS_COUNT;i ++){
morphTargetInfluences[i] =  texelFetch(morphTexture,ivec2(i + 1,gl_InstanceID),0).r;
}
#endif`,O1=`#if defined( USE_MORPHCOLORS )
vColor *= morphTargetBaseInfluence;
for(int i = 0;i < MORPHTARGETS_COUNT;i ++){
#if defined( USE_COLOR_ALPHA )
if(morphTargetInfluences[ i ] != 0.0)vColor += getMorph(gl_VertexID,i,2)* morphTargetInfluences[ i ];
#elif defined( USE_COLOR )
if(morphTargetInfluences[ i ] != 0.0)vColor += getMorph(gl_VertexID,i,2).rgb * morphTargetInfluences[ i ];
#endif
}
#endif`,k1=`#ifdef USE_MORPHNORMALS
objectNormal *= morphTargetBaseInfluence;
for(int i = 0;i < MORPHTARGETS_COUNT;i ++){
if(morphTargetInfluences[ i ] != 0.0)objectNormal += getMorph(gl_VertexID,i,1).xyz * morphTargetInfluences[ i ];
}
#endif`,z1=`#ifdef USE_MORPHTARGETS
#ifndef USE_INSTANCING_MORPH
uniform float morphTargetBaseInfluence;
uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
#endif
uniform sampler2DArray morphTargetsTexture;
uniform ivec2 morphTargetsTextureSize;
vec4 getMorph(const in int vertexIndex,const in int morphTargetIndex,const in int offset){
int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
int y = texelIndex / morphTargetsTextureSize.x;
int x = texelIndex - y * morphTargetsTextureSize.x;
ivec3 morphUV = ivec3(x,y,morphTargetIndex);
return texelFetch(morphTargetsTexture,morphUV,0);
}
#endif`,V1=`#ifdef USE_MORPHTARGETS
transformed *= morphTargetBaseInfluence;
for(int i = 0;i < MORPHTARGETS_COUNT;i ++){
if(morphTargetInfluences[ i ] != 0.0)transformed += getMorph(gl_VertexID,i,0).xyz * morphTargetInfluences[ i ];
}
#endif`,H1=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
vec3 fdx = dFdx(vViewPosition);
vec3 fdy = dFdy(vViewPosition);
vec3 normal = normalize(cross(fdx,fdy));
#else
vec3 normal = normalize(vNormal);
#ifdef DOUBLE_SIDED
normal *= faceDirection;
#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
#ifdef USE_TANGENT
mat3 tbn = mat3(normalize(vTangent),normalize(vBitangent),normal);
#else
mat3 tbn = getTangentFrame(- vViewPosition,normal,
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
mat3 tbn2 = mat3(normalize(vTangent),normalize(vBitangent),normal);
#else
mat3 tbn2 = getTangentFrame(- vViewPosition,normal,vClearcoatNormalMapUv);
#endif
#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
tbn2[0] *= faceDirection;
tbn2[1] *= faceDirection;
#endif
#endif
vec3 nonPerturbedNormal = normal;`,G1=`#ifdef USE_NORMALMAP_OBJECTSPACE
normal = texture2D(normalMap,vNormalMapUv).xyz * 2.0 - 1.0;
#ifdef FLIP_SIDED
normal = - normal;
#endif
#ifdef DOUBLE_SIDED
normal = normal * faceDirection;
#endif
normal = normalize(normalMatrix * normal);
#elif defined( USE_NORMALMAP_TANGENTSPACE )
vec3 mapN = texture2D(normalMap,vNormalMapUv).xyz * 2.0 - 1.0;
mapN.xy *= normalScale;
normal = normalize(tbn * mapN);
#elif defined( USE_BUMPMAP )
normal = perturbNormalArb(- vViewPosition,normal,dHdxy_fwd(),faceDirection);
#endif`,W1=`#ifndef FLAT_SHADED
varying vec3 vNormal;
#ifdef USE_TANGENT
varying vec3 vTangent;
varying vec3 vBitangent;
#endif
#endif`,X1=`#ifndef FLAT_SHADED
varying vec3 vNormal;
#ifdef USE_TANGENT
varying vec3 vTangent;
varying vec3 vBitangent;
#endif
#endif`,q1=`#ifndef FLAT_SHADED
vNormal = normalize(transformedNormal);
#ifdef USE_TANGENT
vTangent = normalize(transformedTangent);
vBitangent = normalize(cross(vNormal,vTangent)* tangent.w);
#endif
#endif`,Y1=`#ifdef USE_NORMALMAP
uniform sampler2D normalMap;
uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
mat3 getTangentFrame(vec3 eye_pos,vec3 surf_norm,vec2 uv){
vec3 q0 = dFdx(eye_pos.xyz);
vec3 q1 = dFdy(eye_pos.xyz);
vec2 st0 = dFdx(uv.st);
vec2 st1 = dFdy(uv.st);
vec3 N = surf_norm;
vec3 q1perp = cross(q1,N);
vec3 q0perp = cross(N,q0);
vec3 T = q1perp * st0.x + q0perp * st1.x;
vec3 B = q1perp * st0.y + q0perp * st1.y;
float det = max(dot(T,T),dot(B,B));
float scale =(det == 0.0)? 0.0 : inversesqrt(det);
return mat3(T * scale,B * scale,N);
}
#endif`,Z1=`#ifdef USE_CLEARCOAT
vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,J1=`#ifdef USE_CLEARCOAT_NORMALMAP
vec3 clearcoatMapN = texture2D(clearcoatNormalMap,vClearcoatNormalMapUv).xyz * 2.0 - 1.0;
clearcoatMapN.xy *= clearcoatNormalScale;
clearcoatNormal = normalize(tbn2 * clearcoatMapN);
#endif`,K1=`#ifdef USE_CLEARCOATMAP
uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
uniform sampler2D clearcoatNormalMap;
uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
uniform sampler2D clearcoatRoughnessMap;
#endif`,$1=`#ifdef USE_IRIDESCENCEMAP
uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
uniform sampler2D iridescenceThicknessMap;
#endif`,j1=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4(outgoingLight,diffuseColor.a);`,Q1=`vec3 packNormalToRGB(const in vec3 normal){
return normalize(normal)* 0.5 + 0.5;
}
vec3 unpackRGBToNormal(const in vec3 rgb){
return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4(1.0,256.0,256.0 * 256.0,256.0 * 256.0 * 256.0);
const vec2 UnpackFactors2 = vec2(UnpackDownscale,1.0 / PackFactors.g);
const vec3 UnpackFactors3 = vec3(UnpackDownscale / PackFactors.rg,1.0 / PackFactors.b);
const vec4 UnpackFactors4 = vec4(UnpackDownscale / PackFactors.rgb,1.0 / PackFactors.a);
vec4 packDepthToRGBA(const in float v){
if(v <= 0.0)
return vec4(0.,0.,0.,0.);
if(v >= 1.0)
return vec4(1.,1.,1.,1.);
float vuf;
float af = modf(v * PackFactors.a,vuf);
float bf = modf(vuf * ShiftRight8,vuf);
float gf = modf(vuf * ShiftRight8,vuf);
return vec4(vuf * Inv255,gf * PackUpscale,bf * PackUpscale,af);
}
vec3 packDepthToRGB(const in float v){
if(v <= 0.0)
return vec3(0.,0.,0.);
if(v >= 1.0)
return vec3(1.,1.,1.);
float vuf;
float bf = modf(v * PackFactors.b,vuf);
float gf = modf(vuf * ShiftRight8,vuf);
return vec3(vuf * Inv255,gf * PackUpscale,bf);
}
vec2 packDepthToRG(const in float v){
if(v <= 0.0)
return vec2(0.,0.);
if(v >= 1.0)
return vec2(1.,1.);
float vuf;
float gf = modf(v * 256.,vuf);
return vec2(vuf * Inv255,gf);
}
float unpackRGBAToDepth(const in vec4 v){
return dot(v,UnpackFactors4);
}
float unpackRGBToDepth(const in vec3 v){
return dot(v,UnpackFactors3);
}
float unpackRGToDepth(const in vec2 v){
return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA(const in vec2 v){
vec4 r = vec4(v.x,fract(v.x * 255.0),v.y,fract(v.y * 255.0));
return vec4(r.x - r.y / 255.0,r.y,r.z - r.w / 255.0,r.w);
}
vec2 unpackRGBATo2Half(const in vec4 v){
return vec2(v.x +(v.y / 255.0),v.z +(v.w / 255.0));
}
float viewZToOrthographicDepth(const in float viewZ,const in float near,const in float far){
return(viewZ + near)/(near - far);
}
float orthographicDepthToViewZ(const in float depth,const in float near,const in float far){
return depth *(near - far)- near;
}
float viewZToPerspectiveDepth(const in float viewZ,const in float near,const in float far){
return((near + viewZ)* far)/((far - near)* viewZ);
}
float perspectiveDepthToViewZ(const in float depth,const in float near,const in float far){
return(near * far)/((far - near)* depth - far);
}`,eg=`#ifdef PREMULTIPLIED_ALPHA
gl_FragColor.rgb *= gl_FragColor.a;
#endif`,tg=`vec4 mvPosition = vec4(transformed,1.0);
#ifdef USE_BATCHING
mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,ng=`#ifdef DITHERING
gl_FragColor.rgb = dithering(gl_FragColor.rgb);
#endif`,ig=`#ifdef DITHERING
vec3 dithering(vec3 color){
float grid_position = rand(gl_FragCoord.xy);
vec3 dither_shift_RGB = vec3(0.25 / 255.0,-0.25 / 255.0,0.25 / 255.0);
dither_shift_RGB = mix(2.0 * dither_shift_RGB,-2.0 * dither_shift_RGB,grid_position);
return color + dither_shift_RGB;
}
#endif`,sg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
vec4 texelRoughness = texture2D(roughnessMap,vRoughnessMapUv);
roughnessFactor *= texelRoughness.g;
#endif`,rg=`#ifdef USE_ROUGHNESSMAP
uniform sampler2D roughnessMap;
#endif`,og=`#if NUM_SPOT_LIGHT_COORDS > 0
varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
#if NUM_DIR_LIGHT_SHADOWS > 0
uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
struct DirectionalLightShadow{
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
struct SpotLightShadow{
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
struct PointLightShadow{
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
float texture2DCompare(sampler2D depths,vec2 uv,float compare){
float depth = unpackRGBAToDepth(texture2D(depths,uv));
#ifdef USE_REVERSED_DEPTH_BUFFER
return step(depth,compare);
#else
return step(compare,depth);
#endif
}
vec2 texture2DDistribution(sampler2D shadow,vec2 uv){
return unpackRGBATo2Half(texture2D(shadow,uv));
}
float VSMShadow(sampler2D shadow,vec2 uv,float compare){
float occlusion = 1.0;
vec2 distribution = texture2DDistribution(shadow,uv);
#ifdef USE_REVERSED_DEPTH_BUFFER
float hard_shadow = step(distribution.x,compare);
#else
float hard_shadow = step(compare,distribution.x);
#endif
if(hard_shadow != 1.0){
float distance = compare - distribution.x;
float variance = max(0.00000,distribution.y * distribution.y);
float softness_probability = variance /(variance + distance * distance);			softness_probability = clamp((softness_probability - 0.3)/(0.95 - 0.3),0.0,1.0);			occlusion = clamp(max(hard_shadow,softness_probability),0.0,1.0);
}
return occlusion;
}
float getShadow(sampler2D shadowMap,vec2 shadowMapSize,float shadowIntensity,float shadowBias,float shadowRadius,vec4 shadowCoord){
float shadow = 1.0;
shadowCoord.xyz /= shadowCoord.w;
shadowCoord.z += shadowBias;
bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
if(frustumTest){
#if defined( SHADOWMAP_TYPE_PCF )
vec2 texelSize = vec2(1.0)/ shadowMapSize;
float dx0 = - texelSize.x * shadowRadius;
float dy0 = - texelSize.y * shadowRadius;
float dx1 = + texelSize.x * shadowRadius;
float dy1 = + texelSize.y * shadowRadius;
float dx2 = dx0 / 2.0;
float dy2 = dy0 / 2.0;
float dx3 = dx1 / 2.0;
float dy3 = dy1 / 2.0;
shadow =(
texture2DCompare(shadowMap,shadowCoord.xy + vec2(dx0,dy0),shadowCoord.z)+
texture2DCompare(shadowMap,shadowCoord.xy + vec2(0.0,dy0),shadowCoord.z)+
texture2DCompare(shadowMap,shadowCoord.xy + vec2(dx1,dy0),shadowCoord.z)+
texture2DCompare(shadowMap,shadowCoord.xy + vec2(dx2,dy2),shadowCoord.z)+
texture2DCompare(shadowMap,shadowCoord.xy + vec2(0.0,dy2),shadowCoord.z)+
texture2DCompare(shadowMap,shadowCoord.xy + vec2(dx3,dy2),shadowCoord.z)+
texture2DCompare(shadowMap,shadowCoord.xy + vec2(dx0,0.0),shadowCoord.z)+
texture2DCompare(shadowMap,shadowCoord.xy + vec2(dx2,0.0),shadowCoord.z)+
texture2DCompare(shadowMap,shadowCoord.xy,shadowCoord.z)+
texture2DCompare(shadowMap,shadowCoord.xy + vec2(dx3,0.0),shadowCoord.z)+
texture2DCompare(shadowMap,shadowCoord.xy + vec2(dx1,0.0),shadowCoord.z)+
texture2DCompare(shadowMap,shadowCoord.xy + vec2(dx2,dy3),shadowCoord.z)+
texture2DCompare(shadowMap,shadowCoord.xy + vec2(0.0,dy3),shadowCoord.z)+
texture2DCompare(shadowMap,shadowCoord.xy + vec2(dx3,dy3),shadowCoord.z)+
texture2DCompare(shadowMap,shadowCoord.xy + vec2(dx0,dy1),shadowCoord.z)+
texture2DCompare(shadowMap,shadowCoord.xy + vec2(0.0,dy1),shadowCoord.z)+
texture2DCompare(shadowMap,shadowCoord.xy + vec2(dx1,dy1),shadowCoord.z)
)*(1.0 / 17.0);
#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
vec2 texelSize = vec2(1.0)/ shadowMapSize;
float dx = texelSize.x;
float dy = texelSize.y;
vec2 uv = shadowCoord.xy;
vec2 f = fract(uv * shadowMapSize + 0.5);
uv -= f * texelSize;
shadow =(
texture2DCompare(shadowMap,uv,shadowCoord.z)+
texture2DCompare(shadowMap,uv + vec2(dx,0.0),shadowCoord.z)+
texture2DCompare(shadowMap,uv + vec2(0.0,dy),shadowCoord.z)+
texture2DCompare(shadowMap,uv + texelSize,shadowCoord.z)+
mix(texture2DCompare(shadowMap,uv + vec2(-dx,0.0),shadowCoord.z),
texture2DCompare(shadowMap,uv + vec2(2.0 * dx,0.0),shadowCoord.z),
f.x)+
mix(texture2DCompare(shadowMap,uv + vec2(-dx,dy),shadowCoord.z),
texture2DCompare(shadowMap,uv + vec2(2.0 * dx,dy),shadowCoord.z),
f.x)+
mix(texture2DCompare(shadowMap,uv + vec2(0.0,-dy),shadowCoord.z),
texture2DCompare(shadowMap,uv + vec2(0.0,2.0 * dy),shadowCoord.z),
f.y)+
mix(texture2DCompare(shadowMap,uv + vec2(dx,-dy),shadowCoord.z),
texture2DCompare(shadowMap,uv + vec2(dx,2.0 * dy),shadowCoord.z),
f.y)+
mix(mix(texture2DCompare(shadowMap,uv + vec2(-dx,-dy),shadowCoord.z),
texture2DCompare(shadowMap,uv + vec2(2.0 * dx,-dy),shadowCoord.z),
f.x),
mix(texture2DCompare(shadowMap,uv + vec2(-dx,2.0 * dy),shadowCoord.z),
texture2DCompare(shadowMap,uv + vec2(2.0 * dx,2.0 * dy),shadowCoord.z),
f.x),
f.y)
)*(1.0 / 9.0);
#elif defined( SHADOWMAP_TYPE_VSM )
shadow = VSMShadow(shadowMap,shadowCoord.xy,shadowCoord.z);
#else
shadow = texture2DCompare(shadowMap,shadowCoord.xy,shadowCoord.z);
#endif
}
return mix(1.0,shadow,shadowIntensity);
}
vec2 cubeToUV(vec3 v,float texelSizeY){
vec3 absV = abs(v);
float scaleToCube = 1.0 / max(absV.x,max(absV.y,absV.z));
absV *= scaleToCube;
v *= scaleToCube *(1.0 - 2.0 * texelSizeY);
vec2 planar = v.xy;
float almostATexel = 1.5 * texelSizeY;
float almostOne = 1.0 - almostATexel;
if(absV.z >= almostOne){
if(v.z > 0.0)
planar.x = 4.0 - v.x;
}else if(absV.x >= almostOne){
float signX = sign(v.x);
planar.x = v.z * signX + 2.0 * signX;
}else if(absV.y >= almostOne){
float signY = sign(v.y);
planar.x = v.x + 2.0 * signY + 2.0;
planar.y = v.z * signY - 2.0;
}
return vec2(0.125,0.25)* planar + vec2(0.375,0.75);
}
float getPointShadow(sampler2D shadowMap,vec2 shadowMapSize,float shadowIntensity,float shadowBias,float shadowRadius,vec4 shadowCoord,float shadowCameraNear,float shadowCameraFar){
float shadow = 1.0;
vec3 lightToPosition = shadowCoord.xyz;

float lightToPositionLength = length(lightToPosition);
if(lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0){
float dp =(lightToPositionLength - shadowCameraNear)/(shadowCameraFar - shadowCameraNear);			dp += shadowBias;
vec3 bd3D = normalize(lightToPosition);
vec2 texelSize = vec2(1.0)/(shadowMapSize * vec2(4.0,2.0));
#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
vec2 offset = vec2(- 1,1)* shadowRadius * texelSize.y;
shadow =(
texture2DCompare(shadowMap,cubeToUV(bd3D + offset.xyy,texelSize.y),dp)+
texture2DCompare(shadowMap,cubeToUV(bd3D + offset.yyy,texelSize.y),dp)+
texture2DCompare(shadowMap,cubeToUV(bd3D + offset.xyx,texelSize.y),dp)+
texture2DCompare(shadowMap,cubeToUV(bd3D + offset.yyx,texelSize.y),dp)+
texture2DCompare(shadowMap,cubeToUV(bd3D,texelSize.y),dp)+
texture2DCompare(shadowMap,cubeToUV(bd3D + offset.xxy,texelSize.y),dp)+
texture2DCompare(shadowMap,cubeToUV(bd3D + offset.yxy,texelSize.y),dp)+
texture2DCompare(shadowMap,cubeToUV(bd3D + offset.xxx,texelSize.y),dp)+
texture2DCompare(shadowMap,cubeToUV(bd3D + offset.yxx,texelSize.y),dp)
)*(1.0 / 9.0);
#else
shadow = texture2DCompare(shadowMap,cubeToUV(bd3D,texelSize.y),dp);
#endif
}
return mix(1.0,shadow,shadowIntensity);
}
#endif`,ag=`#if NUM_SPOT_LIGHT_COORDS > 0
uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
#if NUM_DIR_LIGHT_SHADOWS > 0
uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
struct DirectionalLightShadow{
float shadowIntensity;
float shadowBias;
float shadowNormalBias;
float shadowRadius;
vec2 shadowMapSize;
};
uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
#endif
#if NUM_SPOT_LIGHT_SHADOWS > 0
struct SpotLightShadow{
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
struct PointLightShadow{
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
#endif`,lg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
vec3 shadowWorldNormal = inverseTransformDirection(transformedNormal,viewMatrix);
vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
#if NUM_DIR_LIGHT_SHADOWS > 0
#pragma unroll_loop_start
for(int i = 0;i < NUM_DIR_LIGHT_SHADOWS;i ++){
shadowWorldPosition = worldPosition + vec4(shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias,0);
vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
}
#pragma unroll_loop_end
#endif
#if NUM_POINT_LIGHT_SHADOWS > 0
#pragma unroll_loop_start
for(int i = 0;i < NUM_POINT_LIGHT_SHADOWS;i ++){
shadowWorldPosition = worldPosition + vec4(shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias,0);
vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
}
#pragma unroll_loop_end
#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
#pragma unroll_loop_start
for(int i = 0;i < NUM_SPOT_LIGHT_COORDS;i ++){
shadowWorldPosition = worldPosition;
#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
#endif
vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
}
#pragma unroll_loop_end
#endif`,cg=`float getShadowMask(){
float shadow = 1.0;
#ifdef USE_SHADOWMAP
#if NUM_DIR_LIGHT_SHADOWS > 0
DirectionalLightShadow directionalLight;
#pragma unroll_loop_start
for(int i = 0;i < NUM_DIR_LIGHT_SHADOWS;i ++){
directionalLight = directionalLightShadows[ i ];
shadow *= receiveShadow ? getShadow(directionalShadowMap[ i ],directionalLight.shadowMapSize,directionalLight.shadowIntensity,directionalLight.shadowBias,directionalLight.shadowRadius,vDirectionalShadowCoord[ i ]): 1.0;
}
#pragma unroll_loop_end
#endif
#if NUM_SPOT_LIGHT_SHADOWS > 0
SpotLightShadow spotLight;
#pragma unroll_loop_start
for(int i = 0;i < NUM_SPOT_LIGHT_SHADOWS;i ++){
spotLight = spotLightShadows[ i ];
shadow *= receiveShadow ? getShadow(spotShadowMap[ i ],spotLight.shadowMapSize,spotLight.shadowIntensity,spotLight.shadowBias,spotLight.shadowRadius,vSpotLightCoord[ i ]): 1.0;
}
#pragma unroll_loop_end
#endif
#if NUM_POINT_LIGHT_SHADOWS > 0
PointLightShadow pointLight;
#pragma unroll_loop_start
for(int i = 0;i < NUM_POINT_LIGHT_SHADOWS;i ++){
pointLight = pointLightShadows[ i ];
shadow *= receiveShadow ? getPointShadow(pointShadowMap[ i ],pointLight.shadowMapSize,pointLight.shadowIntensity,pointLight.shadowBias,pointLight.shadowRadius,vPointShadowCoord[ i ],pointLight.shadowCameraNear,pointLight.shadowCameraFar): 1.0;
}
#pragma unroll_loop_end
#endif
#endif
return shadow;
}`,hg=`#ifdef USE_SKINNING
mat4 boneMatX = getBoneMatrix(skinIndex.x);
mat4 boneMatY = getBoneMatrix(skinIndex.y);
mat4 boneMatZ = getBoneMatrix(skinIndex.z);
mat4 boneMatW = getBoneMatrix(skinIndex.w);
#endif`,ug=`#ifdef USE_SKINNING
uniform mat4 bindMatrix;
uniform mat4 bindMatrixInverse;
uniform highp sampler2D boneTexture;
mat4 getBoneMatrix(const in float i){
int size = textureSize(boneTexture,0).x;
int j = int(i)* 4;
int x = j % size;
int y = j / size;
vec4 v1 = texelFetch(boneTexture,ivec2(x,y),0);
vec4 v2 = texelFetch(boneTexture,ivec2(x + 1,y),0);
vec4 v3 = texelFetch(boneTexture,ivec2(x + 2,y),0);
vec4 v4 = texelFetch(boneTexture,ivec2(x + 3,y),0);
return mat4(v1,v2,v3,v4);
}
#endif`,fg=`#ifdef USE_SKINNING
vec4 skinVertex = bindMatrix * vec4(transformed,1.0);
vec4 skinned = vec4(0.0);
skinned += boneMatX * skinVertex * skinWeight.x;
skinned += boneMatY * skinVertex * skinWeight.y;
skinned += boneMatZ * skinVertex * skinWeight.z;
skinned += boneMatW * skinVertex * skinWeight.w;
transformed =(bindMatrixInverse * skinned).xyz;
#endif`,dg=`#ifdef USE_SKINNING
mat4 skinMatrix = mat4(0.0);
skinMatrix += skinWeight.x * boneMatX;
skinMatrix += skinWeight.y * boneMatY;
skinMatrix += skinWeight.z * boneMatZ;
skinMatrix += skinWeight.w * boneMatW;
skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
objectNormal = vec4(skinMatrix * vec4(objectNormal,0.0)).xyz;
#ifdef USE_TANGENT
objectTangent = vec4(skinMatrix * vec4(objectTangent,0.0)).xyz;
#endif
#endif`,pg=`float specularStrength;
#ifdef USE_SPECULARMAP
vec4 texelSpecular = texture2D(specularMap,vSpecularMapUv);
specularStrength = texelSpecular.r;
#else
specularStrength = 1.0;
#endif`,mg=`#ifdef USE_SPECULARMAP
uniform sampler2D specularMap;
#endif`,gg=`#if defined( TONE_MAPPING )
gl_FragColor.rgb = toneMapping(gl_FragColor.rgb);
#endif`,xg=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping(vec3 color){
return saturate(toneMappingExposure * color);
}
vec3 ReinhardToneMapping(vec3 color){
color *= toneMappingExposure;
return saturate(color /(vec3(1.0)+ color));
}
vec3 CineonToneMapping(vec3 color){
color *= toneMappingExposure;
color = max(vec3(0.0),color - 0.004);
return pow((color *(6.2 * color + 0.5))/(color *(6.2 * color + 1.7)+ 0.06),vec3(2.2));
}
vec3 RRTAndODTFit(vec3 v){
vec3 a = v *(v + 0.0245786)- 0.000090537;
vec3 b = v *(0.983729 * v + 0.4329510)+ 0.238081;
return a / b;
}
vec3 ACESFilmicToneMapping(vec3 color){
const mat3 ACESInputMat = mat3(
vec3(0.59719,0.07600,0.02840),		vec3(0.35458,0.90834,0.13383),
vec3(0.04823,0.01566,0.83777)
);
const mat3 ACESOutputMat = mat3(
vec3(1.60475,-0.10208,-0.00327),		vec3(-0.53108,1.10813,-0.07276),
vec3(-0.07367,-0.00605,1.07602)
);
color *= toneMappingExposure / 0.6;
color = ACESInputMat * color;
color = RRTAndODTFit(color);
color = ACESOutputMat * color;
return saturate(color);
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
vec3(1.6605,- 0.1246,- 0.0182),
vec3(- 0.5876,1.1329,- 0.1006),
vec3(- 0.0728,- 0.0083,1.1187)
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
vec3(0.6274,0.0691,0.0164),
vec3(0.3293,0.9195,0.0880),
vec3(0.0433,0.0113,0.8956)
);
vec3 agxDefaultContrastApprox(vec3 x){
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
vec3 AgXToneMapping(vec3 color){
const mat3 AgXInsetMatrix = mat3(
vec3(0.856627153315983,0.137318972929847,0.11189821299995),
vec3(0.0951212405381588,0.761241990602591,0.0767994186031903),
vec3(0.0482516061458583,0.101439036467562,0.811302368396859)
);
const mat3 AgXOutsetMatrix = mat3(
vec3(1.1271005818144368,- 0.1413297634984383,- 0.14132976349843826),
vec3(- 0.11060664309660323,1.157823702216272,- 0.11060664309660294),
vec3(- 0.016493938717834573,- 0.016493938717834257,1.2519364065950405)
);
const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
color *= toneMappingExposure;
color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
color = AgXInsetMatrix * color;
color = max(color,1e-10);	color = log2(color);
color =(color - AgxMinEv)/(AgxMaxEv - AgxMinEv);
color = clamp(color,0.0,1.0);
color = agxDefaultContrastApprox(color);
color = AgXOutsetMatrix * color;
color = pow(max(vec3(0.0),color),vec3(2.2));
color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
color = clamp(color,0.0,1.0);
return color;
}
vec3 NeutralToneMapping(vec3 color){
const float StartCompression = 0.8 - 0.04;
const float Desaturation = 0.15;
color *= toneMappingExposure;
float x = min(color.r,min(color.g,color.b));
float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
color -= offset;
float peak = max(color.r,max(color.g,color.b));
if(peak < StartCompression)return color;
float d = 1. - StartCompression;
float newPeak = 1. - d * d /(peak + d - StartCompression);
color *= newPeak / peak;
float g = 1. - 1. /(Desaturation *(peak - newPeak)+ 1.);
return mix(color,vec3(newPeak),g);
}
vec3 CustomToneMapping(vec3 color){return color;}`,_g=`#ifdef USE_TRANSMISSION
material.transmission = transmission;
material.transmissionAlpha = 1.0;
material.thickness = thickness;
material.attenuationDistance = attenuationDistance;
material.attenuationColor = attenuationColor;
#ifdef USE_TRANSMISSIONMAP
material.transmission *= texture2D(transmissionMap,vTransmissionMapUv).r;
#endif
#ifdef USE_THICKNESSMAP
material.thickness *= texture2D(thicknessMap,vThicknessMapUv).g;
#endif
vec3 pos = vWorldPosition;
vec3 v = normalize(cameraPosition - pos);
vec3 n = inverseTransformDirection(normal,viewMatrix);
vec4 transmitted = getIBLVolumeRefraction(
n,v,material.roughness,material.diffuseColor,material.specularColor,material.specularF90,
pos,modelMatrix,viewMatrix,projectionMatrix,material.dispersion,material.ior,material.thickness,
material.attenuationColor,material.attenuationDistance);
material.transmissionAlpha = mix(material.transmissionAlpha,transmitted.a,material.transmission);
totalDiffuse = mix(totalDiffuse,transmitted.rgb,material.transmission);
#endif`,vg=`#ifdef USE_TRANSMISSION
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
float w0(float a){
return(1.0 / 6.0)*(a *(a *(- a + 3.0)- 3.0)+ 1.0);
}
float w1(float a){
return(1.0 / 6.0)*(a *  a *(3.0 * a - 6.0)+ 4.0);
}
float w2(float a){
return(1.0 / 6.0)*(a *(a *(- 3.0 * a + 3.0)+ 3.0)+ 1.0);
}
float w3(float a){
return(1.0 / 6.0)*(a * a * a);
}
float g0(float a){
return w0(a)+ w1(a);
}
float g1(float a){
return w2(a)+ w3(a);
}
float h0(float a){
return - 1.0 + w1(a)/(w0(a)+ w1(a));
}
float h1(float a){
return 1.0 + w3(a)/(w2(a)+ w3(a));
}
vec4 bicubic(sampler2D tex,vec2 uv,vec4 texelSize,float lod){
uv = uv * texelSize.zw + 0.5;
vec2 iuv = floor(uv);
vec2 fuv = fract(uv);
float g0x = g0(fuv.x);
float g1x = g1(fuv.x);
float h0x = h0(fuv.x);
float h1x = h1(fuv.x);
float h0y = h0(fuv.y);
float h1y = h1(fuv.y);
vec2 p0 =(vec2(iuv.x + h0x,iuv.y + h0y)- 0.5)* texelSize.xy;
vec2 p1 =(vec2(iuv.x + h1x,iuv.y + h0y)- 0.5)* texelSize.xy;
vec2 p2 =(vec2(iuv.x + h0x,iuv.y + h1y)- 0.5)* texelSize.xy;
vec2 p3 =(vec2(iuv.x + h1x,iuv.y + h1y)- 0.5)* texelSize.xy;
return g0(fuv.y)*(g0x * textureLod(tex,p0,lod)+ g1x * textureLod(tex,p1,lod))+
g1(fuv.y)*(g0x * textureLod(tex,p2,lod)+ g1x * textureLod(tex,p3,lod));
}
vec4 textureBicubic(sampler2D sampler,vec2 uv,float lod){
vec2 fLodSize = vec2(textureSize(sampler,int(lod)));
vec2 cLodSize = vec2(textureSize(sampler,int(lod + 1.0)));
vec2 fLodSizeInv = 1.0 / fLodSize;
vec2 cLodSizeInv = 1.0 / cLodSize;
vec4 fSample = bicubic(sampler,uv,vec4(fLodSizeInv,fLodSize),floor(lod));
vec4 cSample = bicubic(sampler,uv,vec4(cLodSizeInv,cLodSize),ceil(lod));
return mix(fSample,cSample,fract(lod));
}
vec3 getVolumeTransmissionRay(const in vec3 n,const in vec3 v,const in float thickness,const in float ior,const in mat4 modelMatrix){
vec3 refractionVector = refract(- v,normalize(n),1.0 / ior);
vec3 modelScale;
modelScale.x = length(vec3(modelMatrix[ 0 ].xyz));
modelScale.y = length(vec3(modelMatrix[ 1 ].xyz));
modelScale.z = length(vec3(modelMatrix[ 2 ].xyz));
return normalize(refractionVector)* thickness * modelScale;
}
float applyIorToRoughness(const in float roughness,const in float ior){
return roughness * clamp(ior * 2.0 - 2.0,0.0,1.0);
}
vec4 getTransmissionSample(const in vec2 fragCoord,const in float roughness,const in float ior){
float lod = log2(transmissionSamplerSize.x)* applyIorToRoughness(roughness,ior);
return textureBicubic(transmissionSamplerMap,fragCoord.xy,lod);
}
vec3 volumeAttenuation(const in float transmissionDistance,const in vec3 attenuationColor,const in float attenuationDistance){
if(isinf(attenuationDistance)){
return vec3(1.0);
}else{
vec3 attenuationCoefficient = -log(attenuationColor)/ attenuationDistance;
vec3 transmittance = exp(- attenuationCoefficient * transmissionDistance);			return transmittance;
}
}
vec4 getIBLVolumeRefraction(const in vec3 n,const in vec3 v,const in float roughness,const in vec3 diffuseColor,
const in vec3 specularColor,const in float specularF90,const in vec3 position,const in mat4 modelMatrix,
const in mat4 viewMatrix,const in mat4 projMatrix,const in float dispersion,const in float ior,const in float thickness,
const in vec3 attenuationColor,const in float attenuationDistance){
vec4 transmittedLight;
vec3 transmittance;
#ifdef USE_DISPERSION
float halfSpread =(ior - 1.0)* 0.025 * dispersion;
vec3 iors = vec3(ior - halfSpread,ior,ior + halfSpread);
for(int i = 0;i < 3;i ++){
vec3 transmissionRay = getVolumeTransmissionRay(n,v,thickness,iors[ i ],modelMatrix);
vec3 refractedRayExit = position + transmissionRay;
vec4 ndcPos = projMatrix * viewMatrix * vec4(refractedRayExit,1.0);
vec2 refractionCoords = ndcPos.xy / ndcPos.w;
refractionCoords += 1.0;
refractionCoords /= 2.0;
vec4 transmissionSample = getTransmissionSample(refractionCoords,roughness,iors[ i ]);
transmittedLight[ i ] = transmissionSample[ i ];
transmittedLight.a += transmissionSample.a;
transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation(length(transmissionRay),attenuationColor,attenuationDistance)[ i ];
}
transmittedLight.a /= 3.0;
#else
vec3 transmissionRay = getVolumeTransmissionRay(n,v,thickness,ior,modelMatrix);
vec3 refractedRayExit = position + transmissionRay;
vec4 ndcPos = projMatrix * viewMatrix * vec4(refractedRayExit,1.0);
vec2 refractionCoords = ndcPos.xy / ndcPos.w;
refractionCoords += 1.0;
refractionCoords /= 2.0;
transmittedLight = getTransmissionSample(refractionCoords,roughness,ior);
transmittance = diffuseColor * volumeAttenuation(length(transmissionRay),attenuationColor,attenuationDistance);
#endif
vec3 attenuatedColor = transmittance * transmittedLight.rgb;
vec3 F = EnvironmentBRDF(n,v,specularColor,specularF90,roughness);
float transmittanceFactor =(transmittance.r + transmittance.g + transmittance.b)/ 3.0;
return vec4((1.0 - F)* attenuatedColor,1.0 -(1.0 - transmittedLight.a)* transmittanceFactor);
}
#endif`,yg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Mg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,bg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
vUv = vec3(uv,1).xy;
#endif
#ifdef USE_MAP
vMapUv =(mapTransform * vec3(MAP_UV,1)).xy;
#endif
#ifdef USE_ALPHAMAP
vAlphaMapUv =(alphaMapTransform * vec3(ALPHAMAP_UV,1)).xy;
#endif
#ifdef USE_LIGHTMAP
vLightMapUv =(lightMapTransform * vec3(LIGHTMAP_UV,1)).xy;
#endif
#ifdef USE_AOMAP
vAoMapUv =(aoMapTransform * vec3(AOMAP_UV,1)).xy;
#endif
#ifdef USE_BUMPMAP
vBumpMapUv =(bumpMapTransform * vec3(BUMPMAP_UV,1)).xy;
#endif
#ifdef USE_NORMALMAP
vNormalMapUv =(normalMapTransform * vec3(NORMALMAP_UV,1)).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
vDisplacementMapUv =(displacementMapTransform * vec3(DISPLACEMENTMAP_UV,1)).xy;
#endif
#ifdef USE_EMISSIVEMAP
vEmissiveMapUv =(emissiveMapTransform * vec3(EMISSIVEMAP_UV,1)).xy;
#endif
#ifdef USE_METALNESSMAP
vMetalnessMapUv =(metalnessMapTransform * vec3(METALNESSMAP_UV,1)).xy;
#endif
#ifdef USE_ROUGHNESSMAP
vRoughnessMapUv =(roughnessMapTransform * vec3(ROUGHNESSMAP_UV,1)).xy;
#endif
#ifdef USE_ANISOTROPYMAP
vAnisotropyMapUv =(anisotropyMapTransform * vec3(ANISOTROPYMAP_UV,1)).xy;
#endif
#ifdef USE_CLEARCOATMAP
vClearcoatMapUv =(clearcoatMapTransform * vec3(CLEARCOATMAP_UV,1)).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
vClearcoatNormalMapUv =(clearcoatNormalMapTransform * vec3(CLEARCOAT_NORMALMAP_UV,1)).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
vClearcoatRoughnessMapUv =(clearcoatRoughnessMapTransform * vec3(CLEARCOAT_ROUGHNESSMAP_UV,1)).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
vIridescenceMapUv =(iridescenceMapTransform * vec3(IRIDESCENCEMAP_UV,1)).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
vIridescenceThicknessMapUv =(iridescenceThicknessMapTransform * vec3(IRIDESCENCE_THICKNESSMAP_UV,1)).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
vSheenColorMapUv =(sheenColorMapTransform * vec3(SHEEN_COLORMAP_UV,1)).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
vSheenRoughnessMapUv =(sheenRoughnessMapTransform * vec3(SHEEN_ROUGHNESSMAP_UV,1)).xy;
#endif
#ifdef USE_SPECULARMAP
vSpecularMapUv =(specularMapTransform * vec3(SPECULARMAP_UV,1)).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
vSpecularColorMapUv =(specularColorMapTransform * vec3(SPECULAR_COLORMAP_UV,1)).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
vSpecularIntensityMapUv =(specularIntensityMapTransform * vec3(SPECULAR_INTENSITYMAP_UV,1)).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
vTransmissionMapUv =(transmissionMapTransform * vec3(TRANSMISSIONMAP_UV,1)).xy;
#endif
#ifdef USE_THICKNESSMAP
vThicknessMapUv =(thicknessMapTransform * vec3(THICKNESSMAP_UV,1)).xy;
#endif`,Sg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
vec4 worldPosition = vec4(transformed,1.0);
#ifdef USE_BATCHING
worldPosition = batchingMatrix * worldPosition;
#endif
#ifdef USE_INSTANCING
worldPosition = instanceMatrix * worldPosition;
#endif
worldPosition = modelMatrix * worldPosition;
#endif`,wg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Tg=`uniform sampler2D t2D;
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
}`,Eg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ag=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Cg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Rg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ig=`#include <common>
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
}`,Pg=`#if DEPTH_PACKING == 3200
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
}`,Lg=`#define DISTANCE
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
}`,Dg=`#define DISTANCE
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
}`,Ug=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Fg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ng=`uniform float scale;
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
}`,Bg=`uniform vec3 diffuse;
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
}`,Og=`#include <common>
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
}`,kg=`uniform vec3 diffuse;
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
}`,zg=`#define LAMBERT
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
}`,Vg=`#define LAMBERT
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
}`,Hg=`#define MATCAP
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
}`,Gg=`#define MATCAP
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
}`,Wg=`#define NORMAL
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
}`,Xg=`#define NORMAL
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
}`,qg=`#define PHONG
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
}`,Yg=`#define PHONG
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
}`,Zg=`#define STANDARD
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
}`,Jg=`#define STANDARD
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
}`,Kg=`#define TOON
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
}`,$g=`#define TOON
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
}`,jg=`uniform float size;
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
}`,Qg=`uniform vec3 diffuse;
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
}`,e2=`#include <common>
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
}`,t2=`uniform vec3 color;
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
}`,n2=`uniform float rotation;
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
}`,i2=`uniform vec3 diffuse;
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
}`,it={alphahash_fragment:T0,alphahash_pars_fragment:E0,alphamap_fragment:A0,alphamap_pars_fragment:C0,alphatest_fragment:R0,alphatest_pars_fragment:I0,aomap_fragment:P0,aomap_pars_fragment:L0,batching_pars_vertex:D0,batching_vertex:U0,begin_vertex:F0,beginnormal_vertex:N0,bsdfs:B0,iridescence_fragment:O0,bumpmap_pars_fragment:k0,clipping_planes_fragment:z0,clipping_planes_pars_fragment:V0,clipping_planes_pars_vertex:H0,clipping_planes_vertex:G0,color_fragment:W0,color_pars_fragment:X0,color_pars_vertex:q0,color_vertex:Y0,common:Z0,cube_uv_reflection_fragment:J0,defaultnormal_vertex:K0,displacementmap_pars_vertex:$0,displacementmap_vertex:j0,emissivemap_fragment:Q0,emissivemap_pars_fragment:e1,colorspace_fragment:t1,colorspace_pars_fragment:n1,envmap_fragment:i1,envmap_common_pars_fragment:s1,envmap_pars_fragment:r1,envmap_pars_vertex:o1,envmap_physical_pars_fragment:x1,envmap_vertex:a1,fog_vertex:l1,fog_pars_vertex:c1,fog_fragment:h1,fog_pars_fragment:u1,gradientmap_pars_fragment:f1,lightmap_pars_fragment:d1,lights_lambert_fragment:p1,lights_lambert_pars_fragment:m1,lights_pars_begin:g1,lights_toon_fragment:_1,lights_toon_pars_fragment:v1,lights_phong_fragment:y1,lights_phong_pars_fragment:M1,lights_physical_fragment:b1,lights_physical_pars_fragment:S1,lights_fragment_begin:w1,lights_fragment_maps:T1,lights_fragment_end:E1,logdepthbuf_fragment:A1,logdepthbuf_pars_fragment:C1,logdepthbuf_pars_vertex:R1,logdepthbuf_vertex:I1,map_fragment:P1,map_pars_fragment:L1,map_particle_fragment:D1,map_particle_pars_fragment:U1,metalnessmap_fragment:F1,metalnessmap_pars_fragment:N1,morphinstance_vertex:B1,morphcolor_vertex:O1,morphnormal_vertex:k1,morphtarget_pars_vertex:z1,morphtarget_vertex:V1,normal_fragment_begin:H1,normal_fragment_maps:G1,normal_pars_fragment:W1,normal_pars_vertex:X1,normal_vertex:q1,normalmap_pars_fragment:Y1,clearcoat_normal_fragment_begin:Z1,clearcoat_normal_fragment_maps:J1,clearcoat_pars_fragment:K1,iridescence_pars_fragment:$1,opaque_fragment:j1,packing:Q1,premultiplied_alpha_fragment:eg,project_vertex:tg,dithering_fragment:ng,dithering_pars_fragment:ig,roughnessmap_fragment:sg,roughnessmap_pars_fragment:rg,shadowmap_pars_fragment:og,shadowmap_pars_vertex:ag,shadowmap_vertex:lg,shadowmask_pars_fragment:cg,skinbase_vertex:hg,skinning_pars_vertex:ug,skinning_vertex:fg,skinnormal_vertex:dg,specularmap_fragment:pg,specularmap_pars_fragment:mg,tonemapping_fragment:gg,tonemapping_pars_fragment:xg,transmission_fragment:_g,transmission_pars_fragment:vg,uv_pars_fragment:yg,uv_pars_vertex:Mg,uv_vertex:bg,worldpos_vertex:Sg,background_vert:wg,background_frag:Tg,backgroundCube_vert:Eg,backgroundCube_frag:Ag,cube_vert:Cg,cube_frag:Rg,depth_vert:Ig,depth_frag:Pg,distanceRGBA_vert:Lg,distanceRGBA_frag:Dg,equirect_vert:Ug,equirect_frag:Fg,linedashed_vert:Ng,linedashed_frag:Bg,meshbasic_vert:Og,meshbasic_frag:kg,meshlambert_vert:zg,meshlambert_frag:Vg,meshmatcap_vert:Hg,meshmatcap_frag:Gg,meshnormal_vert:Wg,meshnormal_frag:Xg,meshphong_vert:qg,meshphong_frag:Yg,meshphysical_vert:Zg,meshphysical_frag:Jg,meshtoon_vert:Kg,meshtoon_frag:$g,points_vert:jg,points_frag:Qg,shadow_vert:e2,shadow_frag:t2,sprite_vert:n2,sprite_frag:i2},ge={common:{diffuse:{value:new Te(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ke},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ke}},envmap:{envMap:{value:null},envMapRotation:{value:new Ke},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ke}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ke}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ke},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ke},normalScale:{value:new me(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ke},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ke}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ke}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ke}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Te(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Te(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0},uvTransform:{value:new Ke}},sprite:{diffuse:{value:new Te(16777215)},opacity:{value:1},center:{value:new me(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ke},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0}}},gi={basic:{uniforms:fn([ge.common,ge.specularmap,ge.envmap,ge.aomap,ge.lightmap,ge.fog]),vertexShader:it.meshbasic_vert,fragmentShader:it.meshbasic_frag},lambert:{uniforms:fn([ge.common,ge.specularmap,ge.envmap,ge.aomap,ge.lightmap,ge.emissivemap,ge.bumpmap,ge.normalmap,ge.displacementmap,ge.fog,ge.lights,{emissive:{value:new Te(0)}}]),vertexShader:it.meshlambert_vert,fragmentShader:it.meshlambert_frag},phong:{uniforms:fn([ge.common,ge.specularmap,ge.envmap,ge.aomap,ge.lightmap,ge.emissivemap,ge.bumpmap,ge.normalmap,ge.displacementmap,ge.fog,ge.lights,{emissive:{value:new Te(0)},specular:{value:new Te(1118481)},shininess:{value:30}}]),vertexShader:it.meshphong_vert,fragmentShader:it.meshphong_frag},standard:{uniforms:fn([ge.common,ge.envmap,ge.aomap,ge.lightmap,ge.emissivemap,ge.bumpmap,ge.normalmap,ge.displacementmap,ge.roughnessmap,ge.metalnessmap,ge.fog,ge.lights,{emissive:{value:new Te(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:it.meshphysical_vert,fragmentShader:it.meshphysical_frag},toon:{uniforms:fn([ge.common,ge.aomap,ge.lightmap,ge.emissivemap,ge.bumpmap,ge.normalmap,ge.displacementmap,ge.gradientmap,ge.fog,ge.lights,{emissive:{value:new Te(0)}}]),vertexShader:it.meshtoon_vert,fragmentShader:it.meshtoon_frag},matcap:{uniforms:fn([ge.common,ge.bumpmap,ge.normalmap,ge.displacementmap,ge.fog,{matcap:{value:null}}]),vertexShader:it.meshmatcap_vert,fragmentShader:it.meshmatcap_frag},points:{uniforms:fn([ge.points,ge.fog]),vertexShader:it.points_vert,fragmentShader:it.points_frag},dashed:{uniforms:fn([ge.common,ge.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:it.linedashed_vert,fragmentShader:it.linedashed_frag},depth:{uniforms:fn([ge.common,ge.displacementmap]),vertexShader:it.depth_vert,fragmentShader:it.depth_frag},normal:{uniforms:fn([ge.common,ge.bumpmap,ge.normalmap,ge.displacementmap,{opacity:{value:1}}]),vertexShader:it.meshnormal_vert,fragmentShader:it.meshnormal_frag},sprite:{uniforms:fn([ge.sprite,ge.fog]),vertexShader:it.sprite_vert,fragmentShader:it.sprite_frag},background:{uniforms:{uvTransform:{value:new Ke},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:it.background_vert,fragmentShader:it.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ke}},vertexShader:it.backgroundCube_vert,fragmentShader:it.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:it.cube_vert,fragmentShader:it.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:it.equirect_vert,fragmentShader:it.equirect_frag},distanceRGBA:{uniforms:fn([ge.common,ge.displacementmap,{referencePosition:{value:new C},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:it.distanceRGBA_vert,fragmentShader:it.distanceRGBA_frag},shadow:{uniforms:fn([ge.lights,ge.fog,{color:{value:new Te(0)},opacity:{value:1}}]),vertexShader:it.shadow_vert,fragmentShader:it.shadow_frag}};gi.physical={uniforms:fn([gi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ke},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ke},clearcoatNormalScale:{value:new me(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ke},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ke},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ke},sheen:{value:0},sheenColor:{value:new Te(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ke},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ke},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ke},transmissionSamplerSize:{value:new me},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ke},attenuationDistance:{value:0},attenuationColor:{value:new Te(0)},specularColor:{value:new Te(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ke},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ke},anisotropyVector:{value:new me},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ke}}]),vertexShader:it.meshphysical_vert,fragmentShader:it.meshphysical_frag};var sc={r:0,b:0,g:0},Ns=new An,s2=new Qe;function r2(n,e,t,i,s,r,o){let a=new Te(0),l=r===!0?0:1,c,h,u=null,f=0,d=null;function g(y){let _=y.isScene===!0?y.background:null;return _&&_.isTexture&&(_=(y.backgroundBlurriness>0?t:e).get(_)),_}function x(y){let _=!1,T=g(y);T===null?p(a,l):T&&T.isColor&&(p(T,1),_=!0);let w=n.xr.getEnvironmentBlendMode();w==="additive"?i.buffers.color.setClear(0,0,0,1,o):w==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,o),(n.autoClear||_)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function m(y,_){let T=g(_);T&&(T.isCubeTexture||T.mapping===Do)?(h===void 0&&(h=new lt(new Bn(1,1,1),new jt({name:"BackgroundCubeMaterial",uniforms:Fs(gi.backgroundCube.uniforms),vertexShader:gi.backgroundCube.vertexShader,fragmentShader:gi.backgroundCube.fragmentShader,side:ln,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(w,A,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),Ns.copy(_.backgroundRotation),Ns.x*=-1,Ns.y*=-1,Ns.z*=-1,T.isCubeTexture&&T.isRenderTargetTexture===!1&&(Ns.y*=-1,Ns.z*=-1),h.material.uniforms.envMap.value=T,h.material.uniforms.flipEnvMap.value=T.isCubeTexture&&T.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=_.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(s2.makeRotationFromEuler(Ns)),h.material.toneMapped=dt.getTransfer(T.colorSpace)!==vt,(u!==T||f!==T.version||d!==n.toneMapping)&&(h.material.needsUpdate=!0,u=T,f=T.version,d=n.toneMapping),h.layers.enableAll(),y.unshift(h,h.geometry,h.material,0,0,null)):T&&T.isTexture&&(c===void 0&&(c=new lt(new on(2,2),new jt({name:"BackgroundMaterial",uniforms:Fs(gi.background.uniforms),vertexShader:gi.background.vertexShader,fragmentShader:gi.background.fragmentShader,side:Nn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=T,c.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,c.material.toneMapped=dt.getTransfer(T.colorSpace)!==vt,T.matrixAutoUpdate===!0&&T.updateMatrix(),c.material.uniforms.uvTransform.value.copy(T.matrix),(u!==T||f!==T.version||d!==n.toneMapping)&&(c.material.needsUpdate=!0,u=T,f=T.version,d=n.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null))}function p(y,_){y.getRGB(sc,Dh(n)),i.buffers.color.setClear(sc.r,sc.g,sc.b,_,o)}function v(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(y,_=1){a.set(y),l=_,p(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(y){l=y,p(a,l)},render:x,addToRenderList:m,dispose:v}}function o2(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=f(null),r=s,o=!1;function a(b,P,L,U,F){let z=!1,k=u(U,L,P);r!==k&&(r=k,c(r.object)),z=d(b,U,L,F),z&&g(b,U,L,F),F!==null&&e.update(F,n.ELEMENT_ARRAY_BUFFER),(z||o)&&(o=!1,_(b,P,L,U),F!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(F).buffer))}function l(){return n.createVertexArray()}function c(b){return n.bindVertexArray(b)}function h(b){return n.deleteVertexArray(b)}function u(b,P,L){let U=L.wireframe===!0,F=i[b.id];F===void 0&&(F={},i[b.id]=F);let z=F[P.id];z===void 0&&(z={},F[P.id]=z);let k=z[U];return k===void 0&&(k=f(l()),z[U]=k),k}function f(b){let P=[],L=[],U=[];for(let F=0;F<t;F++)P[F]=0,L[F]=0,U[F]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:L,attributeDivisors:U,object:b,attributes:{},index:null}}function d(b,P,L,U){let F=r.attributes,z=P.attributes,k=0,te=L.getAttributes();for(let V in te)if(te[V].location>=0){let fe=F[V],ve=z[V];if(ve===void 0&&(V==="instanceMatrix"&&b.instanceMatrix&&(ve=b.instanceMatrix),V==="instanceColor"&&b.instanceColor&&(ve=b.instanceColor)),fe===void 0||fe.attribute!==ve||ve&&fe.data!==ve.data)return!0;k++}return r.attributesNum!==k||r.index!==U}function g(b,P,L,U){let F={},z=P.attributes,k=0,te=L.getAttributes();for(let V in te)if(te[V].location>=0){let fe=z[V];fe===void 0&&(V==="instanceMatrix"&&b.instanceMatrix&&(fe=b.instanceMatrix),V==="instanceColor"&&b.instanceColor&&(fe=b.instanceColor));let ve={};ve.attribute=fe,fe&&fe.data&&(ve.data=fe.data),F[V]=ve,k++}r.attributes=F,r.attributesNum=k,r.index=U}function x(){let b=r.newAttributes;for(let P=0,L=b.length;P<L;P++)b[P]=0}function m(b){p(b,0)}function p(b,P){let L=r.newAttributes,U=r.enabledAttributes,F=r.attributeDivisors;L[b]=1,U[b]===0&&(n.enableVertexAttribArray(b),U[b]=1),F[b]!==P&&(n.vertexAttribDivisor(b,P),F[b]=P)}function v(){let b=r.newAttributes,P=r.enabledAttributes;for(let L=0,U=P.length;L<U;L++)P[L]!==b[L]&&(n.disableVertexAttribArray(L),P[L]=0)}function y(b,P,L,U,F,z,k){k===!0?n.vertexAttribIPointer(b,P,L,F,z):n.vertexAttribPointer(b,P,L,U,F,z)}function _(b,P,L,U){x();let F=U.attributes,z=L.getAttributes(),k=P.defaultAttributeValues;for(let te in z){let V=z[te];if(V.location>=0){let re=F[te];if(re===void 0&&(te==="instanceMatrix"&&b.instanceMatrix&&(re=b.instanceMatrix),te==="instanceColor"&&b.instanceColor&&(re=b.instanceColor)),re!==void 0){let fe=re.normalized,ve=re.itemSize,J=e.get(re);if(J===void 0)continue;let ce=J.buffer,ze=J.type,Ve=J.bytesPerElement,Z=ze===n.INT||ze===n.UNSIGNED_INT||re.gpuType===bl;if(re.isInterleavedBufferAttribute){let ee=re.data,xe=ee.stride,Xe=re.offset;if(ee.isInstancedInterleavedBuffer){for(let Ce=0;Ce<V.locationSize;Ce++)p(V.location+Ce,ee.meshPerAttribute);b.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=ee.meshPerAttribute*ee.count)}else for(let Ce=0;Ce<V.locationSize;Ce++)m(V.location+Ce);n.bindBuffer(n.ARRAY_BUFFER,ce);for(let Ce=0;Ce<V.locationSize;Ce++)y(V.location+Ce,ve/V.locationSize,ze,fe,xe*Ve,(Xe+ve/V.locationSize*Ce)*Ve,Z)}else{if(re.isInstancedBufferAttribute){for(let ee=0;ee<V.locationSize;ee++)p(V.location+ee,re.meshPerAttribute);b.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=re.meshPerAttribute*re.count)}else for(let ee=0;ee<V.locationSize;ee++)m(V.location+ee);n.bindBuffer(n.ARRAY_BUFFER,ce);for(let ee=0;ee<V.locationSize;ee++)y(V.location+ee,ve/V.locationSize,ze,fe,ve*Ve,ve/V.locationSize*ee*Ve,Z)}}else if(k!==void 0){let fe=k[te];if(fe!==void 0)switch(fe.length){case 2:n.vertexAttrib2fv(V.location,fe);break;case 3:n.vertexAttrib3fv(V.location,fe);break;case 4:n.vertexAttrib4fv(V.location,fe);break;default:n.vertexAttrib1fv(V.location,fe)}}}}v()}function T(){R();for(let b in i){let P=i[b];for(let L in P){let U=P[L];for(let F in U)h(U[F].object),delete U[F];delete P[L]}delete i[b]}}function w(b){if(i[b.id]===void 0)return;let P=i[b.id];for(let L in P){let U=P[L];for(let F in U)h(U[F].object),delete U[F];delete P[L]}delete i[b.id]}function A(b){for(let P in i){let L=i[P];if(L[b.id]===void 0)continue;let U=L[b.id];for(let F in U)h(U[F].object),delete U[F];delete L[b.id]}}function R(){M(),o=!0,r!==s&&(r=s,c(r.object))}function M(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:R,resetDefaultState:M,dispose:T,releaseStatesOfGeometry:w,releaseStatesOfProgram:A,initAttributes:x,enableAttribute:m,disableUnusedAttributes:v}}function a2(n,e,t){let i;function s(c){i=c}function r(c,h){n.drawArrays(i,c,h),t.update(h,i,1)}function o(c,h,u){u!==0&&(n.drawArraysInstanced(i,c,h,u),t.update(h,i,u))}function a(c,h,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,h,0,u);let d=0;for(let g=0;g<u;g++)d+=h[g];t.update(d,i,1)}function l(c,h,u,f){if(u===0)return;let d=e.get("WEBGL_multi_draw");if(d===null)for(let g=0;g<c.length;g++)o(c[g],h[g],f[g]);else{d.multiDrawArraysInstancedWEBGL(i,c,0,h,0,f,0,u);let g=0;for(let x=0;x<u;x++)g+=h[x]*f[x];t.update(g,i,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function l2(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let A=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(A){return!(A!==qn&&i.convert(A)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(A){let R=A===Cr&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(A!==ni&&i.convert(A)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==ii&&!R)}function l(A){if(A==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=t.logarithmicDepthBuffer===!0,f=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),p=n.getParameter(n.MAX_VERTEX_ATTRIBS),v=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),y=n.getParameter(n.MAX_VARYING_VECTORS),_=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),T=g>0,w=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:f,maxTextures:d,maxVertexTextures:g,maxTextureSize:x,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:_,vertexTextures:T,maxSamples:w}}function c2(n){let e=this,t=null,i=0,s=!1,r=!1,o=new Fn,a=new Ke,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||i!==0||s;return s=f,i=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){t=h(u,f,0)},this.setState=function(u,f,d){let g=u.clippingPlanes,x=u.clipIntersection,m=u.clipShadows,p=n.get(u);if(!s||g===null||g.length===0||r&&!m)r?h(null):c();else{let v=r?0:i,y=v*4,_=p.clippingState||null;l.value=_,_=h(g,f,y,d);for(let T=0;T!==y;++T)_[T]=t[T];p.clippingState=_,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(u,f,d,g){let x=u!==null?u.length:0,m=null;if(x!==0){if(m=l.value,g!==!0||m===null){let p=d+x*4,v=f.matrixWorldInverse;a.getNormalMatrix(v),(m===null||m.length<p)&&(m=new Float32Array(p));for(let y=0,_=d;y!==x;++y,_+=4)o.copy(u[y]).applyMatrix4(v,a),o.normal.toArray(m,_),m[_+3]=o.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=x,e.numIntersection=0,m}}function h2(n){let e=new WeakMap;function t(o,a){return a===vl?o.mapping=Ds:a===yl&&(o.mapping=Us),o}function i(o){if(o&&o.isTexture){let a=o.mapping;if(a===vl||a===yl)if(e.has(o)){let l=e.get(o).texture;return t(l,o.mapping)}else{let l=o.image;if(l&&l.height>0){let c=new Ha(l.height);return c.fromEquirectangularTexture(n,o),e.set(o,c),o.addEventListener("dispose",s),t(c.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let l=e.get(a);l!==void 0&&(e.delete(a),l.dispose())}function r(){e=new WeakMap}return{get:i,dispose:r}}var Lr=4,id=[.125,.215,.35,.446,.526,.582],ks=20,Oh=new Lo,sd=new Te,kh=null,zh=0,Vh=0,Hh=!1,Os=(1+Math.sqrt(5))/2,Pr=1/Os,rd=[new C(-Os,Pr,0),new C(Os,Pr,0),new C(-Pr,0,Os),new C(Pr,0,Os),new C(0,Os,-Pr),new C(0,Os,Pr),new C(-1,1,-1),new C(1,1,-1),new C(-1,1,1),new C(1,1,1)],u2=new C,ac=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,i=.1,s=100,r={}){let{size:o=256,position:a=u2}=r;kh=this._renderer.getRenderTarget(),zh=this._renderer.getActiveCubeFace(),Vh=this._renderer.getActiveMipmapLevel(),Hh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,i,s,l,a),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=ld(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=ad(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(kh,zh,Vh),this._renderer.xr.enabled=Hh,e.scissorTest=!1,rc(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Ds||e.mapping===Us?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),kh=this._renderer.getRenderTarget(),zh=this._renderer.getActiveCubeFace(),Vh=this._renderer.getActiveMipmapLevel(),Hh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:mn,minFilter:mn,generateMipmaps:!1,type:Cr,format:qn,colorSpace:As,depthBuffer:!1},s=od(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=od(e,t,i);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=f2(r)),this._blurMaterial=d2(r,e,t)}return s}_compileMaterial(e){let t=new lt(this._lodPlanes[0],e);this._renderer.compile(t,Oh)}_sceneToCubeUV(e,t,i,s,r){let l=new rn(90,1,t,i),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,f=u.autoClear,d=u.toneMapping;u.getClearColor(sd),u.toneMapping=Oi,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(s),u.clearDepth(),u.setRenderTarget(null));let x=new Di({name:"PMREM.Background",side:ln,depthWrite:!1,depthTest:!1}),m=new lt(new Bn,x),p=!1,v=e.background;v?v.isColor&&(x.color.copy(v),e.background=null,p=!0):(x.color.copy(sd),p=!0);for(let y=0;y<6;y++){let _=y%3;_===0?(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[y],r.y,r.z)):_===1?(l.up.set(0,0,c[y]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[y],r.z)):(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[y]));let T=this._cubeSize;rc(s,_*T,y>2?T:0,T,T),u.setRenderTarget(s),p&&u.render(m,l),u.render(e,l)}m.geometry.dispose(),m.material.dispose(),u.toneMapping=d,u.autoClear=f,e.background=v}_textureToCubeUV(e,t){let i=this._renderer,s=e.mapping===Ds||e.mapping===Us;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=ld()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=ad());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new lt(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=e;let l=this._cubeSize;rc(t,0,0,3*l,2*l),i.setRenderTarget(t),i.render(o,Oh)}_applyPMREM(e){let t=this._renderer,i=t.autoClear;t.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=rd[(s-r-1)%rd.length];this._blur(e,r-1,r,o,a)}t.autoClear=i}_blur(e,t,i,s,r){let o=this._pingPongRenderTarget;this._halfBlur(e,o,t,i,s,"latitudinal",r),this._halfBlur(o,e,i,i,s,"longitudinal",r)}_halfBlur(e,t,i,s,r,o,a){let l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new lt(this._lodPlanes[s],c),f=c.uniforms,d=this._sizeLods[i]-1,g=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*ks-1),x=r/g,m=isFinite(r)?1+Math.floor(h*x):ks;m>ks&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${ks}`);let p=[],v=0;for(let A=0;A<ks;++A){let R=A/x,M=Math.exp(-R*R/2);p.push(M),A===0?v+=M:A<m&&(v+=2*M)}for(let A=0;A<p.length;A++)p[A]=p[A]/v;f.envMap.value=e.texture,f.samples.value=m,f.weights.value=p,f.latitudinal.value=o==="latitudinal",a&&(f.poleAxis.value=a);let{_lodMax:y}=this;f.dTheta.value=g,f.mipInt.value=y-i;let _=this._sizeLods[s],T=3*_*(s>y-Lr?s-y+Lr:0),w=4*(this._cubeSize-_);rc(t,T,w,3*_,2*_),l.setRenderTarget(t),l.render(u,Oh)}};function f2(n){let e=[],t=[],i=[],s=n,r=n-Lr+1+id.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);t.push(a);let l=1/a;o>n-Lr?l=id[o-n+Lr-1]:o===0&&(l=0),i.push(l);let c=1/(a-2),h=-c,u=1+c,f=[h,h,u,h,u,u,h,h,u,u,h,u],d=6,g=6,x=3,m=2,p=1,v=new Float32Array(x*g*d),y=new Float32Array(m*g*d),_=new Float32Array(p*g*d);for(let w=0;w<d;w++){let A=w%3*2/3-1,R=w>2?0:-1,M=[A,R,0,A+2/3,R,0,A+2/3,R+1,0,A,R,0,A+2/3,R+1,0,A,R+1,0];v.set(M,x*g*w),y.set(f,m*g*w);let b=[w,w,w,w,w,w];_.set(b,p*g*w)}let T=new mt;T.setAttribute("position",new kt(v,x)),T.setAttribute("uv",new kt(y,m)),T.setAttribute("faceIndex",new kt(_,p)),e.push(T),s>Lr&&s--}return{lodPlanes:e,sizeLods:t,sigmas:i}}function od(n,e,t){let i=new ui(n,e,t);return i.texture.mapping=Do,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function rc(n,e,t,i,s){n.viewport.set(e,t,i,s),n.scissor.set(e,t,i,s)}function d2(n,e,t){let i=new Float32Array(ks),s=new C(0,1,0);return new jt({name:"SphericalGaussianBlur",defines:{n:ks,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:jh(),fragmentShader:`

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
		`,blending:Bi,depthTest:!1,depthWrite:!1})}function ad(){return new jt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:jh(),fragmentShader:`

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
		`,blending:Bi,depthTest:!1,depthWrite:!1})}function ld(){return new jt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:jh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Bi,depthTest:!1,depthWrite:!1})}function jh(){return`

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
	`}function p2(n){let e=new WeakMap,t=null;function i(a){if(a&&a.isTexture){let l=a.mapping,c=l===vl||l===yl,h=l===Ds||l===Us;if(c||h){let u=e.get(a),f=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==f)return t===null&&(t=new ac(n)),u=c?t.fromEquirectangular(a,u):t.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),u.texture;if(u!==void 0)return u.texture;{let d=a.image;return c&&d&&d.height>0||h&&d&&s(d)?(t===null&&(t=new ac(n)),u=c?t.fromEquirectangular(a):t.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),a.addEventListener("dispose",r),u.texture):null}}}return a}function s(a){let l=0,c=6;for(let h=0;h<c;h++)a[h]!==void 0&&l++;return l===c}function r(a){let l=a.target;l.removeEventListener("dispose",r);let c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:o}}function m2(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let s;switch(i){case"WEBGL_depth_texture":s=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=n.getExtension(i)}return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let s=t(i);return s===null&&yr("THREE.WebGLRenderer: "+i+" extension not supported."),s}}}function g2(n,e,t,i){let s={},r=new WeakMap;function o(u){let f=u.target;f.index!==null&&e.remove(f.index);for(let g in f.attributes)e.remove(f.attributes[g]);f.removeEventListener("dispose",o),delete s[f.id];let d=r.get(f);d&&(e.remove(d),r.delete(f)),i.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,t.memory.geometries--}function a(u,f){return s[f.id]===!0||(f.addEventListener("dispose",o),s[f.id]=!0,t.memory.geometries++),f}function l(u){let f=u.attributes;for(let d in f)e.update(f[d],n.ARRAY_BUFFER)}function c(u){let f=[],d=u.index,g=u.attributes.position,x=0;if(d!==null){let v=d.array;x=d.version;for(let y=0,_=v.length;y<_;y+=3){let T=v[y+0],w=v[y+1],A=v[y+2];f.push(T,w,w,A,A,T)}}else if(g!==void 0){let v=g.array;x=g.version;for(let y=0,_=v.length/3-1;y<_;y+=3){let T=y+0,w=y+1,A=y+2;f.push(T,w,w,A,A,T)}}else return;let m=new(Lh(f)?xo:go)(f,1);m.version=x;let p=r.get(u);p&&e.remove(p),r.set(u,m)}function h(u){let f=r.get(u);if(f){let d=u.index;d!==null&&f.version<d.version&&c(u)}else c(u);return r.get(u)}return{get:a,update:l,getWireframeAttribute:h}}function x2(n,e,t){let i;function s(f){i=f}let r,o;function a(f){r=f.type,o=f.bytesPerElement}function l(f,d){n.drawElements(i,d,r,f*o),t.update(d,i,1)}function c(f,d,g){g!==0&&(n.drawElementsInstanced(i,d,r,f*o,g),t.update(d,i,g))}function h(f,d,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,r,f,0,g);let m=0;for(let p=0;p<g;p++)m+=d[p];t.update(m,i,1)}function u(f,d,g,x){if(g===0)return;let m=e.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<f.length;p++)c(f[p]/o,d[p],x[p]);else{m.multiDrawElementsInstancedWEBGL(i,d,0,r,f,0,x,0,g);let p=0;for(let v=0;v<g;v++)p+=d[v]*x[v];t.update(p,i,1)}}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function _2(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(t.calls++,o){case n.TRIANGLES:t.triangles+=a*(r/3);break;case n.LINES:t.lines+=a*(r/2);break;case n.LINE_STRIP:t.lines+=a*(r-1);break;case n.LINE_LOOP:t.lines+=a*r;break;case n.POINTS:t.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function v2(n,e,t){let i=new WeakMap,s=new _t;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,f=i.get(a);if(f===void 0||f.count!==u){let M=function(){A.dispose(),i.delete(a),a.removeEventListener("dispose",M)};f!==void 0&&f.texture.dispose();let d=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],v=a.morphAttributes.color||[],y=0;d===!0&&(y=1),g===!0&&(y=2),x===!0&&(y=3);let _=a.attributes.position.count*y,T=1;_>e.maxTextureSize&&(T=Math.ceil(_/e.maxTextureSize),_=e.maxTextureSize);let w=new Float32Array(_*T*4*u),A=new po(w,_,T,u);A.type=ii,A.needsUpdate=!0;let R=y*4;for(let b=0;b<u;b++){let P=m[b],L=p[b],U=v[b],F=_*T*4*b;for(let z=0;z<P.count;z++){let k=z*R;d===!0&&(s.fromBufferAttribute(P,z),w[F+k+0]=s.x,w[F+k+1]=s.y,w[F+k+2]=s.z,w[F+k+3]=0),g===!0&&(s.fromBufferAttribute(L,z),w[F+k+4]=s.x,w[F+k+5]=s.y,w[F+k+6]=s.z,w[F+k+7]=0),x===!0&&(s.fromBufferAttribute(U,z),w[F+k+8]=s.x,w[F+k+9]=s.y,w[F+k+10]=s.z,w[F+k+11]=U.itemSize===4?s.w:1)}}f={count:u,texture:A,size:new me(_,T)},i.set(a,f),a.addEventListener("dispose",M)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",o.morphTexture,t);else{let d=0;for(let x=0;x<c.length;x++)d+=c[x];let g=a.morphTargetsRelative?1:1-d;l.getUniforms().setValue(n,"morphTargetBaseInfluence",g),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",f.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",f.size)}return{update:r}}function y2(n,e,t,i){let s=new WeakMap;function r(l){let c=i.render.frame,h=l.geometry,u=e.get(l,h);if(s.get(u)!==c&&(e.update(u),s.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),s.get(l)!==c&&(t.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,n.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let f=l.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return u}function o(){s=new WeakMap}function a(l){let c=l.target;c.removeEventListener("dispose",a),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:o}}var Ad=new gn,cd=new So(1,1),Cd=new po,Rd=new ka,Id=new vo,hd=[],ud=[],fd=new Float32Array(16),dd=new Float32Array(9),pd=new Float32Array(4);function Ur(n,e,t){let i=n[0];if(i<=0||i>0)return n;let s=e*t,r=hd[s];if(r===void 0&&(r=new Float32Array(s),hd[s]=r),e!==0){i.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,n[o].toArray(r,a)}return r}function en(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function tn(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function cc(n,e){let t=ud[e];t===void 0&&(t=new Int32Array(e),ud[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function M2(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function b2(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(en(t,e))return;n.uniform2fv(this.addr,e),tn(t,e)}}function S2(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(en(t,e))return;n.uniform3fv(this.addr,e),tn(t,e)}}function w2(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(en(t,e))return;n.uniform4fv(this.addr,e),tn(t,e)}}function T2(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(en(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),tn(t,e)}else{if(en(t,i))return;pd.set(i),n.uniformMatrix2fv(this.addr,!1,pd),tn(t,i)}}function E2(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(en(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),tn(t,e)}else{if(en(t,i))return;dd.set(i),n.uniformMatrix3fv(this.addr,!1,dd),tn(t,i)}}function A2(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(en(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),tn(t,e)}else{if(en(t,i))return;fd.set(i),n.uniformMatrix4fv(this.addr,!1,fd),tn(t,i)}}function C2(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function R2(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(en(t,e))return;n.uniform2iv(this.addr,e),tn(t,e)}}function I2(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(en(t,e))return;n.uniform3iv(this.addr,e),tn(t,e)}}function P2(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(en(t,e))return;n.uniform4iv(this.addr,e),tn(t,e)}}function L2(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function D2(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(en(t,e))return;n.uniform2uiv(this.addr,e),tn(t,e)}}function U2(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(en(t,e))return;n.uniform3uiv(this.addr,e),tn(t,e)}}function F2(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(en(t,e))return;n.uniform4uiv(this.addr,e),tn(t,e)}}function N2(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?(cd.compareFunction=Rh,r=cd):r=Ad,t.setTexture2D(e||r,s)}function B2(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||Rd,s)}function O2(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTextureCube(e||Id,s)}function k2(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||Cd,s)}function z2(n){switch(n){case 5126:return M2;case 35664:return b2;case 35665:return S2;case 35666:return w2;case 35674:return T2;case 35675:return E2;case 35676:return A2;case 5124:case 35670:return C2;case 35667:case 35671:return R2;case 35668:case 35672:return I2;case 35669:case 35673:return P2;case 5125:return L2;case 36294:return D2;case 36295:return U2;case 36296:return F2;case 35678:case 36198:case 36298:case 36306:case 35682:return N2;case 35679:case 36299:case 36307:return B2;case 35680:case 36300:case 36308:case 36293:return O2;case 36289:case 36303:case 36311:case 36292:return k2}}function V2(n,e){n.uniform1fv(this.addr,e)}function H2(n,e){let t=Ur(e,this.size,2);n.uniform2fv(this.addr,t)}function G2(n,e){let t=Ur(e,this.size,3);n.uniform3fv(this.addr,t)}function W2(n,e){let t=Ur(e,this.size,4);n.uniform4fv(this.addr,t)}function X2(n,e){let t=Ur(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function q2(n,e){let t=Ur(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function Y2(n,e){let t=Ur(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function Z2(n,e){n.uniform1iv(this.addr,e)}function J2(n,e){n.uniform2iv(this.addr,e)}function K2(n,e){n.uniform3iv(this.addr,e)}function $2(n,e){n.uniform4iv(this.addr,e)}function j2(n,e){n.uniform1uiv(this.addr,e)}function Q2(n,e){n.uniform2uiv(this.addr,e)}function ex(n,e){n.uniform3uiv(this.addr,e)}function tx(n,e){n.uniform4uiv(this.addr,e)}function nx(n,e,t){let i=this.cache,s=e.length,r=cc(t,s);en(i,r)||(n.uniform1iv(this.addr,r),tn(i,r));for(let o=0;o!==s;++o)t.setTexture2D(e[o]||Ad,r[o])}function ix(n,e,t){let i=this.cache,s=e.length,r=cc(t,s);en(i,r)||(n.uniform1iv(this.addr,r),tn(i,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||Rd,r[o])}function sx(n,e,t){let i=this.cache,s=e.length,r=cc(t,s);en(i,r)||(n.uniform1iv(this.addr,r),tn(i,r));for(let o=0;o!==s;++o)t.setTextureCube(e[o]||Id,r[o])}function rx(n,e,t){let i=this.cache,s=e.length,r=cc(t,s);en(i,r)||(n.uniform1iv(this.addr,r),tn(i,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||Cd,r[o])}function ox(n){switch(n){case 5126:return V2;case 35664:return H2;case 35665:return G2;case 35666:return W2;case 35674:return X2;case 35675:return q2;case 35676:return Y2;case 5124:case 35670:return Z2;case 35667:case 35671:return J2;case 35668:case 35672:return K2;case 35669:case 35673:return $2;case 5125:return j2;case 36294:return Q2;case 36295:return ex;case 36296:return tx;case 35678:case 36198:case 36298:case 36306:case 35682:return nx;case 35679:case 36299:case 36307:return ix;case 35680:case 36300:case 36308:case 36293:return sx;case 36289:case 36303:case 36311:case 36292:return rx}}var Wh=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=z2(t.type)}},Xh=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=ox(t.type)}},qh=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],i)}}},Gh=/(\w+)(\])?(\[|\.)?/g;function md(n,e){n.seq.push(e),n.map[e.id]=e}function ax(n,e,t){let i=n.name,s=i.length;for(Gh.lastIndex=0;;){let r=Gh.exec(i),o=Gh.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){md(t,c===void 0?new Wh(a,n,e):new Xh(a,n,e));break}else{let u=t.map[a];u===void 0&&(u=new qh(a),md(t,u)),t=u}}}var Dr=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){let r=e.getActiveUniform(t,s),o=e.getUniformLocation(t,r.name);ax(r,o,this)}}setValue(e,t,i,s){let r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){let s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],l=i[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,s)}}static seqWithValue(e,t){let i=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&i.push(o)}return i}};function gd(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var lx=37297,cx=0;function hx(n,e){let t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;i.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return i.join(`
`)}var xd=new Ke;function ux(n){dt._getMatrix(xd,dt.workingColorSpace,n);let e=`mat3( ${xd.elements.map(t=>t.toFixed(4))} )`;switch(dt.getTransfer(n)){case ho:return[e,"LinearTransferOETF"];case vt:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function _d(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+hx(n.getShaderSource(e),a)}else return r}function fx(n,e){let t=ux(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function dx(n,e){let t;switch(e){case Df:t="Linear";break;case Uf:t="Reinhard";break;case Ff:t="Cineon";break;case Nf:t="ACESFilmic";break;case Of:t="AgX";break;case kf:t="Neutral";break;case Bf:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var oc=new C;function px(){dt.getLuminanceCoefficients(oc);let n=oc.x.toFixed(4),e=oc.y.toFixed(4),t=oc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function mx(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ko).join(`
`)}function gx(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function xx(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(e,s),o=r.name,a=1;r.type===n.FLOAT_MAT2&&(a=2),r.type===n.FLOAT_MAT3&&(a=3),r.type===n.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:n.getAttribLocation(e,o),locationSize:a}}return t}function ko(n){return n!==""}function vd(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function yd(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var _x=/^[ \t]*#include +<([\w\d./]+)>/gm;function Yh(n){return n.replace(_x,yx)}var vx=new Map;function yx(n,e){let t=it[e];if(t===void 0){let i=vx.get(e);if(i!==void 0)t=it[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("Can not resolve #include <"+e+">")}return Yh(t)}var Mx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Md(n){return n.replace(Mx,bx)}function bx(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function bd(n){let e=`precision ${n.precision} float;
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
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function Sx(n){let e="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===_h?e="SHADOWMAP_TYPE_PCF":n.shadowMapType===hl?e="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===pi&&(e="SHADOWMAP_TYPE_VSM"),e}function wx(n){let e="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case Ds:case Us:e="ENVMAP_TYPE_CUBE";break;case Do:e="ENVMAP_TYPE_CUBE_UV";break}return e}function Tx(n){let e="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case Us:e="ENVMAP_MODE_REFRACTION";break}return e}function Ex(n){let e="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case _l:e="ENVMAP_BLENDING_MULTIPLY";break;case Pf:e="ENVMAP_BLENDING_MIX";break;case Lf:e="ENVMAP_BLENDING_ADD";break}return e}function Ax(n){let e=n.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function Cx(n,e,t,i){let s=n.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,l=Sx(t),c=wx(t),h=Tx(t),u=Ex(t),f=Ax(t),d=mx(t),g=gx(r),x=s.createProgram(),m,p,v=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(ko).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(ko).join(`
`),p.length>0&&(p+=`
`)):(m=[bd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ko).join(`
`),p=[bd(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Oi?"#define TONE_MAPPING":"",t.toneMapping!==Oi?it.tonemapping_pars_fragment:"",t.toneMapping!==Oi?dx("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",it.colorspace_pars_fragment,fx("linearToOutputTexel",t.outputColorSpace),px(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ko).join(`
`)),o=Yh(o),o=vd(o,t),o=yd(o,t),a=Yh(a),a=vd(a,t),a=yd(a,t),o=Md(o),a=Md(a),t.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,m=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",t.glslVersion===Ih?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Ih?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let y=v+m+o,_=v+p+a,T=gd(s,s.VERTEX_SHADER,y),w=gd(s,s.FRAGMENT_SHADER,_);s.attachShader(x,T),s.attachShader(x,w),t.index0AttributeName!==void 0?s.bindAttribLocation(x,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function A(P){if(n.debug.checkShaderErrors){let L=s.getProgramInfoLog(x)||"",U=s.getShaderInfoLog(T)||"",F=s.getShaderInfoLog(w)||"",z=L.trim(),k=U.trim(),te=F.trim(),V=!0,re=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(V=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,x,T,w);else{let fe=_d(s,T,"vertex"),ve=_d(s,w,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+z+`
`+fe+`
`+ve)}else z!==""?console.warn("THREE.WebGLProgram: Program Info Log:",z):(k===""||te==="")&&(re=!1);re&&(P.diagnostics={runnable:V,programLog:z,vertexShader:{log:k,prefix:m},fragmentShader:{log:te,prefix:p}})}s.deleteShader(T),s.deleteShader(w),R=new Dr(s,x),M=xx(s,x)}let R;this.getUniforms=function(){return R===void 0&&A(this),R};let M;this.getAttributes=function(){return M===void 0&&A(this),M};let b=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return b===!1&&(b=s.getProgramParameter(x,lx)),b},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=cx++,this.cacheKey=e,this.usedTimes=1,this.program=x,this.vertexShader=T,this.fragmentShader=w,this}var Rx=0,Zh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,i=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(i),o=this._getShaderCacheForMaterial(e);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new Jh(e),t.set(e,i)),i}},Jh=class{constructor(e){this.id=Rx++,this.code=e,this.usedTimes=0}};function Ix(n,e,t,i,s,r,o){let a=new mo,l=new Zh,c=new Set,h=[],u=s.logarithmicDepthBuffer,f=s.vertexTextures,d=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(M){return c.add(M),M===0?"uv":`uv${M}`}function m(M,b,P,L,U){let F=L.fog,z=U.geometry,k=M.isMeshStandardMaterial?L.environment:null,te=(M.isMeshStandardMaterial?t:e).get(M.envMap||k),V=te&&te.mapping===Do?te.image.height:null,re=g[M.type];M.precision!==null&&(d=s.getMaxPrecision(M.precision),d!==M.precision&&console.warn("THREE.WebGLProgram.getParameters:",M.precision,"not supported, using",d,"instead."));let fe=z.morphAttributes.position||z.morphAttributes.normal||z.morphAttributes.color,ve=fe!==void 0?fe.length:0,J=0;z.morphAttributes.position!==void 0&&(J=1),z.morphAttributes.normal!==void 0&&(J=2),z.morphAttributes.color!==void 0&&(J=3);let ce,ze,Ve,Z;if(re){let gt=gi[re];ce=gt.vertexShader,ze=gt.fragmentShader}else ce=M.vertexShader,ze=M.fragmentShader,l.update(M),Ve=l.getVertexShaderID(M),Z=l.getFragmentShaderID(M);let ee=n.getRenderTarget(),xe=n.state.buffers.depth.getReversed(),Xe=U.isInstancedMesh===!0,Ce=U.isBatchedMesh===!0,rt=!!M.map,Mt=!!M.matcap,D=!!te,Pt=!!M.aoMap,we=!!M.lightMap,Re=!!M.bumpMap,be=!!M.normalMap,wt=!!M.displacementMap,Pe=!!M.emissiveMap,nt=!!M.metalnessMap,nn=!!M.roughnessMap,qt=M.anisotropy>0,I=M.clearcoat>0,S=M.dispersion>0,H=M.iridescence>0,$=M.sheen>0,se=M.transmission>0,K=qt&&!!M.anisotropyMap,ke=I&&!!M.clearcoatMap,de=I&&!!M.clearcoatNormalMap,Ue=I&&!!M.clearcoatRoughnessMap,Fe=H&&!!M.iridescenceMap,he=H&&!!M.iridescenceThicknessMap,Me=$&&!!M.sheenColorMap,Ye=$&&!!M.sheenRoughnessMap,Ne=!!M.specularMap,_e=!!M.specularColorMap,tt=!!M.specularIntensityMap,N=se&&!!M.transmissionMap,ue=se&&!!M.thicknessMap,pe=!!M.gradientMap,Ie=!!M.alphaMap,oe=M.alphaTest>0,ne=!!M.alphaHash,De=!!M.extensions,je=Oi;M.toneMapped&&(ee===null||ee.isXRRenderTarget===!0)&&(je=n.toneMapping);let Lt={shaderID:re,shaderType:M.type,shaderName:M.name,vertexShader:ce,fragmentShader:ze,defines:M.defines,customVertexShaderID:Ve,customFragmentShaderID:Z,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:d,batching:Ce,batchingColor:Ce&&U._colorsTexture!==null,instancing:Xe,instancingColor:Xe&&U.instanceColor!==null,instancingMorph:Xe&&U.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:ee===null?n.outputColorSpace:ee.isXRRenderTarget===!0?ee.texture.colorSpace:As,alphaToCoverage:!!M.alphaToCoverage,map:rt,matcap:Mt,envMap:D,envMapMode:D&&te.mapping,envMapCubeUVHeight:V,aoMap:Pt,lightMap:we,bumpMap:Re,normalMap:be,displacementMap:f&&wt,emissiveMap:Pe,normalMapObjectSpace:be&&M.normalMapType===Gf,normalMapTangentSpace:be&&M.normalMapType===ic,metalnessMap:nt,roughnessMap:nn,anisotropy:qt,anisotropyMap:K,clearcoat:I,clearcoatMap:ke,clearcoatNormalMap:de,clearcoatRoughnessMap:Ue,dispersion:S,iridescence:H,iridescenceMap:Fe,iridescenceThicknessMap:he,sheen:$,sheenColorMap:Me,sheenRoughnessMap:Ye,specularMap:Ne,specularColorMap:_e,specularIntensityMap:tt,transmission:se,transmissionMap:N,thicknessMap:ue,gradientMap:pe,opaque:M.transparent===!1&&M.blending===Ts&&M.alphaToCoverage===!1,alphaMap:Ie,alphaTest:oe,alphaHash:ne,combine:M.combine,mapUv:rt&&x(M.map.channel),aoMapUv:Pt&&x(M.aoMap.channel),lightMapUv:we&&x(M.lightMap.channel),bumpMapUv:Re&&x(M.bumpMap.channel),normalMapUv:be&&x(M.normalMap.channel),displacementMapUv:wt&&x(M.displacementMap.channel),emissiveMapUv:Pe&&x(M.emissiveMap.channel),metalnessMapUv:nt&&x(M.metalnessMap.channel),roughnessMapUv:nn&&x(M.roughnessMap.channel),anisotropyMapUv:K&&x(M.anisotropyMap.channel),clearcoatMapUv:ke&&x(M.clearcoatMap.channel),clearcoatNormalMapUv:de&&x(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ue&&x(M.clearcoatRoughnessMap.channel),iridescenceMapUv:Fe&&x(M.iridescenceMap.channel),iridescenceThicknessMapUv:he&&x(M.iridescenceThicknessMap.channel),sheenColorMapUv:Me&&x(M.sheenColorMap.channel),sheenRoughnessMapUv:Ye&&x(M.sheenRoughnessMap.channel),specularMapUv:Ne&&x(M.specularMap.channel),specularColorMapUv:_e&&x(M.specularColorMap.channel),specularIntensityMapUv:tt&&x(M.specularIntensityMap.channel),transmissionMapUv:N&&x(M.transmissionMap.channel),thicknessMapUv:ue&&x(M.thicknessMap.channel),alphaMapUv:Ie&&x(M.alphaMap.channel),vertexTangents:!!z.attributes.tangent&&(be||qt),vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!z.attributes.color&&z.attributes.color.itemSize===4,pointsUvs:U.isPoints===!0&&!!z.attributes.uv&&(rt||Ie),fog:!!F,useFog:M.fog===!0,fogExp2:!!F&&F.isFogExp2,flatShading:M.flatShading===!0&&M.wireframe===!1,sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:xe,skinning:U.isSkinnedMesh===!0,morphTargets:z.morphAttributes.position!==void 0,morphNormals:z.morphAttributes.normal!==void 0,morphColors:z.morphAttributes.color!==void 0,morphTargetsCount:ve,morphTextureStride:J,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:M.dithering,shadowMapEnabled:n.shadowMap.enabled&&P.length>0,shadowMapType:n.shadowMap.type,toneMapping:je,decodeVideoTexture:rt&&M.map.isVideoTexture===!0&&dt.getTransfer(M.map.colorSpace)===vt,decodeVideoTextureEmissive:Pe&&M.emissiveMap.isVideoTexture===!0&&dt.getTransfer(M.emissiveMap.colorSpace)===vt,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===an,flipSided:M.side===ln,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:De&&M.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(De&&M.extensions.multiDraw===!0||Ce)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return Lt.vertexUv1s=c.has(1),Lt.vertexUv2s=c.has(2),Lt.vertexUv3s=c.has(3),c.clear(),Lt}function p(M){let b=[];if(M.shaderID?b.push(M.shaderID):(b.push(M.customVertexShaderID),b.push(M.customFragmentShaderID)),M.defines!==void 0)for(let P in M.defines)b.push(P),b.push(M.defines[P]);return M.isRawShaderMaterial===!1&&(v(b,M),y(b,M),b.push(n.outputColorSpace)),b.push(M.customProgramCacheKey),b.join()}function v(M,b){M.push(b.precision),M.push(b.outputColorSpace),M.push(b.envMapMode),M.push(b.envMapCubeUVHeight),M.push(b.mapUv),M.push(b.alphaMapUv),M.push(b.lightMapUv),M.push(b.aoMapUv),M.push(b.bumpMapUv),M.push(b.normalMapUv),M.push(b.displacementMapUv),M.push(b.emissiveMapUv),M.push(b.metalnessMapUv),M.push(b.roughnessMapUv),M.push(b.anisotropyMapUv),M.push(b.clearcoatMapUv),M.push(b.clearcoatNormalMapUv),M.push(b.clearcoatRoughnessMapUv),M.push(b.iridescenceMapUv),M.push(b.iridescenceThicknessMapUv),M.push(b.sheenColorMapUv),M.push(b.sheenRoughnessMapUv),M.push(b.specularMapUv),M.push(b.specularColorMapUv),M.push(b.specularIntensityMapUv),M.push(b.transmissionMapUv),M.push(b.thicknessMapUv),M.push(b.combine),M.push(b.fogExp2),M.push(b.sizeAttenuation),M.push(b.morphTargetsCount),M.push(b.morphAttributeCount),M.push(b.numDirLights),M.push(b.numPointLights),M.push(b.numSpotLights),M.push(b.numSpotLightMaps),M.push(b.numHemiLights),M.push(b.numRectAreaLights),M.push(b.numDirLightShadows),M.push(b.numPointLightShadows),M.push(b.numSpotLightShadows),M.push(b.numSpotLightShadowsWithMaps),M.push(b.numLightProbes),M.push(b.shadowMapType),M.push(b.toneMapping),M.push(b.numClippingPlanes),M.push(b.numClipIntersection),M.push(b.depthPacking)}function y(M,b){a.disableAll(),b.supportsVertexTextures&&a.enable(0),b.instancing&&a.enable(1),b.instancingColor&&a.enable(2),b.instancingMorph&&a.enable(3),b.matcap&&a.enable(4),b.envMap&&a.enable(5),b.normalMapObjectSpace&&a.enable(6),b.normalMapTangentSpace&&a.enable(7),b.clearcoat&&a.enable(8),b.iridescence&&a.enable(9),b.alphaTest&&a.enable(10),b.vertexColors&&a.enable(11),b.vertexAlphas&&a.enable(12),b.vertexUv1s&&a.enable(13),b.vertexUv2s&&a.enable(14),b.vertexUv3s&&a.enable(15),b.vertexTangents&&a.enable(16),b.anisotropy&&a.enable(17),b.alphaHash&&a.enable(18),b.batching&&a.enable(19),b.dispersion&&a.enable(20),b.batchingColor&&a.enable(21),b.gradientMap&&a.enable(22),M.push(a.mask),a.disableAll(),b.fog&&a.enable(0),b.useFog&&a.enable(1),b.flatShading&&a.enable(2),b.logarithmicDepthBuffer&&a.enable(3),b.reversedDepthBuffer&&a.enable(4),b.skinning&&a.enable(5),b.morphTargets&&a.enable(6),b.morphNormals&&a.enable(7),b.morphColors&&a.enable(8),b.premultipliedAlpha&&a.enable(9),b.shadowMapEnabled&&a.enable(10),b.doubleSided&&a.enable(11),b.flipSided&&a.enable(12),b.useDepthPacking&&a.enable(13),b.dithering&&a.enable(14),b.transmission&&a.enable(15),b.sheen&&a.enable(16),b.opaque&&a.enable(17),b.pointsUvs&&a.enable(18),b.decodeVideoTexture&&a.enable(19),b.decodeVideoTextureEmissive&&a.enable(20),b.alphaToCoverage&&a.enable(21),M.push(a.mask)}function _(M){let b=g[M.type],P;if(b){let L=gi[b];P=ed.clone(L.uniforms)}else P=M.uniforms;return P}function T(M,b){let P;for(let L=0,U=h.length;L<U;L++){let F=h[L];if(F.cacheKey===b){P=F,++P.usedTimes;break}}return P===void 0&&(P=new Cx(n,b,M,r),h.push(P)),P}function w(M){if(--M.usedTimes===0){let b=h.indexOf(M);h[b]=h[h.length-1],h.pop(),M.destroy()}}function A(M){l.remove(M)}function R(){l.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:_,acquireProgram:T,releaseProgram:w,releaseShaderCache:A,programs:h,dispose:R}}function Px(){let n=new WeakMap;function e(o){return n.has(o)}function t(o){let a=n.get(o);return a===void 0&&(a={},n.set(o,a)),a}function i(o){n.delete(o)}function s(o,a,l){n.get(o)[a]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function Lx(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.z!==e.z?n.z-e.z:n.id-e.id}function Sd(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function wd(){let n=[],e=0,t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function o(u,f,d,g,x,m){let p=n[e];return p===void 0?(p={id:u.id,object:u,geometry:f,material:d,groupOrder:g,renderOrder:u.renderOrder,z:x,group:m},n[e]=p):(p.id=u.id,p.object=u,p.geometry=f,p.material=d,p.groupOrder=g,p.renderOrder=u.renderOrder,p.z=x,p.group=m),e++,p}function a(u,f,d,g,x,m){let p=o(u,f,d,g,x,m);d.transmission>0?i.push(p):d.transparent===!0?s.push(p):t.push(p)}function l(u,f,d,g,x,m){let p=o(u,f,d,g,x,m);d.transmission>0?i.unshift(p):d.transparent===!0?s.unshift(p):t.unshift(p)}function c(u,f){t.length>1&&t.sort(u||Lx),i.length>1&&i.sort(f||Sd),s.length>1&&s.sort(f||Sd)}function h(){for(let u=e,f=n.length;u<f;u++){let d=n[u];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:a,unshift:l,finish:h,sort:c}}function Dx(){let n=new WeakMap;function e(i,s){let r=n.get(i),o;return r===void 0?(o=new wd,n.set(i,[o])):s>=r.length?(o=new wd,r.push(o)):o=r[s],o}function t(){n=new WeakMap}return{get:e,dispose:t}}function Ux(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new C,color:new Te};break;case"SpotLight":t={position:new C,direction:new C,color:new Te,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new C,color:new Te,distance:0,decay:0};break;case"HemisphereLight":t={direction:new C,skyColor:new Te,groundColor:new Te};break;case"RectAreaLight":t={color:new Te,position:new C,halfWidth:new C,halfHeight:new C};break}return n[e.id]=t,t}}}function Fx(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new me};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new me};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new me,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var Nx=0;function Bx(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function Ox(n){let e=new Ux,t=Fx(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new C);let s=new C,r=new Qe,o=new Qe;function a(c){let h=0,u=0,f=0;for(let M=0;M<9;M++)i.probe[M].set(0,0,0);let d=0,g=0,x=0,m=0,p=0,v=0,y=0,_=0,T=0,w=0,A=0;c.sort(Bx);for(let M=0,b=c.length;M<b;M++){let P=c[M],L=P.color,U=P.intensity,F=P.distance,z=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)h+=L.r*U,u+=L.g*U,f+=L.b*U;else if(P.isLightProbe){for(let k=0;k<9;k++)i.probe[k].addScaledVector(P.sh.coefficients[k],U);A++}else if(P.isDirectionalLight){let k=e.get(P);if(k.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let te=P.shadow,V=t.get(P);V.shadowIntensity=te.intensity,V.shadowBias=te.bias,V.shadowNormalBias=te.normalBias,V.shadowRadius=te.radius,V.shadowMapSize=te.mapSize,i.directionalShadow[d]=V,i.directionalShadowMap[d]=z,i.directionalShadowMatrix[d]=P.shadow.matrix,v++}i.directional[d]=k,d++}else if(P.isSpotLight){let k=e.get(P);k.position.setFromMatrixPosition(P.matrixWorld),k.color.copy(L).multiplyScalar(U),k.distance=F,k.coneCos=Math.cos(P.angle),k.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),k.decay=P.decay,i.spot[x]=k;let te=P.shadow;if(P.map&&(i.spotLightMap[T]=P.map,T++,te.updateMatrices(P),P.castShadow&&w++),i.spotLightMatrix[x]=te.matrix,P.castShadow){let V=t.get(P);V.shadowIntensity=te.intensity,V.shadowBias=te.bias,V.shadowNormalBias=te.normalBias,V.shadowRadius=te.radius,V.shadowMapSize=te.mapSize,i.spotShadow[x]=V,i.spotShadowMap[x]=z,_++}x++}else if(P.isRectAreaLight){let k=e.get(P);k.color.copy(L).multiplyScalar(U),k.halfWidth.set(P.width*.5,0,0),k.halfHeight.set(0,P.height*.5,0),i.rectArea[m]=k,m++}else if(P.isPointLight){let k=e.get(P);if(k.color.copy(P.color).multiplyScalar(P.intensity),k.distance=P.distance,k.decay=P.decay,P.castShadow){let te=P.shadow,V=t.get(P);V.shadowIntensity=te.intensity,V.shadowBias=te.bias,V.shadowNormalBias=te.normalBias,V.shadowRadius=te.radius,V.shadowMapSize=te.mapSize,V.shadowCameraNear=te.camera.near,V.shadowCameraFar=te.camera.far,i.pointShadow[g]=V,i.pointShadowMap[g]=z,i.pointShadowMatrix[g]=P.shadow.matrix,y++}i.point[g]=k,g++}else if(P.isHemisphereLight){let k=e.get(P);k.skyColor.copy(P.color).multiplyScalar(U),k.groundColor.copy(P.groundColor).multiplyScalar(U),i.hemi[p]=k,p++}}m>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=ge.LTC_FLOAT_1,i.rectAreaLTC2=ge.LTC_FLOAT_2):(i.rectAreaLTC1=ge.LTC_HALF_1,i.rectAreaLTC2=ge.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=f;let R=i.hash;(R.directionalLength!==d||R.pointLength!==g||R.spotLength!==x||R.rectAreaLength!==m||R.hemiLength!==p||R.numDirectionalShadows!==v||R.numPointShadows!==y||R.numSpotShadows!==_||R.numSpotMaps!==T||R.numLightProbes!==A)&&(i.directional.length=d,i.spot.length=x,i.rectArea.length=m,i.point.length=g,i.hemi.length=p,i.directionalShadow.length=v,i.directionalShadowMap.length=v,i.pointShadow.length=y,i.pointShadowMap.length=y,i.spotShadow.length=_,i.spotShadowMap.length=_,i.directionalShadowMatrix.length=v,i.pointShadowMatrix.length=y,i.spotLightMatrix.length=_+T-w,i.spotLightMap.length=T,i.numSpotLightShadowsWithMaps=w,i.numLightProbes=A,R.directionalLength=d,R.pointLength=g,R.spotLength=x,R.rectAreaLength=m,R.hemiLength=p,R.numDirectionalShadows=v,R.numPointShadows=y,R.numSpotShadows=_,R.numSpotMaps=T,R.numLightProbes=A,i.version=Nx++)}function l(c,h){let u=0,f=0,d=0,g=0,x=0,m=h.matrixWorldInverse;for(let p=0,v=c.length;p<v;p++){let y=c[p];if(y.isDirectionalLight){let _=i.directional[u];_.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),_.direction.sub(s),_.direction.transformDirection(m),u++}else if(y.isSpotLight){let _=i.spot[d];_.position.setFromMatrixPosition(y.matrixWorld),_.position.applyMatrix4(m),_.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),_.direction.sub(s),_.direction.transformDirection(m),d++}else if(y.isRectAreaLight){let _=i.rectArea[g];_.position.setFromMatrixPosition(y.matrixWorld),_.position.applyMatrix4(m),o.identity(),r.copy(y.matrixWorld),r.premultiply(m),o.extractRotation(r),_.halfWidth.set(y.width*.5,0,0),_.halfHeight.set(0,y.height*.5,0),_.halfWidth.applyMatrix4(o),_.halfHeight.applyMatrix4(o),g++}else if(y.isPointLight){let _=i.point[f];_.position.setFromMatrixPosition(y.matrixWorld),_.position.applyMatrix4(m),f++}else if(y.isHemisphereLight){let _=i.hemi[x];_.direction.setFromMatrixPosition(y.matrixWorld),_.direction.transformDirection(m),x++}}}return{setup:a,setupView:l,state:i}}function Td(n){let e=new Ox(n),t=[],i=[];function s(h){c.camera=h,t.length=0,i.length=0}function r(h){t.push(h)}function o(h){i.push(h)}function a(){e.setup(t)}function l(h){e.setupView(t,h)}let c={lightsArray:t,shadowsArray:i,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:a,setupLightsView:l,pushLight:r,pushShadow:o}}function kx(n){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new Td(n),e.set(s,[a])):r>=o.length?(a=new Td(n),o.push(a)):a=o[r],a}function i(){e=new WeakMap}return{get:t,dispose:i}}var zx=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Vx=`uniform sampler2D shadow_pass;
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
}`;function Hx(n,e,t){let i=new is,s=new me,r=new me,o=new _t,a=new ja({depthPacking:Hf}),l=new Qa,c={},h=t.maxTextureSize,u={[Nn]:ln,[ln]:Nn,[an]:an},f=new jt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new me},radius:{value:4}},vertexShader:zx,fragmentShader:Vx}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let g=new mt;g.setAttribute("position",new kt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new lt(g,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=_h;let p=this.type;this.render=function(w,A,R){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||w.length===0)return;let M=n.getRenderTarget(),b=n.getActiveCubeFace(),P=n.getActiveMipmapLevel(),L=n.state;L.setBlending(Bi),L.buffers.depth.getReversed()===!0?L.buffers.color.setClear(0,0,0,0):L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);let U=p!==pi&&this.type===pi,F=p===pi&&this.type!==pi;for(let z=0,k=w.length;z<k;z++){let te=w[z],V=te.shadow;if(V===void 0){console.warn("THREE.WebGLShadowMap:",te,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);let re=V.getFrameExtents();if(s.multiply(re),r.copy(V.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/re.x),s.x=r.x*re.x,V.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/re.y),s.y=r.y*re.y,V.mapSize.y=r.y)),V.map===null||U===!0||F===!0){let ve=this.type!==pi?{minFilter:Tn,magFilter:Tn}:{};V.map!==null&&V.map.dispose(),V.map=new ui(s.x,s.y,ve),V.map.texture.name=te.name+".shadowMap",V.camera.updateProjectionMatrix()}n.setRenderTarget(V.map),n.clear();let fe=V.getViewportCount();for(let ve=0;ve<fe;ve++){let J=V.getViewport(ve);o.set(r.x*J.x,r.y*J.y,r.x*J.z,r.y*J.w),L.viewport(o),V.updateMatrices(te,ve),i=V.getFrustum(),_(A,R,V.camera,te,this.type)}V.isPointLightShadow!==!0&&this.type===pi&&v(V,R),V.needsUpdate=!1}p=this.type,m.needsUpdate=!1,n.setRenderTarget(M,b,P)};function v(w,A){let R=e.update(x);f.defines.VSM_SAMPLES!==w.blurSamples&&(f.defines.VSM_SAMPLES=w.blurSamples,d.defines.VSM_SAMPLES=w.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),w.mapPass===null&&(w.mapPass=new ui(s.x,s.y)),f.uniforms.shadow_pass.value=w.map.texture,f.uniforms.resolution.value=w.mapSize,f.uniforms.radius.value=w.radius,n.setRenderTarget(w.mapPass),n.clear(),n.renderBufferDirect(A,null,R,f,x,null),d.uniforms.shadow_pass.value=w.mapPass.texture,d.uniforms.resolution.value=w.mapSize,d.uniforms.radius.value=w.radius,n.setRenderTarget(w.map),n.clear(),n.renderBufferDirect(A,null,R,d,x,null)}function y(w,A,R,M){let b=null,P=R.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(P!==void 0)b=P;else if(b=R.isPointLight===!0?l:a,n.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0||A.alphaToCoverage===!0){let L=b.uuid,U=A.uuid,F=c[L];F===void 0&&(F={},c[L]=F);let z=F[U];z===void 0&&(z=b.clone(),F[U]=z,A.addEventListener("dispose",T)),b=z}if(b.visible=A.visible,b.wireframe=A.wireframe,M===pi?b.side=A.shadowSide!==null?A.shadowSide:A.side:b.side=A.shadowSide!==null?A.shadowSide:u[A.side],b.alphaMap=A.alphaMap,b.alphaTest=A.alphaToCoverage===!0?.5:A.alphaTest,b.map=A.map,b.clipShadows=A.clipShadows,b.clippingPlanes=A.clippingPlanes,b.clipIntersection=A.clipIntersection,b.displacementMap=A.displacementMap,b.displacementScale=A.displacementScale,b.displacementBias=A.displacementBias,b.wireframeLinewidth=A.wireframeLinewidth,b.linewidth=A.linewidth,R.isPointLight===!0&&b.isMeshDistanceMaterial===!0){let L=n.properties.get(b);L.light=R}return b}function _(w,A,R,M,b){if(w.visible===!1)return;if(w.layers.test(A.layers)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&b===pi)&&(!w.frustumCulled||i.intersectsObject(w))){w.modelViewMatrix.multiplyMatrices(R.matrixWorldInverse,w.matrixWorld);let U=e.update(w),F=w.material;if(Array.isArray(F)){let z=U.groups;for(let k=0,te=z.length;k<te;k++){let V=z[k],re=F[V.materialIndex];if(re&&re.visible){let fe=y(w,re,M,b);w.onBeforeShadow(n,w,A,R,U,fe,V),n.renderBufferDirect(R,null,U,fe,w,V),w.onAfterShadow(n,w,A,R,U,fe,V)}}}else if(F.visible){let z=y(w,F,M,b);w.onBeforeShadow(n,w,A,R,U,z,null),n.renderBufferDirect(R,null,U,z,w,null),w.onAfterShadow(n,w,A,R,U,z,null)}}let L=w.children;for(let U=0,F=L.length;U<F;U++)_(L[U],A,R,M,b)}function T(w){w.target.removeEventListener("dispose",T);for(let R in c){let M=c[R],b=w.target.uuid;b in M&&(M[b].dispose(),delete M[b])}}}var Gx={[ul]:fl,[dl]:gl,[pl]:xl,[Es]:ml,[fl]:ul,[gl]:dl,[xl]:pl,[ml]:Es};function Wx(n,e){function t(){let N=!1,ue=new _t,pe=null,Ie=new _t(0,0,0,0);return{setMask:function(oe){pe!==oe&&!N&&(n.colorMask(oe,oe,oe,oe),pe=oe)},setLocked:function(oe){N=oe},setClear:function(oe,ne,De,je,Lt){Lt===!0&&(oe*=je,ne*=je,De*=je),ue.set(oe,ne,De,je),Ie.equals(ue)===!1&&(n.clearColor(oe,ne,De,je),Ie.copy(ue))},reset:function(){N=!1,pe=null,Ie.set(-1,0,0,0)}}}function i(){let N=!1,ue=!1,pe=null,Ie=null,oe=null;return{setReversed:function(ne){if(ue!==ne){let De=e.get("EXT_clip_control");ne?De.clipControlEXT(De.LOWER_LEFT_EXT,De.ZERO_TO_ONE_EXT):De.clipControlEXT(De.LOWER_LEFT_EXT,De.NEGATIVE_ONE_TO_ONE_EXT),ue=ne;let je=oe;oe=null,this.setClear(je)}},getReversed:function(){return ue},setTest:function(ne){ne?ee(n.DEPTH_TEST):xe(n.DEPTH_TEST)},setMask:function(ne){pe!==ne&&!N&&(n.depthMask(ne),pe=ne)},setFunc:function(ne){if(ue&&(ne=Gx[ne]),Ie!==ne){switch(ne){case ul:n.depthFunc(n.NEVER);break;case fl:n.depthFunc(n.ALWAYS);break;case dl:n.depthFunc(n.LESS);break;case Es:n.depthFunc(n.LEQUAL);break;case pl:n.depthFunc(n.EQUAL);break;case ml:n.depthFunc(n.GEQUAL);break;case gl:n.depthFunc(n.GREATER);break;case xl:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}Ie=ne}},setLocked:function(ne){N=ne},setClear:function(ne){oe!==ne&&(ue&&(ne=1-ne),n.clearDepth(ne),oe=ne)},reset:function(){N=!1,pe=null,Ie=null,oe=null,ue=!1}}}function s(){let N=!1,ue=null,pe=null,Ie=null,oe=null,ne=null,De=null,je=null,Lt=null;return{setTest:function(gt){N||(gt?ee(n.STENCIL_TEST):xe(n.STENCIL_TEST))},setMask:function(gt){ue!==gt&&!N&&(n.stencilMask(gt),ue=gt)},setFunc:function(gt,Si,hi){(pe!==gt||Ie!==Si||oe!==hi)&&(n.stencilFunc(gt,Si,hi),pe=gt,Ie=Si,oe=hi)},setOp:function(gt,Si,hi){(ne!==gt||De!==Si||je!==hi)&&(n.stencilOp(gt,Si,hi),ne=gt,De=Si,je=hi)},setLocked:function(gt){N=gt},setClear:function(gt){Lt!==gt&&(n.clearStencil(gt),Lt=gt)},reset:function(){N=!1,ue=null,pe=null,Ie=null,oe=null,ne=null,De=null,je=null,Lt=null}}}let r=new t,o=new i,a=new s,l=new WeakMap,c=new WeakMap,h={},u={},f=new WeakMap,d=[],g=null,x=!1,m=null,p=null,v=null,y=null,_=null,T=null,w=null,A=new Te(0,0,0),R=0,M=!1,b=null,P=null,L=null,U=null,F=null,z=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),k=!1,te=0,V=n.getParameter(n.VERSION);V.indexOf("WebGL")!==-1?(te=parseFloat(/^WebGL (\d)/.exec(V)[1]),k=te>=1):V.indexOf("OpenGL ES")!==-1&&(te=parseFloat(/^OpenGL ES (\d)/.exec(V)[1]),k=te>=2);let re=null,fe={},ve=n.getParameter(n.SCISSOR_BOX),J=n.getParameter(n.VIEWPORT),ce=new _t().fromArray(ve),ze=new _t().fromArray(J);function Ve(N,ue,pe,Ie){let oe=new Uint8Array(4),ne=n.createTexture();n.bindTexture(N,ne),n.texParameteri(N,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(N,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let De=0;De<pe;De++)N===n.TEXTURE_3D||N===n.TEXTURE_2D_ARRAY?n.texImage3D(ue,0,n.RGBA,1,1,Ie,0,n.RGBA,n.UNSIGNED_BYTE,oe):n.texImage2D(ue+De,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,oe);return ne}let Z={};Z[n.TEXTURE_2D]=Ve(n.TEXTURE_2D,n.TEXTURE_2D,1),Z[n.TEXTURE_CUBE_MAP]=Ve(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),Z[n.TEXTURE_2D_ARRAY]=Ve(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Z[n.TEXTURE_3D]=Ve(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),ee(n.DEPTH_TEST),o.setFunc(Es),Re(!1),be(xh),ee(n.CULL_FACE),Pt(Bi);function ee(N){h[N]!==!0&&(n.enable(N),h[N]=!0)}function xe(N){h[N]!==!1&&(n.disable(N),h[N]=!1)}function Xe(N,ue){return u[N]!==ue?(n.bindFramebuffer(N,ue),u[N]=ue,N===n.DRAW_FRAMEBUFFER&&(u[n.FRAMEBUFFER]=ue),N===n.FRAMEBUFFER&&(u[n.DRAW_FRAMEBUFFER]=ue),!0):!1}function Ce(N,ue){let pe=d,Ie=!1;if(N){pe=f.get(ue),pe===void 0&&(pe=[],f.set(ue,pe));let oe=N.textures;if(pe.length!==oe.length||pe[0]!==n.COLOR_ATTACHMENT0){for(let ne=0,De=oe.length;ne<De;ne++)pe[ne]=n.COLOR_ATTACHMENT0+ne;pe.length=oe.length,Ie=!0}}else pe[0]!==n.BACK&&(pe[0]=n.BACK,Ie=!0);Ie&&n.drawBuffers(pe)}function rt(N){return g!==N?(n.useProgram(N),g=N,!0):!1}let Mt={[es]:n.FUNC_ADD,[pf]:n.FUNC_SUBTRACT,[mf]:n.FUNC_REVERSE_SUBTRACT};Mt[gf]=n.MIN,Mt[xf]=n.MAX;let D={[_f]:n.ZERO,[vf]:n.ONE,[yf]:n.SRC_COLOR,[La]:n.SRC_ALPHA,[Ef]:n.SRC_ALPHA_SATURATE,[wf]:n.DST_COLOR,[bf]:n.DST_ALPHA,[Mf]:n.ONE_MINUS_SRC_COLOR,[Da]:n.ONE_MINUS_SRC_ALPHA,[Tf]:n.ONE_MINUS_DST_COLOR,[Sf]:n.ONE_MINUS_DST_ALPHA,[Af]:n.CONSTANT_COLOR,[Cf]:n.ONE_MINUS_CONSTANT_COLOR,[Rf]:n.CONSTANT_ALPHA,[If]:n.ONE_MINUS_CONSTANT_ALPHA};function Pt(N,ue,pe,Ie,oe,ne,De,je,Lt,gt){if(N===Bi){x===!0&&(xe(n.BLEND),x=!1);return}if(x===!1&&(ee(n.BLEND),x=!0),N!==df){if(N!==m||gt!==M){if((p!==es||_!==es)&&(n.blendEquation(n.FUNC_ADD),p=es,_=es),gt)switch(N){case Ts:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Er:n.blendFunc(n.ONE,n.ONE);break;case vh:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case yh:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",N);break}else switch(N){case Ts:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Er:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case vh:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case yh:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",N);break}v=null,y=null,T=null,w=null,A.set(0,0,0),R=0,m=N,M=gt}return}oe=oe||ue,ne=ne||pe,De=De||Ie,(ue!==p||oe!==_)&&(n.blendEquationSeparate(Mt[ue],Mt[oe]),p=ue,_=oe),(pe!==v||Ie!==y||ne!==T||De!==w)&&(n.blendFuncSeparate(D[pe],D[Ie],D[ne],D[De]),v=pe,y=Ie,T=ne,w=De),(je.equals(A)===!1||Lt!==R)&&(n.blendColor(je.r,je.g,je.b,Lt),A.copy(je),R=Lt),m=N,M=!1}function we(N,ue){N.side===an?xe(n.CULL_FACE):ee(n.CULL_FACE);let pe=N.side===ln;ue&&(pe=!pe),Re(pe),N.blending===Ts&&N.transparent===!1?Pt(Bi):Pt(N.blending,N.blendEquation,N.blendSrc,N.blendDst,N.blendEquationAlpha,N.blendSrcAlpha,N.blendDstAlpha,N.blendColor,N.blendAlpha,N.premultipliedAlpha),o.setFunc(N.depthFunc),o.setTest(N.depthTest),o.setMask(N.depthWrite),r.setMask(N.colorWrite);let Ie=N.stencilWrite;a.setTest(Ie),Ie&&(a.setMask(N.stencilWriteMask),a.setFunc(N.stencilFunc,N.stencilRef,N.stencilFuncMask),a.setOp(N.stencilFail,N.stencilZFail,N.stencilZPass)),Pe(N.polygonOffset,N.polygonOffsetFactor,N.polygonOffsetUnits),N.alphaToCoverage===!0?ee(n.SAMPLE_ALPHA_TO_COVERAGE):xe(n.SAMPLE_ALPHA_TO_COVERAGE)}function Re(N){b!==N&&(N?n.frontFace(n.CW):n.frontFace(n.CCW),b=N)}function be(N){N!==uf?(ee(n.CULL_FACE),N!==P&&(N===xh?n.cullFace(n.BACK):N===ff?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):xe(n.CULL_FACE),P=N}function wt(N){N!==L&&(k&&n.lineWidth(N),L=N)}function Pe(N,ue,pe){N?(ee(n.POLYGON_OFFSET_FILL),(U!==ue||F!==pe)&&(n.polygonOffset(ue,pe),U=ue,F=pe)):xe(n.POLYGON_OFFSET_FILL)}function nt(N){N?ee(n.SCISSOR_TEST):xe(n.SCISSOR_TEST)}function nn(N){N===void 0&&(N=n.TEXTURE0+z-1),re!==N&&(n.activeTexture(N),re=N)}function qt(N,ue,pe){pe===void 0&&(re===null?pe=n.TEXTURE0+z-1:pe=re);let Ie=fe[pe];Ie===void 0&&(Ie={type:void 0,texture:void 0},fe[pe]=Ie),(Ie.type!==N||Ie.texture!==ue)&&(re!==pe&&(n.activeTexture(pe),re=pe),n.bindTexture(N,ue||Z[N]),Ie.type=N,Ie.texture=ue)}function I(){let N=fe[re];N!==void 0&&N.type!==void 0&&(n.bindTexture(N.type,null),N.type=void 0,N.texture=void 0)}function S(){try{n.compressedTexImage2D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function H(){try{n.compressedTexImage3D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function $(){try{n.texSubImage2D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function se(){try{n.texSubImage3D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function K(){try{n.compressedTexSubImage2D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function ke(){try{n.compressedTexSubImage3D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function de(){try{n.texStorage2D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Ue(){try{n.texStorage3D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Fe(){try{n.texImage2D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function he(){try{n.texImage3D(...arguments)}catch(N){console.error("THREE.WebGLState:",N)}}function Me(N){ce.equals(N)===!1&&(n.scissor(N.x,N.y,N.z,N.w),ce.copy(N))}function Ye(N){ze.equals(N)===!1&&(n.viewport(N.x,N.y,N.z,N.w),ze.copy(N))}function Ne(N,ue){let pe=c.get(ue);pe===void 0&&(pe=new WeakMap,c.set(ue,pe));let Ie=pe.get(N);Ie===void 0&&(Ie=n.getUniformBlockIndex(ue,N.name),pe.set(N,Ie))}function _e(N,ue){let Ie=c.get(ue).get(N);l.get(ue)!==Ie&&(n.uniformBlockBinding(ue,Ie,N.__bindingPointIndex),l.set(ue,Ie))}function tt(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),o.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),h={},re=null,fe={},u={},f=new WeakMap,d=[],g=null,x=!1,m=null,p=null,v=null,y=null,_=null,T=null,w=null,A=new Te(0,0,0),R=0,M=!1,b=null,P=null,L=null,U=null,F=null,ce.set(0,0,n.canvas.width,n.canvas.height),ze.set(0,0,n.canvas.width,n.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:ee,disable:xe,bindFramebuffer:Xe,drawBuffers:Ce,useProgram:rt,setBlending:Pt,setMaterial:we,setFlipSided:Re,setCullFace:be,setLineWidth:wt,setPolygonOffset:Pe,setScissorTest:nt,activeTexture:nn,bindTexture:qt,unbindTexture:I,compressedTexImage2D:S,compressedTexImage3D:H,texImage2D:Fe,texImage3D:he,updateUBOMapping:Ne,uniformBlockBinding:_e,texStorage2D:de,texStorage3D:Ue,texSubImage2D:$,texSubImage3D:se,compressedTexSubImage2D:K,compressedTexSubImage3D:ke,scissor:Me,viewport:Ye,reset:tt}}function Xx(n,e,t,i,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new me,h=new WeakMap,u,f=new WeakMap,d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(I,S){return d?new OffscreenCanvas(I,S):fo("canvas")}function x(I,S,H){let $=1,se=qt(I);if((se.width>H||se.height>H)&&($=H/Math.max(se.width,se.height)),$<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){let K=Math.floor($*se.width),ke=Math.floor($*se.height);u===void 0&&(u=g(K,ke));let de=S?g(K,ke):u;return de.width=K,de.height=ke,de.getContext("2d").drawImage(I,0,0,K,ke),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+se.width+"x"+se.height+") to ("+K+"x"+ke+")."),de}else return"data"in I&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+se.width+"x"+se.height+")."),I;return I}function m(I){return I.generateMipmaps}function p(I){n.generateMipmap(I)}function v(I){return I.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?n.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function y(I,S,H,$,se=!1){if(I!==null){if(n[I]!==void 0)return n[I];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let K=S;if(S===n.RED&&(H===n.FLOAT&&(K=n.R32F),H===n.HALF_FLOAT&&(K=n.R16F),H===n.UNSIGNED_BYTE&&(K=n.R8)),S===n.RED_INTEGER&&(H===n.UNSIGNED_BYTE&&(K=n.R8UI),H===n.UNSIGNED_SHORT&&(K=n.R16UI),H===n.UNSIGNED_INT&&(K=n.R32UI),H===n.BYTE&&(K=n.R8I),H===n.SHORT&&(K=n.R16I),H===n.INT&&(K=n.R32I)),S===n.RG&&(H===n.FLOAT&&(K=n.RG32F),H===n.HALF_FLOAT&&(K=n.RG16F),H===n.UNSIGNED_BYTE&&(K=n.RG8)),S===n.RG_INTEGER&&(H===n.UNSIGNED_BYTE&&(K=n.RG8UI),H===n.UNSIGNED_SHORT&&(K=n.RG16UI),H===n.UNSIGNED_INT&&(K=n.RG32UI),H===n.BYTE&&(K=n.RG8I),H===n.SHORT&&(K=n.RG16I),H===n.INT&&(K=n.RG32I)),S===n.RGB_INTEGER&&(H===n.UNSIGNED_BYTE&&(K=n.RGB8UI),H===n.UNSIGNED_SHORT&&(K=n.RGB16UI),H===n.UNSIGNED_INT&&(K=n.RGB32UI),H===n.BYTE&&(K=n.RGB8I),H===n.SHORT&&(K=n.RGB16I),H===n.INT&&(K=n.RGB32I)),S===n.RGBA_INTEGER&&(H===n.UNSIGNED_BYTE&&(K=n.RGBA8UI),H===n.UNSIGNED_SHORT&&(K=n.RGBA16UI),H===n.UNSIGNED_INT&&(K=n.RGBA32UI),H===n.BYTE&&(K=n.RGBA8I),H===n.SHORT&&(K=n.RGBA16I),H===n.INT&&(K=n.RGBA32I)),S===n.RGB&&(H===n.UNSIGNED_INT_5_9_9_9_REV&&(K=n.RGB9_E5),H===n.UNSIGNED_INT_10F_11F_11F_REV&&(K=n.R11F_G11F_B10F)),S===n.RGBA){let ke=se?ho:dt.getTransfer($);H===n.FLOAT&&(K=n.RGBA32F),H===n.HALF_FLOAT&&(K=n.RGBA16F),H===n.UNSIGNED_BYTE&&(K=ke===vt?n.SRGB8_ALPHA8:n.RGBA8),H===n.UNSIGNED_SHORT_4_4_4_4&&(K=n.RGBA4),H===n.UNSIGNED_SHORT_5_5_5_1&&(K=n.RGB5_A1)}return(K===n.R16F||K===n.R32F||K===n.RG16F||K===n.RG32F||K===n.RGBA16F||K===n.RGBA32F)&&e.get("EXT_color_buffer_float"),K}function _(I,S){let H;return I?S===null||S===as||S===Rr?H=n.DEPTH24_STENCIL8:S===ii?H=n.DEPTH32F_STENCIL8:S===Ar&&(H=n.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===as||S===Rr?H=n.DEPTH_COMPONENT24:S===ii?H=n.DEPTH_COMPONENT32F:S===Ar&&(H=n.DEPTH_COMPONENT16),H}function T(I,S){return m(I)===!0||I.isFramebufferTexture&&I.minFilter!==Tn&&I.minFilter!==mn?Math.log2(Math.max(S.width,S.height))+1:I.mipmaps!==void 0&&I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?S.mipmaps.length:1}function w(I){let S=I.target;S.removeEventListener("dispose",w),R(S),S.isVideoTexture&&h.delete(S)}function A(I){let S=I.target;S.removeEventListener("dispose",A),b(S)}function R(I){let S=i.get(I);if(S.__webglInit===void 0)return;let H=I.source,$=f.get(H);if($){let se=$[S.__cacheKey];se.usedTimes--,se.usedTimes===0&&M(I),Object.keys($).length===0&&f.delete(H)}i.remove(I)}function M(I){let S=i.get(I);n.deleteTexture(S.__webglTexture);let H=I.source,$=f.get(H);delete $[S.__cacheKey],o.memory.textures--}function b(I){let S=i.get(I);if(I.depthTexture&&(I.depthTexture.dispose(),i.remove(I.depthTexture)),I.isWebGLCubeRenderTarget)for(let $=0;$<6;$++){if(Array.isArray(S.__webglFramebuffer[$]))for(let se=0;se<S.__webglFramebuffer[$].length;se++)n.deleteFramebuffer(S.__webglFramebuffer[$][se]);else n.deleteFramebuffer(S.__webglFramebuffer[$]);S.__webglDepthbuffer&&n.deleteRenderbuffer(S.__webglDepthbuffer[$])}else{if(Array.isArray(S.__webglFramebuffer))for(let $=0;$<S.__webglFramebuffer.length;$++)n.deleteFramebuffer(S.__webglFramebuffer[$]);else n.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&n.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&n.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let $=0;$<S.__webglColorRenderbuffer.length;$++)S.__webglColorRenderbuffer[$]&&n.deleteRenderbuffer(S.__webglColorRenderbuffer[$]);S.__webglDepthRenderbuffer&&n.deleteRenderbuffer(S.__webglDepthRenderbuffer)}let H=I.textures;for(let $=0,se=H.length;$<se;$++){let K=i.get(H[$]);K.__webglTexture&&(n.deleteTexture(K.__webglTexture),o.memory.textures--),i.remove(H[$])}i.remove(I)}let P=0;function L(){P=0}function U(){let I=P;return I>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+I+" texture units while this GPU supports only "+s.maxTextures),P+=1,I}function F(I){let S=[];return S.push(I.wrapS),S.push(I.wrapT),S.push(I.wrapR||0),S.push(I.magFilter),S.push(I.minFilter),S.push(I.anisotropy),S.push(I.internalFormat),S.push(I.format),S.push(I.type),S.push(I.generateMipmaps),S.push(I.premultiplyAlpha),S.push(I.flipY),S.push(I.unpackAlignment),S.push(I.colorSpace),S.join()}function z(I,S){let H=i.get(I);if(I.isVideoTexture&&nt(I),I.isRenderTargetTexture===!1&&I.isExternalTexture!==!0&&I.version>0&&H.__version!==I.version){let $=I.image;if($===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if($.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Z(H,I,S);return}}else I.isExternalTexture&&(H.__webglTexture=I.sourceTexture?I.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,H.__webglTexture,n.TEXTURE0+S)}function k(I,S){let H=i.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&H.__version!==I.version){Z(H,I,S);return}t.bindTexture(n.TEXTURE_2D_ARRAY,H.__webglTexture,n.TEXTURE0+S)}function te(I,S){let H=i.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&H.__version!==I.version){Z(H,I,S);return}t.bindTexture(n.TEXTURE_3D,H.__webglTexture,n.TEXTURE0+S)}function V(I,S){let H=i.get(I);if(I.version>0&&H.__version!==I.version){ee(H,I,S);return}t.bindTexture(n.TEXTURE_CUBE_MAP,H.__webglTexture,n.TEXTURE0+S)}let re={[ts]:n.REPEAT,[Qi]:n.CLAMP_TO_EDGE,[Ua]:n.MIRRORED_REPEAT},fe={[Tn]:n.NEAREST,[zf]:n.NEAREST_MIPMAP_NEAREST,[Uo]:n.NEAREST_MIPMAP_LINEAR,[mn]:n.LINEAR,[Ml]:n.LINEAR_MIPMAP_NEAREST,[mi]:n.LINEAR_MIPMAP_LINEAR},ve={[Wf]:n.NEVER,[Kf]:n.ALWAYS,[Xf]:n.LESS,[Rh]:n.LEQUAL,[qf]:n.EQUAL,[Jf]:n.GEQUAL,[Yf]:n.GREATER,[Zf]:n.NOTEQUAL};function J(I,S){if(S.type===ii&&e.has("OES_texture_float_linear")===!1&&(S.magFilter===mn||S.magFilter===Ml||S.magFilter===Uo||S.magFilter===mi||S.minFilter===mn||S.minFilter===Ml||S.minFilter===Uo||S.minFilter===mi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(I,n.TEXTURE_WRAP_S,re[S.wrapS]),n.texParameteri(I,n.TEXTURE_WRAP_T,re[S.wrapT]),(I===n.TEXTURE_3D||I===n.TEXTURE_2D_ARRAY)&&n.texParameteri(I,n.TEXTURE_WRAP_R,re[S.wrapR]),n.texParameteri(I,n.TEXTURE_MAG_FILTER,fe[S.magFilter]),n.texParameteri(I,n.TEXTURE_MIN_FILTER,fe[S.minFilter]),S.compareFunction&&(n.texParameteri(I,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(I,n.TEXTURE_COMPARE_FUNC,ve[S.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===Tn||S.minFilter!==Uo&&S.minFilter!==mi||S.type===ii&&e.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||i.get(S).__currentAnisotropy){let H=e.get("EXT_texture_filter_anisotropic");n.texParameterf(I,H.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,s.getMaxAnisotropy())),i.get(S).__currentAnisotropy=S.anisotropy}}}function ce(I,S){let H=!1;I.__webglInit===void 0&&(I.__webglInit=!0,S.addEventListener("dispose",w));let $=S.source,se=f.get($);se===void 0&&(se={},f.set($,se));let K=F(S);if(K!==I.__cacheKey){se[K]===void 0&&(se[K]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,H=!0),se[K].usedTimes++;let ke=se[I.__cacheKey];ke!==void 0&&(se[I.__cacheKey].usedTimes--,ke.usedTimes===0&&M(S)),I.__cacheKey=K,I.__webglTexture=se[K].texture}return H}function ze(I,S,H){return Math.floor(Math.floor(I/H)/S)}function Ve(I,S,H,$){let K=I.updateRanges;if(K.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,S.width,S.height,H,$,S.data);else{K.sort((he,Me)=>he.start-Me.start);let ke=0;for(let he=1;he<K.length;he++){let Me=K[ke],Ye=K[he],Ne=Me.start+Me.count,_e=ze(Ye.start,S.width,4),tt=ze(Me.start,S.width,4);Ye.start<=Ne+1&&_e===tt&&ze(Ye.start+Ye.count-1,S.width,4)===_e?Me.count=Math.max(Me.count,Ye.start+Ye.count-Me.start):(++ke,K[ke]=Ye)}K.length=ke+1;let de=n.getParameter(n.UNPACK_ROW_LENGTH),Ue=n.getParameter(n.UNPACK_SKIP_PIXELS),Fe=n.getParameter(n.UNPACK_SKIP_ROWS);n.pixelStorei(n.UNPACK_ROW_LENGTH,S.width);for(let he=0,Me=K.length;he<Me;he++){let Ye=K[he],Ne=Math.floor(Ye.start/4),_e=Math.ceil(Ye.count/4),tt=Ne%S.width,N=Math.floor(Ne/S.width),ue=_e,pe=1;n.pixelStorei(n.UNPACK_SKIP_PIXELS,tt),n.pixelStorei(n.UNPACK_SKIP_ROWS,N),t.texSubImage2D(n.TEXTURE_2D,0,tt,N,ue,pe,H,$,S.data)}I.clearUpdateRanges(),n.pixelStorei(n.UNPACK_ROW_LENGTH,de),n.pixelStorei(n.UNPACK_SKIP_PIXELS,Ue),n.pixelStorei(n.UNPACK_SKIP_ROWS,Fe)}}function Z(I,S,H){let $=n.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&($=n.TEXTURE_2D_ARRAY),S.isData3DTexture&&($=n.TEXTURE_3D);let se=ce(I,S),K=S.source;t.bindTexture($,I.__webglTexture,n.TEXTURE0+H);let ke=i.get(K);if(K.version!==ke.__version||se===!0){t.activeTexture(n.TEXTURE0+H);let de=dt.getPrimaries(dt.workingColorSpace),Ue=S.colorSpace===ki?null:dt.getPrimaries(S.colorSpace),Fe=S.colorSpace===ki||de===Ue?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,S.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,S.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Fe);let he=x(S.image,!1,s.maxTextureSize);he=nn(S,he);let Me=r.convert(S.format,S.colorSpace),Ye=r.convert(S.type),Ne=y(S.internalFormat,Me,Ye,S.colorSpace,S.isVideoTexture);J($,S);let _e,tt=S.mipmaps,N=S.isVideoTexture!==!0,ue=ke.__version===void 0||se===!0,pe=K.dataReady,Ie=T(S,he);if(S.isDepthTexture)Ne=_(S.format===Ir,S.type),ue&&(N?t.texStorage2D(n.TEXTURE_2D,1,Ne,he.width,he.height):t.texImage2D(n.TEXTURE_2D,0,Ne,he.width,he.height,0,Me,Ye,null));else if(S.isDataTexture)if(tt.length>0){N&&ue&&t.texStorage2D(n.TEXTURE_2D,Ie,Ne,tt[0].width,tt[0].height);for(let oe=0,ne=tt.length;oe<ne;oe++)_e=tt[oe],N?pe&&t.texSubImage2D(n.TEXTURE_2D,oe,0,0,_e.width,_e.height,Me,Ye,_e.data):t.texImage2D(n.TEXTURE_2D,oe,Ne,_e.width,_e.height,0,Me,Ye,_e.data);S.generateMipmaps=!1}else N?(ue&&t.texStorage2D(n.TEXTURE_2D,Ie,Ne,he.width,he.height),pe&&Ve(S,he,Me,Ye)):t.texImage2D(n.TEXTURE_2D,0,Ne,he.width,he.height,0,Me,Ye,he.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){N&&ue&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Ie,Ne,tt[0].width,tt[0].height,he.depth);for(let oe=0,ne=tt.length;oe<ne;oe++)if(_e=tt[oe],S.format!==qn)if(Me!==null)if(N){if(pe)if(S.layerUpdates.size>0){let De=Bh(_e.width,_e.height,S.format,S.type);for(let je of S.layerUpdates){let Lt=_e.data.subarray(je*De/_e.data.BYTES_PER_ELEMENT,(je+1)*De/_e.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,oe,0,0,je,_e.width,_e.height,1,Me,Lt)}S.clearLayerUpdates()}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,oe,0,0,0,_e.width,_e.height,he.depth,Me,_e.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,oe,Ne,_e.width,_e.height,he.depth,0,_e.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else N?pe&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,oe,0,0,0,_e.width,_e.height,he.depth,Me,Ye,_e.data):t.texImage3D(n.TEXTURE_2D_ARRAY,oe,Ne,_e.width,_e.height,he.depth,0,Me,Ye,_e.data)}else{N&&ue&&t.texStorage2D(n.TEXTURE_2D,Ie,Ne,tt[0].width,tt[0].height);for(let oe=0,ne=tt.length;oe<ne;oe++)_e=tt[oe],S.format!==qn?Me!==null?N?pe&&t.compressedTexSubImage2D(n.TEXTURE_2D,oe,0,0,_e.width,_e.height,Me,_e.data):t.compressedTexImage2D(n.TEXTURE_2D,oe,Ne,_e.width,_e.height,0,_e.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):N?pe&&t.texSubImage2D(n.TEXTURE_2D,oe,0,0,_e.width,_e.height,Me,Ye,_e.data):t.texImage2D(n.TEXTURE_2D,oe,Ne,_e.width,_e.height,0,Me,Ye,_e.data)}else if(S.isDataArrayTexture)if(N){if(ue&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Ie,Ne,he.width,he.height,he.depth),pe)if(S.layerUpdates.size>0){let oe=Bh(he.width,he.height,S.format,S.type);for(let ne of S.layerUpdates){let De=he.data.subarray(ne*oe/he.data.BYTES_PER_ELEMENT,(ne+1)*oe/he.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,ne,he.width,he.height,1,Me,Ye,De)}S.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,he.width,he.height,he.depth,Me,Ye,he.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,Ne,he.width,he.height,he.depth,0,Me,Ye,he.data);else if(S.isData3DTexture)N?(ue&&t.texStorage3D(n.TEXTURE_3D,Ie,Ne,he.width,he.height,he.depth),pe&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,he.width,he.height,he.depth,Me,Ye,he.data)):t.texImage3D(n.TEXTURE_3D,0,Ne,he.width,he.height,he.depth,0,Me,Ye,he.data);else if(S.isFramebufferTexture){if(ue)if(N)t.texStorage2D(n.TEXTURE_2D,Ie,Ne,he.width,he.height);else{let oe=he.width,ne=he.height;for(let De=0;De<Ie;De++)t.texImage2D(n.TEXTURE_2D,De,Ne,oe,ne,0,Me,Ye,null),oe>>=1,ne>>=1}}else if(tt.length>0){if(N&&ue){let oe=qt(tt[0]);t.texStorage2D(n.TEXTURE_2D,Ie,Ne,oe.width,oe.height)}for(let oe=0,ne=tt.length;oe<ne;oe++)_e=tt[oe],N?pe&&t.texSubImage2D(n.TEXTURE_2D,oe,0,0,Me,Ye,_e):t.texImage2D(n.TEXTURE_2D,oe,Ne,Me,Ye,_e);S.generateMipmaps=!1}else if(N){if(ue){let oe=qt(he);t.texStorage2D(n.TEXTURE_2D,Ie,Ne,oe.width,oe.height)}pe&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,Me,Ye,he)}else t.texImage2D(n.TEXTURE_2D,0,Ne,Me,Ye,he);m(S)&&p($),ke.__version=K.version,S.onUpdate&&S.onUpdate(S)}I.__version=S.version}function ee(I,S,H){if(S.image.length!==6)return;let $=ce(I,S),se=S.source;t.bindTexture(n.TEXTURE_CUBE_MAP,I.__webglTexture,n.TEXTURE0+H);let K=i.get(se);if(se.version!==K.__version||$===!0){t.activeTexture(n.TEXTURE0+H);let ke=dt.getPrimaries(dt.workingColorSpace),de=S.colorSpace===ki?null:dt.getPrimaries(S.colorSpace),Ue=S.colorSpace===ki||ke===de?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,S.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,S.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ue);let Fe=S.isCompressedTexture||S.image[0].isCompressedTexture,he=S.image[0]&&S.image[0].isDataTexture,Me=[];for(let ne=0;ne<6;ne++)!Fe&&!he?Me[ne]=x(S.image[ne],!0,s.maxCubemapSize):Me[ne]=he?S.image[ne].image:S.image[ne],Me[ne]=nn(S,Me[ne]);let Ye=Me[0],Ne=r.convert(S.format,S.colorSpace),_e=r.convert(S.type),tt=y(S.internalFormat,Ne,_e,S.colorSpace),N=S.isVideoTexture!==!0,ue=K.__version===void 0||$===!0,pe=se.dataReady,Ie=T(S,Ye);J(n.TEXTURE_CUBE_MAP,S);let oe;if(Fe){N&&ue&&t.texStorage2D(n.TEXTURE_CUBE_MAP,Ie,tt,Ye.width,Ye.height);for(let ne=0;ne<6;ne++){oe=Me[ne].mipmaps;for(let De=0;De<oe.length;De++){let je=oe[De];S.format!==qn?Ne!==null?N?pe&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ne,De,0,0,je.width,je.height,Ne,je.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ne,De,tt,je.width,je.height,0,je.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):N?pe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ne,De,0,0,je.width,je.height,Ne,_e,je.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ne,De,tt,je.width,je.height,0,Ne,_e,je.data)}}}else{if(oe=S.mipmaps,N&&ue){oe.length>0&&Ie++;let ne=qt(Me[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,Ie,tt,ne.width,ne.height)}for(let ne=0;ne<6;ne++)if(he){N?pe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,0,0,Me[ne].width,Me[ne].height,Ne,_e,Me[ne].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,tt,Me[ne].width,Me[ne].height,0,Ne,_e,Me[ne].data);for(let De=0;De<oe.length;De++){let Lt=oe[De].image[ne].image;N?pe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ne,De+1,0,0,Lt.width,Lt.height,Ne,_e,Lt.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ne,De+1,tt,Lt.width,Lt.height,0,Ne,_e,Lt.data)}}else{N?pe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,0,0,Ne,_e,Me[ne]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,tt,Ne,_e,Me[ne]);for(let De=0;De<oe.length;De++){let je=oe[De];N?pe&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ne,De+1,0,0,Ne,_e,je.image[ne]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ne,De+1,tt,Ne,_e,je.image[ne])}}}m(S)&&p(n.TEXTURE_CUBE_MAP),K.__version=se.version,S.onUpdate&&S.onUpdate(S)}I.__version=S.version}function xe(I,S,H,$,se,K){let ke=r.convert(H.format,H.colorSpace),de=r.convert(H.type),Ue=y(H.internalFormat,ke,de,H.colorSpace),Fe=i.get(S),he=i.get(H);if(he.__renderTarget=S,!Fe.__hasExternalTextures){let Me=Math.max(1,S.width>>K),Ye=Math.max(1,S.height>>K);se===n.TEXTURE_3D||se===n.TEXTURE_2D_ARRAY?t.texImage3D(se,K,Ue,Me,Ye,S.depth,0,ke,de,null):t.texImage2D(se,K,Ue,Me,Ye,0,ke,de,null)}t.bindFramebuffer(n.FRAMEBUFFER,I),Pe(S)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,$,se,he.__webglTexture,0,wt(S)):(se===n.TEXTURE_2D||se>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&se<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,$,se,he.__webglTexture,K),t.bindFramebuffer(n.FRAMEBUFFER,null)}function Xe(I,S,H){if(n.bindRenderbuffer(n.RENDERBUFFER,I),S.depthBuffer){let $=S.depthTexture,se=$&&$.isDepthTexture?$.type:null,K=_(S.stencilBuffer,se),ke=S.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,de=wt(S);Pe(S)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,de,K,S.width,S.height):H?n.renderbufferStorageMultisample(n.RENDERBUFFER,de,K,S.width,S.height):n.renderbufferStorage(n.RENDERBUFFER,K,S.width,S.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,ke,n.RENDERBUFFER,I)}else{let $=S.textures;for(let se=0;se<$.length;se++){let K=$[se],ke=r.convert(K.format,K.colorSpace),de=r.convert(K.type),Ue=y(K.internalFormat,ke,de,K.colorSpace),Fe=wt(S);H&&Pe(S)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Fe,Ue,S.width,S.height):Pe(S)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Fe,Ue,S.width,S.height):n.renderbufferStorage(n.RENDERBUFFER,Ue,S.width,S.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Ce(I,S){if(S&&S.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(n.FRAMEBUFFER,I),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let $=i.get(S.depthTexture);$.__renderTarget=S,(!$.__webglTexture||S.depthTexture.image.width!==S.width||S.depthTexture.image.height!==S.height)&&(S.depthTexture.image.width=S.width,S.depthTexture.image.height=S.height,S.depthTexture.needsUpdate=!0),z(S.depthTexture,0);let se=$.__webglTexture,K=wt(S);if(S.depthTexture.format===vr)Pe(S)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,se,0,K):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,se,0);else if(S.depthTexture.format===Ir)Pe(S)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,se,0,K):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,se,0);else throw new Error("Unknown depthTexture format")}function rt(I){let S=i.get(I),H=I.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==I.depthTexture){let $=I.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),$){let se=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,$.removeEventListener("dispose",se)};$.addEventListener("dispose",se),S.__depthDisposeCallback=se}S.__boundDepthTexture=$}if(I.depthTexture&&!S.__autoAllocateDepthBuffer){if(H)throw new Error("target.depthTexture not supported in Cube render targets");let $=I.texture.mipmaps;$&&$.length>0?Ce(S.__webglFramebuffer[0],I):Ce(S.__webglFramebuffer,I)}else if(H){S.__webglDepthbuffer=[];for(let $=0;$<6;$++)if(t.bindFramebuffer(n.FRAMEBUFFER,S.__webglFramebuffer[$]),S.__webglDepthbuffer[$]===void 0)S.__webglDepthbuffer[$]=n.createRenderbuffer(),Xe(S.__webglDepthbuffer[$],I,!1);else{let se=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,K=S.__webglDepthbuffer[$];n.bindRenderbuffer(n.RENDERBUFFER,K),n.framebufferRenderbuffer(n.FRAMEBUFFER,se,n.RENDERBUFFER,K)}}else{let $=I.texture.mipmaps;if($&&$.length>0?t.bindFramebuffer(n.FRAMEBUFFER,S.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=n.createRenderbuffer(),Xe(S.__webglDepthbuffer,I,!1);else{let se=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,K=S.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,K),n.framebufferRenderbuffer(n.FRAMEBUFFER,se,n.RENDERBUFFER,K)}}t.bindFramebuffer(n.FRAMEBUFFER,null)}function Mt(I,S,H){let $=i.get(I);S!==void 0&&xe($.__webglFramebuffer,I,I.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),H!==void 0&&rt(I)}function D(I){let S=I.texture,H=i.get(I),$=i.get(S);I.addEventListener("dispose",A);let se=I.textures,K=I.isWebGLCubeRenderTarget===!0,ke=se.length>1;if(ke||($.__webglTexture===void 0&&($.__webglTexture=n.createTexture()),$.__version=S.version,o.memory.textures++),K){H.__webglFramebuffer=[];for(let de=0;de<6;de++)if(S.mipmaps&&S.mipmaps.length>0){H.__webglFramebuffer[de]=[];for(let Ue=0;Ue<S.mipmaps.length;Ue++)H.__webglFramebuffer[de][Ue]=n.createFramebuffer()}else H.__webglFramebuffer[de]=n.createFramebuffer()}else{if(S.mipmaps&&S.mipmaps.length>0){H.__webglFramebuffer=[];for(let de=0;de<S.mipmaps.length;de++)H.__webglFramebuffer[de]=n.createFramebuffer()}else H.__webglFramebuffer=n.createFramebuffer();if(ke)for(let de=0,Ue=se.length;de<Ue;de++){let Fe=i.get(se[de]);Fe.__webglTexture===void 0&&(Fe.__webglTexture=n.createTexture(),o.memory.textures++)}if(I.samples>0&&Pe(I)===!1){H.__webglMultisampledFramebuffer=n.createFramebuffer(),H.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,H.__webglMultisampledFramebuffer);for(let de=0;de<se.length;de++){let Ue=se[de];H.__webglColorRenderbuffer[de]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,H.__webglColorRenderbuffer[de]);let Fe=r.convert(Ue.format,Ue.colorSpace),he=r.convert(Ue.type),Me=y(Ue.internalFormat,Fe,he,Ue.colorSpace,I.isXRRenderTarget===!0),Ye=wt(I);n.renderbufferStorageMultisample(n.RENDERBUFFER,Ye,Me,I.width,I.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+de,n.RENDERBUFFER,H.__webglColorRenderbuffer[de])}n.bindRenderbuffer(n.RENDERBUFFER,null),I.depthBuffer&&(H.__webglDepthRenderbuffer=n.createRenderbuffer(),Xe(H.__webglDepthRenderbuffer,I,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(K){t.bindTexture(n.TEXTURE_CUBE_MAP,$.__webglTexture),J(n.TEXTURE_CUBE_MAP,S);for(let de=0;de<6;de++)if(S.mipmaps&&S.mipmaps.length>0)for(let Ue=0;Ue<S.mipmaps.length;Ue++)xe(H.__webglFramebuffer[de][Ue],I,S,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+de,Ue);else xe(H.__webglFramebuffer[de],I,S,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+de,0);m(S)&&p(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(ke){for(let de=0,Ue=se.length;de<Ue;de++){let Fe=se[de],he=i.get(Fe),Me=n.TEXTURE_2D;(I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(Me=I.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(Me,he.__webglTexture),J(Me,Fe),xe(H.__webglFramebuffer,I,Fe,n.COLOR_ATTACHMENT0+de,Me,0),m(Fe)&&p(Me)}t.unbindTexture()}else{let de=n.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(de=I.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(de,$.__webglTexture),J(de,S),S.mipmaps&&S.mipmaps.length>0)for(let Ue=0;Ue<S.mipmaps.length;Ue++)xe(H.__webglFramebuffer[Ue],I,S,n.COLOR_ATTACHMENT0,de,Ue);else xe(H.__webglFramebuffer,I,S,n.COLOR_ATTACHMENT0,de,0);m(S)&&p(de),t.unbindTexture()}I.depthBuffer&&rt(I)}function Pt(I){let S=I.textures;for(let H=0,$=S.length;H<$;H++){let se=S[H];if(m(se)){let K=v(I),ke=i.get(se).__webglTexture;t.bindTexture(K,ke),p(K),t.unbindTexture()}}}let we=[],Re=[];function be(I){if(I.samples>0){if(Pe(I)===!1){let S=I.textures,H=I.width,$=I.height,se=n.COLOR_BUFFER_BIT,K=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ke=i.get(I),de=S.length>1;if(de)for(let Fe=0;Fe<S.length;Fe++)t.bindFramebuffer(n.FRAMEBUFFER,ke.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Fe,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,ke.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Fe,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,ke.__webglMultisampledFramebuffer);let Ue=I.texture.mipmaps;Ue&&Ue.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,ke.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,ke.__webglFramebuffer);for(let Fe=0;Fe<S.length;Fe++){if(I.resolveDepthBuffer&&(I.depthBuffer&&(se|=n.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&(se|=n.STENCIL_BUFFER_BIT)),de){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,ke.__webglColorRenderbuffer[Fe]);let he=i.get(S[Fe]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,he,0)}n.blitFramebuffer(0,0,H,$,0,0,H,$,se,n.NEAREST),l===!0&&(we.length=0,Re.length=0,we.push(n.COLOR_ATTACHMENT0+Fe),I.depthBuffer&&I.resolveDepthBuffer===!1&&(we.push(K),Re.push(K),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,Re)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,we))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),de)for(let Fe=0;Fe<S.length;Fe++){t.bindFramebuffer(n.FRAMEBUFFER,ke.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Fe,n.RENDERBUFFER,ke.__webglColorRenderbuffer[Fe]);let he=i.get(S[Fe]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,ke.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Fe,n.TEXTURE_2D,he,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,ke.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.resolveDepthBuffer===!1&&l){let S=I.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[S])}}}function wt(I){return Math.min(s.maxSamples,I.samples)}function Pe(I){let S=i.get(I);return I.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function nt(I){let S=o.render.frame;h.get(I)!==S&&(h.set(I,S),I.update())}function nn(I,S){let H=I.colorSpace,$=I.format,se=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||H!==As&&H!==ki&&(dt.getTransfer(H)===vt?($!==qn||se!==ni)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",H)),S}function qt(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(c.width=I.naturalWidth||I.width,c.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(c.width=I.displayWidth,c.height=I.displayHeight):(c.width=I.width,c.height=I.height),c}this.allocateTextureUnit=U,this.resetTextureUnits=L,this.setTexture2D=z,this.setTexture2DArray=k,this.setTexture3D=te,this.setTextureCube=V,this.rebindTextures=Mt,this.setupRenderTarget=D,this.updateRenderTargetMipmap=Pt,this.updateMultisampleRenderTarget=be,this.setupDepthRenderbuffer=rt,this.setupFrameBufferTexture=xe,this.useMultisampledRTT=Pe}function qx(n,e){function t(i,s=ki){let r,o=dt.getTransfer(s);if(i===ni)return n.UNSIGNED_BYTE;if(i===Sl)return n.UNSIGNED_SHORT_4_4_4_4;if(i===wl)return n.UNSIGNED_SHORT_5_5_5_1;if(i===wh)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Th)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===bh)return n.BYTE;if(i===Sh)return n.SHORT;if(i===Ar)return n.UNSIGNED_SHORT;if(i===bl)return n.INT;if(i===as)return n.UNSIGNED_INT;if(i===ii)return n.FLOAT;if(i===Cr)return n.HALF_FLOAT;if(i===Eh)return n.ALPHA;if(i===Ah)return n.RGB;if(i===qn)return n.RGBA;if(i===vr)return n.DEPTH_COMPONENT;if(i===Ir)return n.DEPTH_STENCIL;if(i===Tl)return n.RED;if(i===El)return n.RED_INTEGER;if(i===Ch)return n.RG;if(i===Al)return n.RG_INTEGER;if(i===Cl)return n.RGBA_INTEGER;if(i===Fo||i===No||i===Bo||i===Oo)if(o===vt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===Fo)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===No)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Bo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Oo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===Fo)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===No)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Bo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Oo)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Rl||i===Il||i===Pl||i===Ll)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Rl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Il)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Pl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Ll)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Dl||i===Ul||i===Fl)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Dl||i===Ul)return o===vt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Fl)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===Nl||i===Bl||i===Ol||i===kl||i===zl||i===Vl||i===Hl||i===Gl||i===Wl||i===Xl||i===ql||i===Yl||i===Zl||i===Jl)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Nl)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Bl)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Ol)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===kl)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===zl)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Vl)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Hl)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Gl)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Wl)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Xl)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===ql)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Yl)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Zl)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Jl)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Kl||i===$l||i===jl)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===Kl)return o===vt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===$l)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===jl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Ql||i===ec||i===tc||i===nc)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===Ql)return r.COMPRESSED_RED_RGTC1_EXT;if(i===ec)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===tc)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===nc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Rr?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var Yx=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Zx=`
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

}`,Kh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new wo(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new jt({vertexShader:Yx,fragmentShader:Zx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new lt(new on(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},$h=class extends Li{constructor(e,t){super();let i=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,f=null,d=null,g=null,x=typeof XRWebGLBinding<"u",m=new Kh,p={},v=t.getContextAttributes(),y=null,_=null,T=[],w=[],A=new me,R=null,M=new rn;M.viewport=new _t;let b=new rn;b.viewport=new _t;let P=[M,b],L=new cl,U=null,F=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let ee=T[Z];return ee===void 0&&(ee=new br,T[Z]=ee),ee.getTargetRaySpace()},this.getControllerGrip=function(Z){let ee=T[Z];return ee===void 0&&(ee=new br,T[Z]=ee),ee.getGripSpace()},this.getHand=function(Z){let ee=T[Z];return ee===void 0&&(ee=new br,T[Z]=ee),ee.getHandSpace()};function z(Z){let ee=w.indexOf(Z.inputSource);if(ee===-1)return;let xe=T[ee];xe!==void 0&&(xe.update(Z.inputSource,Z.frame,c||o),xe.dispatchEvent({type:Z.type,data:Z.inputSource}))}function k(){s.removeEventListener("select",z),s.removeEventListener("selectstart",z),s.removeEventListener("selectend",z),s.removeEventListener("squeeze",z),s.removeEventListener("squeezestart",z),s.removeEventListener("squeezeend",z),s.removeEventListener("end",k),s.removeEventListener("inputsourceschange",te);for(let Z=0;Z<T.length;Z++){let ee=w[Z];ee!==null&&(w[Z]=null,T[Z].disconnect(ee))}U=null,F=null,m.reset();for(let Z in p)delete p[Z];e.setRenderTarget(y),d=null,f=null,u=null,s=null,_=null,Ve.stop(),i.isPresenting=!1,e.setPixelRatio(R),e.setSize(A.width,A.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){r=Z,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){a=Z,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(Z){c=Z},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(s,t)),u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(Z){if(s=Z,s!==null){if(y=e.getRenderTarget(),s.addEventListener("select",z),s.addEventListener("selectstart",z),s.addEventListener("selectend",z),s.addEventListener("squeeze",z),s.addEventListener("squeezestart",z),s.addEventListener("squeezeend",z),s.addEventListener("end",k),s.addEventListener("inputsourceschange",te),v.xrCompatible!==!0&&await t.makeXRCompatible(),R=e.getPixelRatio(),e.getSize(A),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let xe=null,Xe=null,Ce=null;v.depth&&(Ce=v.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,xe=v.stencil?Ir:vr,Xe=v.stencil?Rr:as);let rt={colorFormat:t.RGBA8,depthFormat:Ce,scaleFactor:r};u=this.getBinding(),f=u.createProjectionLayer(rt),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),_=new ui(f.textureWidth,f.textureHeight,{format:qn,type:ni,depthTexture:new So(f.textureWidth,f.textureHeight,Xe,void 0,void 0,void 0,void 0,void 0,void 0,xe),stencilBuffer:v.stencil,colorSpace:e.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}else{let xe={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,t,xe),s.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),_=new ui(d.framebufferWidth,d.framebufferHeight,{format:qn,type:ni,colorSpace:e.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),Ve.setContext(s),Ve.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function te(Z){for(let ee=0;ee<Z.removed.length;ee++){let xe=Z.removed[ee],Xe=w.indexOf(xe);Xe>=0&&(w[Xe]=null,T[Xe].disconnect(xe))}for(let ee=0;ee<Z.added.length;ee++){let xe=Z.added[ee],Xe=w.indexOf(xe);if(Xe===-1){for(let rt=0;rt<T.length;rt++)if(rt>=w.length){w.push(xe),Xe=rt;break}else if(w[rt]===null){w[rt]=xe,Xe=rt;break}if(Xe===-1)break}let Ce=T[Xe];Ce&&Ce.connect(xe)}}let V=new C,re=new C;function fe(Z,ee,xe){V.setFromMatrixPosition(ee.matrixWorld),re.setFromMatrixPosition(xe.matrixWorld);let Xe=V.distanceTo(re),Ce=ee.projectionMatrix.elements,rt=xe.projectionMatrix.elements,Mt=Ce[14]/(Ce[10]-1),D=Ce[14]/(Ce[10]+1),Pt=(Ce[9]+1)/Ce[5],we=(Ce[9]-1)/Ce[5],Re=(Ce[8]-1)/Ce[0],be=(rt[8]+1)/rt[0],wt=Mt*Re,Pe=Mt*be,nt=Xe/(-Re+be),nn=nt*-Re;if(ee.matrixWorld.decompose(Z.position,Z.quaternion,Z.scale),Z.translateX(nn),Z.translateZ(nt),Z.matrixWorld.compose(Z.position,Z.quaternion,Z.scale),Z.matrixWorldInverse.copy(Z.matrixWorld).invert(),Ce[10]===-1)Z.projectionMatrix.copy(ee.projectionMatrix),Z.projectionMatrixInverse.copy(ee.projectionMatrixInverse);else{let qt=Mt+nt,I=D+nt,S=wt-nn,H=Pe+(Xe-nn),$=Pt*D/I*qt,se=we*D/I*qt;Z.projectionMatrix.makePerspective(S,H,$,se,qt,I),Z.projectionMatrixInverse.copy(Z.projectionMatrix).invert()}}function ve(Z,ee){ee===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(ee.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(s===null)return;let ee=Z.near,xe=Z.far;m.texture!==null&&(m.depthNear>0&&(ee=m.depthNear),m.depthFar>0&&(xe=m.depthFar)),L.near=b.near=M.near=ee,L.far=b.far=M.far=xe,(U!==L.near||F!==L.far)&&(s.updateRenderState({depthNear:L.near,depthFar:L.far}),U=L.near,F=L.far),L.layers.mask=Z.layers.mask|6,M.layers.mask=L.layers.mask&3,b.layers.mask=L.layers.mask&5;let Xe=Z.parent,Ce=L.cameras;ve(L,Xe);for(let rt=0;rt<Ce.length;rt++)ve(Ce[rt],Xe);Ce.length===2?fe(L,M,b):L.projectionMatrix.copy(M.projectionMatrix),J(Z,L,Xe)};function J(Z,ee,xe){xe===null?Z.matrix.copy(ee.matrixWorld):(Z.matrix.copy(xe.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(ee.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(ee.projectionMatrix),Z.projectionMatrixInverse.copy(ee.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=Cs*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return L},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function(Z){l=Z,f!==null&&(f.fixedFoveation=Z),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=Z)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(L)},this.getCameraTexture=function(Z){return p[Z]};let ce=null;function ze(Z,ee){if(h=ee.getViewerPose(c||o),g=ee,h!==null){let xe=h.views;d!==null&&(e.setRenderTargetFramebuffer(_,d.framebuffer),e.setRenderTarget(_));let Xe=!1;xe.length!==L.cameras.length&&(L.cameras.length=0,Xe=!0);for(let D=0;D<xe.length;D++){let Pt=xe[D],we=null;if(d!==null)we=d.getViewport(Pt);else{let be=u.getViewSubImage(f,Pt);we=be.viewport,D===0&&(e.setRenderTargetTextures(_,be.colorTexture,be.depthStencilTexture),e.setRenderTarget(_))}let Re=P[D];Re===void 0&&(Re=new rn,Re.layers.enable(D),Re.viewport=new _t,P[D]=Re),Re.matrix.fromArray(Pt.transform.matrix),Re.matrix.decompose(Re.position,Re.quaternion,Re.scale),Re.projectionMatrix.fromArray(Pt.projectionMatrix),Re.projectionMatrixInverse.copy(Re.projectionMatrix).invert(),Re.viewport.set(we.x,we.y,we.width,we.height),D===0&&(L.matrix.copy(Re.matrix),L.matrix.decompose(L.position,L.quaternion,L.scale)),Xe===!0&&L.cameras.push(Re)}let Ce=s.enabledFeatures;if(Ce&&Ce.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){u=i.getBinding();let D=u.getDepthInformation(xe[0]);D&&D.isValid&&D.texture&&m.init(D,s.renderState)}if(Ce&&Ce.includes("camera-access")&&x){e.state.unbindTexture(),u=i.getBinding();for(let D=0;D<xe.length;D++){let Pt=xe[D].camera;if(Pt){let we=p[Pt];we||(we=new wo,p[Pt]=we);let Re=u.getCameraImage(Pt);we.sourceTexture=Re}}}}for(let xe=0;xe<T.length;xe++){let Xe=w[xe],Ce=T[xe];Xe!==null&&Ce!==void 0&&Ce.update(Xe,ee,c||o)}ce&&ce(Z,ee),ee.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:ee}),g=null}let Ve=new Ed;Ve.setAnimationLoop(ze),this.setAnimationLoop=function(Z){ce=Z},this.dispose=function(){}}},Bs=new An,Jx=new Qe;function Kx(n,e){function t(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function i(m,p){p.color.getRGB(m.fogColor.value,Dh(n)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,v,y,_){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),u(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p)):p.isMeshStandardMaterial?(r(m,p),f(m,p),p.isMeshPhysicalMaterial&&d(m,p,_)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),x(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(o(m,p),p.isLineDashedMaterial&&a(m,p)):p.isPointsMaterial?l(m,p,v,y):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,t(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===ln&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,t(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===ln&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,t(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,t(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);let v=e.get(p),y=v.envMap,_=v.envMapRotation;y&&(m.envMap.value=y,Bs.copy(_),Bs.x*=-1,Bs.y*=-1,Bs.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(Bs.y*=-1,Bs.z*=-1),m.envMapRotation.value.setFromMatrix4(Jx.makeRotationFromEuler(Bs)),m.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,m.aoMapTransform))}function o(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform))}function a(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,v,y){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*v,m.scale.value=y*.5,p.map&&(m.map.value=p.map,t(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function u(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function f(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function d(m,p,v){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===ln&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=v.texture,m.transmissionSamplerSize.value.set(v.width,v.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function x(m,p){let v=e.get(p).light;m.referencePosition.value.setFromMatrixPosition(v.matrixWorld),m.nearDistance.value=v.shadow.camera.near,m.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function $x(n,e,t,i){let s={},r={},o=[],a=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(v,y){let _=y.program;i.uniformBlockBinding(v,_)}function c(v,y){let _=s[v.id];_===void 0&&(g(v),_=h(v),s[v.id]=_,v.addEventListener("dispose",m));let T=y.program;i.updateUBOMapping(v,T);let w=e.render.frame;r[v.id]!==w&&(f(v),r[v.id]=w)}function h(v){let y=u();v.__bindingPointIndex=y;let _=n.createBuffer(),T=v.__size,w=v.usage;return n.bindBuffer(n.UNIFORM_BUFFER,_),n.bufferData(n.UNIFORM_BUFFER,T,w),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,y,_),_}function u(){for(let v=0;v<a;v++)if(o.indexOf(v)===-1)return o.push(v),v;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(v){let y=s[v.id],_=v.uniforms,T=v.__cache;n.bindBuffer(n.UNIFORM_BUFFER,y);for(let w=0,A=_.length;w<A;w++){let R=Array.isArray(_[w])?_[w]:[_[w]];for(let M=0,b=R.length;M<b;M++){let P=R[M];if(d(P,w,M,T)===!0){let L=P.__offset,U=Array.isArray(P.value)?P.value:[P.value],F=0;for(let z=0;z<U.length;z++){let k=U[z],te=x(k);typeof k=="number"||typeof k=="boolean"?(P.__data[0]=k,n.bufferSubData(n.UNIFORM_BUFFER,L+F,P.__data)):k.isMatrix3?(P.__data[0]=k.elements[0],P.__data[1]=k.elements[1],P.__data[2]=k.elements[2],P.__data[3]=0,P.__data[4]=k.elements[3],P.__data[5]=k.elements[4],P.__data[6]=k.elements[5],P.__data[7]=0,P.__data[8]=k.elements[6],P.__data[9]=k.elements[7],P.__data[10]=k.elements[8],P.__data[11]=0):(k.toArray(P.__data,F),F+=te.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,L,P.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function d(v,y,_,T){let w=v.value,A=y+"_"+_;if(T[A]===void 0)return typeof w=="number"||typeof w=="boolean"?T[A]=w:T[A]=w.clone(),!0;{let R=T[A];if(typeof w=="number"||typeof w=="boolean"){if(R!==w)return T[A]=w,!0}else if(R.equals(w)===!1)return R.copy(w),!0}return!1}function g(v){let y=v.uniforms,_=0,T=16;for(let A=0,R=y.length;A<R;A++){let M=Array.isArray(y[A])?y[A]:[y[A]];for(let b=0,P=M.length;b<P;b++){let L=M[b],U=Array.isArray(L.value)?L.value:[L.value];for(let F=0,z=U.length;F<z;F++){let k=U[F],te=x(k),V=_%T,re=V%te.boundary,fe=V+re;_+=re,fe!==0&&T-fe<te.storage&&(_+=T-fe),L.__data=new Float32Array(te.storage/Float32Array.BYTES_PER_ELEMENT),L.__offset=_,_+=te.storage}}}let w=_%T;return w>0&&(_+=T-w),v.__size=_,v.__cache={},this}function x(v){let y={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(y.boundary=4,y.storage=4):v.isVector2?(y.boundary=8,y.storage=8):v.isVector3||v.isColor?(y.boundary=16,y.storage=12):v.isVector4?(y.boundary=16,y.storage=16):v.isMatrix3?(y.boundary=48,y.storage=48):v.isMatrix4?(y.boundary=64,y.storage=64):v.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",v),y}function m(v){let y=v.target;y.removeEventListener("dispose",m);let _=o.indexOf(y.__bindingPointIndex);o.splice(_,1),n.deleteBuffer(s[y.id]),delete s[y.id],delete r[y.id]}function p(){for(let v in s)n.deleteBuffer(s[v]);o=[],s={},r={}}return{bind:l,update:c,dispose:p}}var lc=class{constructor(e={}){let{canvas:t=$f(),context:i=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1}=e;this.isWebGLRenderer=!0;let d;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=i.getContextAttributes().alpha}else d=o;let g=new Uint32Array(4),x=new Int32Array(4),m=null,p=null,v=[],y=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Oi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let _=this,T=!1;this._outputColorSpace=Ot;let w=0,A=0,R=null,M=-1,b=null,P=new _t,L=new _t,U=null,F=new Te(0),z=0,k=t.width,te=t.height,V=1,re=null,fe=null,ve=new _t(0,0,k,te),J=new _t(0,0,k,te),ce=!1,ze=new is,Ve=!1,Z=!1,ee=new Qe,xe=new C,Xe=new _t,Ce={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},rt=!1;function Mt(){return R===null?V:1}let D=i;function Pt(E,B){return t.getContext(E,B)}try{let E={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"180"}`),t.addEventListener("webglcontextlost",pe,!1),t.addEventListener("webglcontextrestored",Ie,!1),t.addEventListener("webglcontextcreationerror",oe,!1),D===null){let B="webgl2";if(D=Pt(B,E),D===null)throw Pt(B)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(E){throw console.error("THREE.WebGLRenderer: "+E.message),E}let we,Re,be,wt,Pe,nt,nn,qt,I,S,H,$,se,K,ke,de,Ue,Fe,he,Me,Ye,Ne,_e,tt;function N(){we=new m2(D),we.init(),Ne=new qx(D,we),Re=new l2(D,we,e,Ne),be=new Wx(D,we),Re.reversedDepthBuffer&&f&&be.buffers.depth.setReversed(!0),wt=new _2(D),Pe=new Px,nt=new Xx(D,we,be,Pe,Re,Ne,wt),nn=new h2(_),qt=new p2(_),I=new w0(D),_e=new o2(D,I),S=new g2(D,I,wt,_e),H=new y2(D,S,I,wt),he=new v2(D,Re,nt),de=new c2(Pe),$=new Ix(_,nn,qt,we,Re,_e,de),se=new Kx(_,Pe),K=new Dx,ke=new kx(we),Fe=new r2(_,nn,qt,be,H,d,l),Ue=new Hx(_,H,Re),tt=new $x(D,wt,Re,be),Me=new a2(D,we,wt),Ye=new x2(D,we,wt),wt.programs=$.programs,_.capabilities=Re,_.extensions=we,_.properties=Pe,_.renderLists=K,_.shadowMap=Ue,_.state=be,_.info=wt}N();let ue=new $h(_,D);this.xr=ue,this.getContext=function(){return D},this.getContextAttributes=function(){return D.getContextAttributes()},this.forceContextLoss=function(){let E=we.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){let E=we.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return V},this.setPixelRatio=function(E){E!==void 0&&(V=E,this.setSize(k,te,!1))},this.getSize=function(E){return E.set(k,te)},this.setSize=function(E,B,X=!0){if(ue.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}k=E,te=B,t.width=Math.floor(E*V),t.height=Math.floor(B*V),X===!0&&(t.style.width=E+"px",t.style.height=B+"px"),this.setViewport(0,0,E,B)},this.getDrawingBufferSize=function(E){return E.set(k*V,te*V).floor()},this.setDrawingBufferSize=function(E,B,X){k=E,te=B,V=X,t.width=Math.floor(E*X),t.height=Math.floor(B*X),this.setViewport(0,0,E,B)},this.getCurrentViewport=function(E){return E.copy(P)},this.getViewport=function(E){return E.copy(ve)},this.setViewport=function(E,B,X,q){E.isVector4?ve.set(E.x,E.y,E.z,E.w):ve.set(E,B,X,q),be.viewport(P.copy(ve).multiplyScalar(V).round())},this.getScissor=function(E){return E.copy(J)},this.setScissor=function(E,B,X,q){E.isVector4?J.set(E.x,E.y,E.z,E.w):J.set(E,B,X,q),be.scissor(L.copy(J).multiplyScalar(V).round())},this.getScissorTest=function(){return ce},this.setScissorTest=function(E){be.setScissorTest(ce=E)},this.setOpaqueSort=function(E){re=E},this.setTransparentSort=function(E){fe=E},this.getClearColor=function(E){return E.copy(Fe.getClearColor())},this.setClearColor=function(){Fe.setClearColor(...arguments)},this.getClearAlpha=function(){return Fe.getClearAlpha()},this.setClearAlpha=function(){Fe.setClearAlpha(...arguments)},this.clear=function(E=!0,B=!0,X=!0){let q=0;if(E){let O=!1;if(R!==null){let le=R.texture.format;O=le===Cl||le===Al||le===El}if(O){let le=R.texture.type,ye=le===ni||le===as||le===Ar||le===Rr||le===Sl||le===wl,Le=Fe.getClearColor(),Ee=Fe.getClearAlpha(),qe=Le.r,Ze=Le.g,He=Le.b;ye?(g[0]=qe,g[1]=Ze,g[2]=He,g[3]=Ee,D.clearBufferuiv(D.COLOR,0,g)):(x[0]=qe,x[1]=Ze,x[2]=He,x[3]=Ee,D.clearBufferiv(D.COLOR,0,x))}else q|=D.COLOR_BUFFER_BIT}B&&(q|=D.DEPTH_BUFFER_BIT),X&&(q|=D.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),D.clear(q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",pe,!1),t.removeEventListener("webglcontextrestored",Ie,!1),t.removeEventListener("webglcontextcreationerror",oe,!1),Fe.dispose(),K.dispose(),ke.dispose(),Pe.dispose(),nn.dispose(),qt.dispose(),H.dispose(),_e.dispose(),tt.dispose(),$.dispose(),ue.dispose(),ue.removeEventListener("sessionstart",hi),ue.removeEventListener("sessionend",Lu),_s.stop()};function pe(E){E.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),T=!0}function Ie(){console.log("THREE.WebGLRenderer: Context Restored."),T=!1;let E=wt.autoReset,B=Ue.enabled,X=Ue.autoUpdate,q=Ue.needsUpdate,O=Ue.type;N(),wt.autoReset=E,Ue.enabled=B,Ue.autoUpdate=X,Ue.needsUpdate=q,Ue.type=O}function oe(E){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function ne(E){let B=E.target;B.removeEventListener("dispose",ne),De(B)}function De(E){je(E),Pe.remove(E)}function je(E){let B=Pe.get(E).programs;B!==void 0&&(B.forEach(function(X){$.releaseProgram(X)}),E.isShaderMaterial&&$.releaseShaderCache(E))}this.renderBufferDirect=function(E,B,X,q,O,le){B===null&&(B=Ce);let ye=O.isMesh&&O.matrixWorld.determinant()<0,Le=dm(E,B,X,q,O);be.setMaterial(q,ye);let Ee=X.index,qe=1;if(q.wireframe===!0){if(Ee=S.getWireframeAttribute(X),Ee===void 0)return;qe=2}let Ze=X.drawRange,He=X.attributes.position,ct=Ze.start*qe,bt=(Ze.start+Ze.count)*qe;le!==null&&(ct=Math.max(ct,le.start*qe),bt=Math.min(bt,(le.start+le.count)*qe)),Ee!==null?(ct=Math.max(ct,0),bt=Math.min(bt,Ee.count)):He!=null&&(ct=Math.max(ct,0),bt=Math.min(bt,He.count));let Vt=bt-ct;if(Vt<0||Vt===1/0)return;_e.setup(O,q,Le,X,Ee);let Dt,Tt=Me;if(Ee!==null&&(Dt=I.get(Ee),Tt=Ye,Tt.setIndex(Dt)),O.isMesh)q.wireframe===!0?(be.setLineWidth(q.wireframeLinewidth*Mt()),Tt.setMode(D.LINES)):Tt.setMode(D.TRIANGLES);else if(O.isLine){let We=q.linewidth;We===void 0&&(We=1),be.setLineWidth(We*Mt()),O.isLineSegments?Tt.setMode(D.LINES):O.isLineLoop?Tt.setMode(D.LINE_LOOP):Tt.setMode(D.LINE_STRIP)}else O.isPoints?Tt.setMode(D.POINTS):O.isSprite&&Tt.setMode(D.TRIANGLES);if(O.isBatchedMesh)if(O._multiDrawInstances!==null)yr("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),Tt.renderMultiDrawInstances(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount,O._multiDrawInstances);else if(we.get("WEBGL_multi_draw"))Tt.renderMultiDraw(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount);else{let We=O._multiDrawStarts,Nt=O._multiDrawCounts,pt=O._multiDrawCount,Pn=Ee?I.get(Ee).bytesPerElement:1,Qs=Pe.get(q).currentProgram.getUniforms();for(let Ln=0;Ln<pt;Ln++)Qs.setValue(D,"_gl_DrawID",Ln),Tt.render(We[Ln]/Pn,Nt[Ln])}else if(O.isInstancedMesh)Tt.renderInstances(ct,Vt,O.count);else if(X.isInstancedBufferGeometry){let We=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,Nt=Math.min(X.instanceCount,We);Tt.renderInstances(ct,Vt,Nt)}else Tt.render(ct,Vt)};function Lt(E,B,X){E.transparent===!0&&E.side===an&&E.forceSinglePass===!1?(E.side=ln,E.needsUpdate=!0,aa(E,B,X),E.side=Nn,E.needsUpdate=!0,aa(E,B,X),E.side=an):aa(E,B,X)}this.compile=function(E,B,X=null){X===null&&(X=E),p=ke.get(X),p.init(B),y.push(p),X.traverseVisible(function(O){O.isLight&&O.layers.test(B.layers)&&(p.pushLight(O),O.castShadow&&p.pushShadow(O))}),E!==X&&E.traverseVisible(function(O){O.isLight&&O.layers.test(B.layers)&&(p.pushLight(O),O.castShadow&&p.pushShadow(O))}),p.setupLights();let q=new Set;return E.traverse(function(O){if(!(O.isMesh||O.isPoints||O.isLine||O.isSprite))return;let le=O.material;if(le)if(Array.isArray(le))for(let ye=0;ye<le.length;ye++){let Le=le[ye];Lt(Le,X,O),q.add(Le)}else Lt(le,X,O),q.add(le)}),p=y.pop(),q},this.compileAsync=function(E,B,X=null){let q=this.compile(E,B,X);return new Promise(O=>{function le(){if(q.forEach(function(ye){Pe.get(ye).currentProgram.isReady()&&q.delete(ye)}),q.size===0){O(E);return}setTimeout(le,10)}we.get("KHR_parallel_shader_compile")!==null?le():setTimeout(le,10)})};let gt=null;function Si(E){gt&&gt(E)}function hi(){_s.stop()}function Lu(){_s.start()}let _s=new Ed;_s.setAnimationLoop(Si),typeof self<"u"&&_s.setContext(self),this.setAnimationLoop=function(E){gt=E,ue.setAnimationLoop(E),E===null?_s.stop():_s.start()},ue.addEventListener("sessionstart",hi),ue.addEventListener("sessionend",Lu),this.render=function(E,B){if(B!==void 0&&B.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(T===!0)return;if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),B.parent===null&&B.matrixWorldAutoUpdate===!0&&B.updateMatrixWorld(),ue.enabled===!0&&ue.isPresenting===!0&&(ue.cameraAutoUpdate===!0&&ue.updateCamera(B),B=ue.getCamera()),E.isScene===!0&&E.onBeforeRender(_,E,B,R),p=ke.get(E,y.length),p.init(B),y.push(p),ee.multiplyMatrices(B.projectionMatrix,B.matrixWorldInverse),ze.setFromProjectionMatrix(ee,ti,B.reversedDepth),Z=this.localClippingEnabled,Ve=de.init(this.clippingPlanes,Z),m=K.get(E,v.length),m.init(),v.push(m),ue.enabled===!0&&ue.isPresenting===!0){let le=_.xr.getDepthSensingMesh();le!==null&&Uc(le,B,-1/0,_.sortObjects)}Uc(E,B,0,_.sortObjects),m.finish(),_.sortObjects===!0&&m.sort(re,fe),rt=ue.enabled===!1||ue.isPresenting===!1||ue.hasDepthSensing()===!1,rt&&Fe.addToRenderList(m,E),this.info.render.frame++,Ve===!0&&de.beginShadows();let X=p.state.shadowsArray;Ue.render(X,E,B),Ve===!0&&de.endShadows(),this.info.autoReset===!0&&this.info.reset();let q=m.opaque,O=m.transmissive;if(p.setupLights(),B.isArrayCamera){let le=B.cameras;if(O.length>0)for(let ye=0,Le=le.length;ye<Le;ye++){let Ee=le[ye];Uu(q,O,E,Ee)}rt&&Fe.render(E);for(let ye=0,Le=le.length;ye<Le;ye++){let Ee=le[ye];Du(m,E,Ee,Ee.viewport)}}else O.length>0&&Uu(q,O,E,B),rt&&Fe.render(E),Du(m,E,B);R!==null&&A===0&&(nt.updateMultisampleRenderTarget(R),nt.updateRenderTargetMipmap(R)),E.isScene===!0&&E.onAfterRender(_,E,B),_e.resetDefaultState(),M=-1,b=null,y.pop(),y.length>0?(p=y[y.length-1],Ve===!0&&de.setGlobalState(_.clippingPlanes,p.state.camera)):p=null,v.pop(),v.length>0?m=v[v.length-1]:m=null};function Uc(E,B,X,q){if(E.visible===!1)return;if(E.layers.test(B.layers)){if(E.isGroup)X=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(B);else if(E.isLight)p.pushLight(E),E.castShadow&&p.pushShadow(E);else if(E.isSprite){if(!E.frustumCulled||ze.intersectsSprite(E)){q&&Xe.setFromMatrixPosition(E.matrixWorld).applyMatrix4(ee);let ye=H.update(E),Le=E.material;Le.visible&&m.push(E,ye,Le,X,Xe.z,null)}}else if((E.isMesh||E.isLine||E.isPoints)&&(!E.frustumCulled||ze.intersectsObject(E))){let ye=H.update(E),Le=E.material;if(q&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),Xe.copy(E.boundingSphere.center)):(ye.boundingSphere===null&&ye.computeBoundingSphere(),Xe.copy(ye.boundingSphere.center)),Xe.applyMatrix4(E.matrixWorld).applyMatrix4(ee)),Array.isArray(Le)){let Ee=ye.groups;for(let qe=0,Ze=Ee.length;qe<Ze;qe++){let He=Ee[qe],ct=Le[He.materialIndex];ct&&ct.visible&&m.push(E,ye,ct,X,Xe.z,He)}}else Le.visible&&m.push(E,ye,Le,X,Xe.z,null)}}let le=E.children;for(let ye=0,Le=le.length;ye<Le;ye++)Uc(le[ye],B,X,q)}function Du(E,B,X,q){let O=E.opaque,le=E.transmissive,ye=E.transparent;p.setupLightsView(X),Ve===!0&&de.setGlobalState(_.clippingPlanes,X),q&&be.viewport(P.copy(q)),O.length>0&&oa(O,B,X),le.length>0&&oa(le,B,X),ye.length>0&&oa(ye,B,X),be.buffers.depth.setTest(!0),be.buffers.depth.setMask(!0),be.buffers.color.setMask(!0),be.setPolygonOffset(!1)}function Uu(E,B,X,q){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[q.id]===void 0&&(p.state.transmissionRenderTarget[q.id]=new ui(1,1,{generateMipmaps:!0,type:we.has("EXT_color_buffer_half_float")||we.has("EXT_color_buffer_float")?Cr:ni,minFilter:mi,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:dt.workingColorSpace}));let le=p.state.transmissionRenderTarget[q.id],ye=q.viewport||P;le.setSize(ye.z*_.transmissionResolutionScale,ye.w*_.transmissionResolutionScale);let Le=_.getRenderTarget(),Ee=_.getActiveCubeFace(),qe=_.getActiveMipmapLevel();_.setRenderTarget(le),_.getClearColor(F),z=_.getClearAlpha(),z<1&&_.setClearColor(16777215,.5),_.clear(),rt&&Fe.render(X);let Ze=_.toneMapping;_.toneMapping=Oi;let He=q.viewport;if(q.viewport!==void 0&&(q.viewport=void 0),p.setupLightsView(q),Ve===!0&&de.setGlobalState(_.clippingPlanes,q),oa(E,X,q),nt.updateMultisampleRenderTarget(le),nt.updateRenderTargetMipmap(le),we.has("WEBGL_multisampled_render_to_texture")===!1){let ct=!1;for(let bt=0,Vt=B.length;bt<Vt;bt++){let Dt=B[bt],Tt=Dt.object,We=Dt.geometry,Nt=Dt.material,pt=Dt.group;if(Nt.side===an&&Tt.layers.test(q.layers)){let Pn=Nt.side;Nt.side=ln,Nt.needsUpdate=!0,Fu(Tt,X,q,We,Nt,pt),Nt.side=Pn,Nt.needsUpdate=!0,ct=!0}}ct===!0&&(nt.updateMultisampleRenderTarget(le),nt.updateRenderTargetMipmap(le))}_.setRenderTarget(Le,Ee,qe),_.setClearColor(F,z),He!==void 0&&(q.viewport=He),_.toneMapping=Ze}function oa(E,B,X){let q=B.isScene===!0?B.overrideMaterial:null;for(let O=0,le=E.length;O<le;O++){let ye=E[O],Le=ye.object,Ee=ye.geometry,qe=ye.group,Ze=ye.material;Ze.allowOverride===!0&&q!==null&&(Ze=q),Le.layers.test(X.layers)&&Fu(Le,B,X,Ee,Ze,qe)}}function Fu(E,B,X,q,O,le){E.onBeforeRender(_,B,X,q,O,le),E.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),O.onBeforeRender(_,B,X,q,E,le),O.transparent===!0&&O.side===an&&O.forceSinglePass===!1?(O.side=ln,O.needsUpdate=!0,_.renderBufferDirect(X,B,q,O,E,le),O.side=Nn,O.needsUpdate=!0,_.renderBufferDirect(X,B,q,O,E,le),O.side=an):_.renderBufferDirect(X,B,q,O,E,le),E.onAfterRender(_,B,X,q,O,le)}function aa(E,B,X){B.isScene!==!0&&(B=Ce);let q=Pe.get(E),O=p.state.lights,le=p.state.shadowsArray,ye=O.state.version,Le=$.getParameters(E,O.state,le,B,X),Ee=$.getProgramCacheKey(Le),qe=q.programs;q.environment=E.isMeshStandardMaterial?B.environment:null,q.fog=B.fog,q.envMap=(E.isMeshStandardMaterial?qt:nn).get(E.envMap||q.environment),q.envMapRotation=q.environment!==null&&E.envMap===null?B.environmentRotation:E.envMapRotation,qe===void 0&&(E.addEventListener("dispose",ne),qe=new Map,q.programs=qe);let Ze=qe.get(Ee);if(Ze!==void 0){if(q.currentProgram===Ze&&q.lightsStateVersion===ye)return Bu(E,Le),Ze}else Le.uniforms=$.getUniforms(E),E.onBeforeCompile(Le,_),Ze=$.acquireProgram(Le,Ee),qe.set(Ee,Ze),q.uniforms=Le.uniforms;let He=q.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(He.clippingPlanes=de.uniform),Bu(E,Le),q.needsLights=mm(E),q.lightsStateVersion=ye,q.needsLights&&(He.ambientLightColor.value=O.state.ambient,He.lightProbe.value=O.state.probe,He.directionalLights.value=O.state.directional,He.directionalLightShadows.value=O.state.directionalShadow,He.spotLights.value=O.state.spot,He.spotLightShadows.value=O.state.spotShadow,He.rectAreaLights.value=O.state.rectArea,He.ltc_1.value=O.state.rectAreaLTC1,He.ltc_2.value=O.state.rectAreaLTC2,He.pointLights.value=O.state.point,He.pointLightShadows.value=O.state.pointShadow,He.hemisphereLights.value=O.state.hemi,He.directionalShadowMap.value=O.state.directionalShadowMap,He.directionalShadowMatrix.value=O.state.directionalShadowMatrix,He.spotShadowMap.value=O.state.spotShadowMap,He.spotLightMatrix.value=O.state.spotLightMatrix,He.spotLightMap.value=O.state.spotLightMap,He.pointShadowMap.value=O.state.pointShadowMap,He.pointShadowMatrix.value=O.state.pointShadowMatrix),q.currentProgram=Ze,q.uniformsList=null,Ze}function Nu(E){if(E.uniformsList===null){let B=E.currentProgram.getUniforms();E.uniformsList=Dr.seqWithValue(B.seq,E.uniforms)}return E.uniformsList}function Bu(E,B){let X=Pe.get(E);X.outputColorSpace=B.outputColorSpace,X.batching=B.batching,X.batchingColor=B.batchingColor,X.instancing=B.instancing,X.instancingColor=B.instancingColor,X.instancingMorph=B.instancingMorph,X.skinning=B.skinning,X.morphTargets=B.morphTargets,X.morphNormals=B.morphNormals,X.morphColors=B.morphColors,X.morphTargetsCount=B.morphTargetsCount,X.numClippingPlanes=B.numClippingPlanes,X.numIntersection=B.numClipIntersection,X.vertexAlphas=B.vertexAlphas,X.vertexTangents=B.vertexTangents,X.toneMapping=B.toneMapping}function dm(E,B,X,q,O){B.isScene!==!0&&(B=Ce),nt.resetTextureUnits();let le=B.fog,ye=q.isMeshStandardMaterial?B.environment:null,Le=R===null?_.outputColorSpace:R.isXRRenderTarget===!0?R.texture.colorSpace:As,Ee=(q.isMeshStandardMaterial?qt:nn).get(q.envMap||ye),qe=q.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,Ze=!!X.attributes.tangent&&(!!q.normalMap||q.anisotropy>0),He=!!X.morphAttributes.position,ct=!!X.morphAttributes.normal,bt=!!X.morphAttributes.color,Vt=Oi;q.toneMapped&&(R===null||R.isXRRenderTarget===!0)&&(Vt=_.toneMapping);let Dt=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,Tt=Dt!==void 0?Dt.length:0,We=Pe.get(q),Nt=p.state.lights;if(Ve===!0&&(Z===!0||E!==b)){let dn=E===b&&q.id===M;de.setState(q,E,dn)}let pt=!1;q.version===We.__version?(We.needsLights&&We.lightsStateVersion!==Nt.state.version||We.outputColorSpace!==Le||O.isBatchedMesh&&We.batching===!1||!O.isBatchedMesh&&We.batching===!0||O.isBatchedMesh&&We.batchingColor===!0&&O.colorTexture===null||O.isBatchedMesh&&We.batchingColor===!1&&O.colorTexture!==null||O.isInstancedMesh&&We.instancing===!1||!O.isInstancedMesh&&We.instancing===!0||O.isSkinnedMesh&&We.skinning===!1||!O.isSkinnedMesh&&We.skinning===!0||O.isInstancedMesh&&We.instancingColor===!0&&O.instanceColor===null||O.isInstancedMesh&&We.instancingColor===!1&&O.instanceColor!==null||O.isInstancedMesh&&We.instancingMorph===!0&&O.morphTexture===null||O.isInstancedMesh&&We.instancingMorph===!1&&O.morphTexture!==null||We.envMap!==Ee||q.fog===!0&&We.fog!==le||We.numClippingPlanes!==void 0&&(We.numClippingPlanes!==de.numPlanes||We.numIntersection!==de.numIntersection)||We.vertexAlphas!==qe||We.vertexTangents!==Ze||We.morphTargets!==He||We.morphNormals!==ct||We.morphColors!==bt||We.toneMapping!==Vt||We.morphTargetsCount!==Tt)&&(pt=!0):(pt=!0,We.__version=q.version);let Pn=We.currentProgram;pt===!0&&(Pn=aa(q,B,O));let Qs=!1,Ln=!1,Zr=!1,Bt=Pn.getUniforms(),Vn=We.uniforms;if(be.useProgram(Pn.program)&&(Qs=!0,Ln=!0,Zr=!0),q.id!==M&&(M=q.id,Ln=!0),Qs||b!==E){be.buffers.depth.getReversed()&&E.reversedDepth!==!0&&(E._reversedDepth=!0,E.updateProjectionMatrix()),Bt.setValue(D,"projectionMatrix",E.projectionMatrix),Bt.setValue(D,"viewMatrix",E.matrixWorldInverse);let wn=Bt.map.cameraPosition;wn!==void 0&&wn.setValue(D,xe.setFromMatrixPosition(E.matrixWorld)),Re.logarithmicDepthBuffer&&Bt.setValue(D,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(q.isMeshPhongMaterial||q.isMeshToonMaterial||q.isMeshLambertMaterial||q.isMeshBasicMaterial||q.isMeshStandardMaterial||q.isShaderMaterial)&&Bt.setValue(D,"isOrthographic",E.isOrthographicCamera===!0),b!==E&&(b=E,Ln=!0,Zr=!0)}if(O.isSkinnedMesh){Bt.setOptional(D,O,"bindMatrix"),Bt.setOptional(D,O,"bindMatrixInverse");let dn=O.skeleton;dn&&(dn.boneTexture===null&&dn.computeBoneTexture(),Bt.setValue(D,"boneTexture",dn.boneTexture,nt))}O.isBatchedMesh&&(Bt.setOptional(D,O,"batchingTexture"),Bt.setValue(D,"batchingTexture",O._matricesTexture,nt),Bt.setOptional(D,O,"batchingIdTexture"),Bt.setValue(D,"batchingIdTexture",O._indirectTexture,nt),Bt.setOptional(D,O,"batchingColorTexture"),O._colorsTexture!==null&&Bt.setValue(D,"batchingColorTexture",O._colorsTexture,nt));let Hn=X.morphAttributes;if((Hn.position!==void 0||Hn.normal!==void 0||Hn.color!==void 0)&&he.update(O,X,Pn),(Ln||We.receiveShadow!==O.receiveShadow)&&(We.receiveShadow=O.receiveShadow,Bt.setValue(D,"receiveShadow",O.receiveShadow)),q.isMeshGouraudMaterial&&q.envMap!==null&&(Vn.envMap.value=Ee,Vn.flipEnvMap.value=Ee.isCubeTexture&&Ee.isRenderTargetTexture===!1?-1:1),q.isMeshStandardMaterial&&q.envMap===null&&B.environment!==null&&(Vn.envMapIntensity.value=B.environmentIntensity),Ln&&(Bt.setValue(D,"toneMappingExposure",_.toneMappingExposure),We.needsLights&&pm(Vn,Zr),le&&q.fog===!0&&se.refreshFogUniforms(Vn,le),se.refreshMaterialUniforms(Vn,q,V,te,p.state.transmissionRenderTarget[E.id]),Dr.upload(D,Nu(We),Vn,nt)),q.isShaderMaterial&&q.uniformsNeedUpdate===!0&&(Dr.upload(D,Nu(We),Vn,nt),q.uniformsNeedUpdate=!1),q.isSpriteMaterial&&Bt.setValue(D,"center",O.center),Bt.setValue(D,"modelViewMatrix",O.modelViewMatrix),Bt.setValue(D,"normalMatrix",O.normalMatrix),Bt.setValue(D,"modelMatrix",O.matrixWorld),q.isShaderMaterial||q.isRawShaderMaterial){let dn=q.uniformsGroups;for(let wn=0,Fc=dn.length;wn<Fc;wn++){let vs=dn[wn];tt.update(vs,Pn),tt.bind(vs,Pn)}}return Pn}function pm(E,B){E.ambientLightColor.needsUpdate=B,E.lightProbe.needsUpdate=B,E.directionalLights.needsUpdate=B,E.directionalLightShadows.needsUpdate=B,E.pointLights.needsUpdate=B,E.pointLightShadows.needsUpdate=B,E.spotLights.needsUpdate=B,E.spotLightShadows.needsUpdate=B,E.rectAreaLights.needsUpdate=B,E.hemisphereLights.needsUpdate=B}function mm(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return w},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return R},this.setRenderTargetTextures=function(E,B,X){let q=Pe.get(E);q.__autoAllocateDepthBuffer=E.resolveDepthBuffer===!1,q.__autoAllocateDepthBuffer===!1&&(q.__useRenderToTexture=!1),Pe.get(E.texture).__webglTexture=B,Pe.get(E.depthTexture).__webglTexture=q.__autoAllocateDepthBuffer?void 0:X,q.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(E,B){let X=Pe.get(E);X.__webglFramebuffer=B,X.__useDefaultFramebuffer=B===void 0};let gm=D.createFramebuffer();this.setRenderTarget=function(E,B=0,X=0){R=E,w=B,A=X;let q=!0,O=null,le=!1,ye=!1;if(E){let Ee=Pe.get(E);if(Ee.__useDefaultFramebuffer!==void 0)be.bindFramebuffer(D.FRAMEBUFFER,null),q=!1;else if(Ee.__webglFramebuffer===void 0)nt.setupRenderTarget(E);else if(Ee.__hasExternalTextures)nt.rebindTextures(E,Pe.get(E.texture).__webglTexture,Pe.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){let He=E.depthTexture;if(Ee.__boundDepthTexture!==He){if(He!==null&&Pe.has(He)&&(E.width!==He.image.width||E.height!==He.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");nt.setupDepthRenderbuffer(E)}}let qe=E.texture;(qe.isData3DTexture||qe.isDataArrayTexture||qe.isCompressedArrayTexture)&&(ye=!0);let Ze=Pe.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(Ze[B])?O=Ze[B][X]:O=Ze[B],le=!0):E.samples>0&&nt.useMultisampledRTT(E)===!1?O=Pe.get(E).__webglMultisampledFramebuffer:Array.isArray(Ze)?O=Ze[X]:O=Ze,P.copy(E.viewport),L.copy(E.scissor),U=E.scissorTest}else P.copy(ve).multiplyScalar(V).floor(),L.copy(J).multiplyScalar(V).floor(),U=ce;if(X!==0&&(O=gm),be.bindFramebuffer(D.FRAMEBUFFER,O)&&q&&be.drawBuffers(E,O),be.viewport(P),be.scissor(L),be.setScissorTest(U),le){let Ee=Pe.get(E.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_CUBE_MAP_POSITIVE_X+B,Ee.__webglTexture,X)}else if(ye){let Ee=B;for(let qe=0;qe<E.textures.length;qe++){let Ze=Pe.get(E.textures[qe]);D.framebufferTextureLayer(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0+qe,Ze.__webglTexture,X,Ee)}}else if(E!==null&&X!==0){let Ee=Pe.get(E.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,Ee.__webglTexture,X)}M=-1},this.readRenderTargetPixels=function(E,B,X,q,O,le,ye,Le=0){if(!(E&&E.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ee=Pe.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&ye!==void 0&&(Ee=Ee[ye]),Ee){be.bindFramebuffer(D.FRAMEBUFFER,Ee);try{let qe=E.textures[Le],Ze=qe.format,He=qe.type;if(!Re.textureFormatReadable(Ze)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Re.textureTypeReadable(He)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}B>=0&&B<=E.width-q&&X>=0&&X<=E.height-O&&(E.textures.length>1&&D.readBuffer(D.COLOR_ATTACHMENT0+Le),D.readPixels(B,X,q,O,Ne.convert(Ze),Ne.convert(He),le))}finally{let qe=R!==null?Pe.get(R).__webglFramebuffer:null;be.bindFramebuffer(D.FRAMEBUFFER,qe)}}},this.readRenderTargetPixelsAsync=async function(E,B,X,q,O,le,ye,Le=0){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ee=Pe.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&ye!==void 0&&(Ee=Ee[ye]),Ee)if(B>=0&&B<=E.width-q&&X>=0&&X<=E.height-O){be.bindFramebuffer(D.FRAMEBUFFER,Ee);let qe=E.textures[Le],Ze=qe.format,He=qe.type;if(!Re.textureFormatReadable(Ze))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Re.textureTypeReadable(He))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let ct=D.createBuffer();D.bindBuffer(D.PIXEL_PACK_BUFFER,ct),D.bufferData(D.PIXEL_PACK_BUFFER,le.byteLength,D.STREAM_READ),E.textures.length>1&&D.readBuffer(D.COLOR_ATTACHMENT0+Le),D.readPixels(B,X,q,O,Ne.convert(Ze),Ne.convert(He),0);let bt=R!==null?Pe.get(R).__webglFramebuffer:null;be.bindFramebuffer(D.FRAMEBUFFER,bt);let Vt=D.fenceSync(D.SYNC_GPU_COMMANDS_COMPLETE,0);return D.flush(),await jf(D,Vt,4),D.bindBuffer(D.PIXEL_PACK_BUFFER,ct),D.getBufferSubData(D.PIXEL_PACK_BUFFER,0,le),D.deleteBuffer(ct),D.deleteSync(Vt),le}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(E,B=null,X=0){let q=Math.pow(2,-X),O=Math.floor(E.image.width*q),le=Math.floor(E.image.height*q),ye=B!==null?B.x:0,Le=B!==null?B.y:0;nt.setTexture2D(E,0),D.copyTexSubImage2D(D.TEXTURE_2D,X,0,0,ye,Le,O,le),be.unbindTexture()};let xm=D.createFramebuffer(),_m=D.createFramebuffer();this.copyTextureToTexture=function(E,B,X=null,q=null,O=0,le=null){le===null&&(O!==0?(yr("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),le=O,O=0):le=0);let ye,Le,Ee,qe,Ze,He,ct,bt,Vt,Dt=E.isCompressedTexture?E.mipmaps[le]:E.image;if(X!==null)ye=X.max.x-X.min.x,Le=X.max.y-X.min.y,Ee=X.isBox3?X.max.z-X.min.z:1,qe=X.min.x,Ze=X.min.y,He=X.isBox3?X.min.z:0;else{let Hn=Math.pow(2,-O);ye=Math.floor(Dt.width*Hn),Le=Math.floor(Dt.height*Hn),E.isDataArrayTexture?Ee=Dt.depth:E.isData3DTexture?Ee=Math.floor(Dt.depth*Hn):Ee=1,qe=0,Ze=0,He=0}q!==null?(ct=q.x,bt=q.y,Vt=q.z):(ct=0,bt=0,Vt=0);let Tt=Ne.convert(B.format),We=Ne.convert(B.type),Nt;B.isData3DTexture?(nt.setTexture3D(B,0),Nt=D.TEXTURE_3D):B.isDataArrayTexture||B.isCompressedArrayTexture?(nt.setTexture2DArray(B,0),Nt=D.TEXTURE_2D_ARRAY):(nt.setTexture2D(B,0),Nt=D.TEXTURE_2D),D.pixelStorei(D.UNPACK_FLIP_Y_WEBGL,B.flipY),D.pixelStorei(D.UNPACK_PREMULTIPLY_ALPHA_WEBGL,B.premultiplyAlpha),D.pixelStorei(D.UNPACK_ALIGNMENT,B.unpackAlignment);let pt=D.getParameter(D.UNPACK_ROW_LENGTH),Pn=D.getParameter(D.UNPACK_IMAGE_HEIGHT),Qs=D.getParameter(D.UNPACK_SKIP_PIXELS),Ln=D.getParameter(D.UNPACK_SKIP_ROWS),Zr=D.getParameter(D.UNPACK_SKIP_IMAGES);D.pixelStorei(D.UNPACK_ROW_LENGTH,Dt.width),D.pixelStorei(D.UNPACK_IMAGE_HEIGHT,Dt.height),D.pixelStorei(D.UNPACK_SKIP_PIXELS,qe),D.pixelStorei(D.UNPACK_SKIP_ROWS,Ze),D.pixelStorei(D.UNPACK_SKIP_IMAGES,He);let Bt=E.isDataArrayTexture||E.isData3DTexture,Vn=B.isDataArrayTexture||B.isData3DTexture;if(E.isDepthTexture){let Hn=Pe.get(E),dn=Pe.get(B),wn=Pe.get(Hn.__renderTarget),Fc=Pe.get(dn.__renderTarget);be.bindFramebuffer(D.READ_FRAMEBUFFER,wn.__webglFramebuffer),be.bindFramebuffer(D.DRAW_FRAMEBUFFER,Fc.__webglFramebuffer);for(let vs=0;vs<Ee;vs++)Bt&&(D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Pe.get(E).__webglTexture,O,He+vs),D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Pe.get(B).__webglTexture,le,Vt+vs)),D.blitFramebuffer(qe,Ze,ye,Le,ct,bt,ye,Le,D.DEPTH_BUFFER_BIT,D.NEAREST);be.bindFramebuffer(D.READ_FRAMEBUFFER,null),be.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else if(O!==0||E.isRenderTargetTexture||Pe.has(E)){let Hn=Pe.get(E),dn=Pe.get(B);be.bindFramebuffer(D.READ_FRAMEBUFFER,xm),be.bindFramebuffer(D.DRAW_FRAMEBUFFER,_m);for(let wn=0;wn<Ee;wn++)Bt?D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Hn.__webglTexture,O,He+wn):D.framebufferTexture2D(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,Hn.__webglTexture,O),Vn?D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,dn.__webglTexture,le,Vt+wn):D.framebufferTexture2D(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,dn.__webglTexture,le),O!==0?D.blitFramebuffer(qe,Ze,ye,Le,ct,bt,ye,Le,D.COLOR_BUFFER_BIT,D.NEAREST):Vn?D.copyTexSubImage3D(Nt,le,ct,bt,Vt+wn,qe,Ze,ye,Le):D.copyTexSubImage2D(Nt,le,ct,bt,qe,Ze,ye,Le);be.bindFramebuffer(D.READ_FRAMEBUFFER,null),be.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else Vn?E.isDataTexture||E.isData3DTexture?D.texSubImage3D(Nt,le,ct,bt,Vt,ye,Le,Ee,Tt,We,Dt.data):B.isCompressedArrayTexture?D.compressedTexSubImage3D(Nt,le,ct,bt,Vt,ye,Le,Ee,Tt,Dt.data):D.texSubImage3D(Nt,le,ct,bt,Vt,ye,Le,Ee,Tt,We,Dt):E.isDataTexture?D.texSubImage2D(D.TEXTURE_2D,le,ct,bt,ye,Le,Tt,We,Dt.data):E.isCompressedTexture?D.compressedTexSubImage2D(D.TEXTURE_2D,le,ct,bt,Dt.width,Dt.height,Tt,Dt.data):D.texSubImage2D(D.TEXTURE_2D,le,ct,bt,ye,Le,Tt,We,Dt);D.pixelStorei(D.UNPACK_ROW_LENGTH,pt),D.pixelStorei(D.UNPACK_IMAGE_HEIGHT,Pn),D.pixelStorei(D.UNPACK_SKIP_PIXELS,Qs),D.pixelStorei(D.UNPACK_SKIP_ROWS,Ln),D.pixelStorei(D.UNPACK_SKIP_IMAGES,Zr),le===0&&B.generateMipmaps&&D.generateMipmap(Nt),be.unbindTexture()},this.initRenderTarget=function(E){Pe.get(E).__webglFramebuffer===void 0&&nt.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?nt.setTextureCube(E,0):E.isData3DTexture?nt.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?nt.setTexture2DArray(E,0):nt.setTexture2D(E,0),be.unbindTexture()},this.resetState=function(){w=0,A=0,R=null,be.reset(),_e.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ti}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=dt._getDrawingBufferColorSpace(e),t.unpackColorSpace=dt._getUnpackColorSpace()}};var $e=[{name:"Sweetwater",kind:"farm",title:"Sweetwater Farm",goods:"Grain",rate:14,through:35},{name:"Copper Bend",kind:"town",title:"Copper Bend",goods:"Mail",rate:16,through:39},{name:"Blackridge",kind:"mine",title:"Blackridge Mine",goods:"Coal",rate:19,through:43},{name:"Iron Creek",kind:"works",title:"Iron Creek Works",goods:"Tools",rate:22,through:42}],zs=new di([[0,0],[42,0],[91,-4],[143,-25],[162,-68],[162,-116],[162,-164],[128,-197],[68,-227],[30,-232],[-13,-232],[-56,-232],[-116,-211],[-159,-176],[-164,-136],[-164,-94],[-164,-48],[-135,-14],[-93,-14],[-48,-1]].map(([n,e])=>new C(n,0,e)),!0);zs.arcLengthDivisions=3200;var yt=zs.getLength();function Yt(n){let e=Be.euclideanModulo(n,yt)/yt,t=zs.getPointAt(e),i=zs.getTangentAt(e);return{x:t.x,z:t.z,yaw:Math.atan2(-i.z,i.x),dx:i.x,dz:i.z}}var Pd=zs.getLengths(3200);$e.forEach((n,e)=>Object.assign(n,{s:Pd[e*800]},Yt(Pd[e*800])));var zo=8.57,Vo=$e.map((n,e)=>{let t=($e[e+1]?.s??yt)-n.s;return{start:n.s+.34*t,end:n.s+.72*t}}),zt=(n,e,t)=>({x:n.x+e*n.dx-t*n.dz,z:n.z+e*n.dz+t*n.dx}),kn=n=>63+Math.sin(n*.046)*10+Math.sin(n*.013)*16,Wt=Be.clamp;function At(n){return()=>(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296}var Fr=new Float32Array(281*261).fill(4096);for(let n=0;n<yt;n+=2){let e=Yt(n),t=Math.round((e.x+280)/2),i=Math.round((e.z+380)/2);for(let s=i-29;s<=i+29;s++)for(let r=t-29;r<=t+29;r++){let o=s*281+r;Fr[o]=Math.min(Fr[o],(r*2-280-e.x)**2+(s*2-380-e.z)**2,1e6)}}function Vs(n,e){let t=(n+280)/2,i=(e+380)/2,s=Math.floor(t),r=Math.floor(i);if(s<0||s>=280||r<0||r>=260)return 56;let o=r*281+s;return Math.sqrt(Be.lerp(Be.lerp(Fr[o],Fr[o+1],t-s),Be.lerp(Fr[o+281],Fr[o+282],t-s),i-r))}function xi(n,e){let t=Math.abs(n-kn(e)),i=Math.min(...$e.map(o=>Math.hypot(o.x-n,o.z-e))),s=4.8+Math.sin(n*.044+e*.027)*3.5+Math.cos(e*.094+n*.02)*2.45+Math.sin(.14*n+.056*e)*.85,r=Be.smoothstep(Vs(n,e),4,40)*Be.smoothstep(i,40,74);return-.46+s*r*Be.smoothstep(t,12,30)-(1-Be.smoothstep(t,5.4,15))*6}var Ld=new Bn,jx=new Cn(1,0),Qx=new Cn(1,1),Qh=new Map,eu=new Map,Bd=new Ht({vertexColors:!0,side:an});Bd.shadowSide=Nn;function Go(n,e=1){return new Te(n).multiplyScalar(e)}var ls=new C,Dd=new C(0,1,0),Ho=new St,e_=new An,Ud=new C,tu=new Qe,Nr=new C,cs=new C,Fd=new Ke;function Nd(n){return n.isColor?n:(eu.has(n)||eu.set(n,new Te(n)),eu.get(n))}var Ct=class{constructor(){this.p=[],this.n=[],this.c=[],this.i=[]}push(e,t,i,s,r,o,a,l,c=0,h=0,u=0){let f=Nd(l),d=this.p.length/3;tu.compose(ls.set(t,i,s),c.isQuaternion?c:Ho.setFromEuler(e_.set(c,h,u,"YXZ")),Ud.set(r,o,a)),Fd.getNormalMatrix(tu);let{position:g,normal:x}=e.attributes;for(let m=0;m<g.count;m++){Nr.fromBufferAttribute(g,m).applyMatrix4(tu),cs.fromBufferAttribute(x,m).applyNormalMatrix(Fd);let p=1+g.getY(m)*.112;this.p.push(Nr.x,Nr.y,Nr.z),this.n.push(cs.x,cs.y,cs.z),this.c.push(f.r*p,f.g*p,f.b*p)}if(e.index)for(let m=0;m<e.index.count;m++)this.i.push(e.index.array[m]+d);else for(let m=0;m<g.count;m++)this.i.push(m+d)}box(e,t,i,s,r,o,a,l=0,c=0,h=0){this.push(Ld,e,t,i,s,r,o,a,c,l,h)}ball(e,t,i,s,r,o,a,l=0,c=!1){this.push(c?Qx:jx,e,t,i,s,r,o,a,0,l)}tube(e,t,i,s,r,o,a,l=10,c=0,h=0,u=0){let f=+(s/r).toFixed(3),d=f+"-"+l;Qh.has(d)||Qh.set(d,new Fi(f,1,1,l)),this.push(Qh.get(d),e,t,i,r,o,r,a,c,u,h)}rod(e,t,i,s,r,o,a,l,c=a,h=10){ls.set(s-e,r-t,o-i);let u=ls.length();Ho.setFromUnitVectors(Dd,ls.normalize()),this.tube((e+s)/2,(t+r)/2,(i+o)/2,c,a,u,l,h,Ho)}beam(e,t,i,s,r,o,a,l,c=a){ls.set(s-e,r-t,o-i);let h=ls.length();h<1e-5||(Ho.setFromUnitVectors(Dd,ls.normalize()),this.push(Ld,(e+s)/2,(t+r)/2,(i+o)/2,a,h,c,l,Ho))}tri(e,t,i,s,r=s,o=s){let a=this.p.length/3;cs.subVectors(ls.set(...t),Nr.set(...e)).cross(Ud.set(...i).sub(Nr)).normalize(),this.p.push(...e,...t,...i),this.i.push(a,a+1,a+2);for(let l of[s,r,o]){let c=Nd(l);this.c.push(c.r,c.g,c.b),this.n.push(cs.x,cs.y,cs.z)}}quad(e,t,i,s,r){this.tri(e,t,i,r),this.tri(e,i,s,r)}finish(e,t=!0,i=!0,s=Bd){if(!this.p.length)return;let r=new mt;for(let[a,l]of[["position",this.p],["normal",this.n],["color",this.c]])r.setAttribute(a,new Je(l,3));r.setIndex(this.i);let o=new lt(r,s);return o.castShadow=t,o.receiveShadow=i,e.add(o),this.p=[],this.n=[],this.c=[],this.i=[],o}};function si(n,e,t,i,s,r,o,a="#fce5a5",l="#402817",c=0){let h=document.createElement("canvas"),u=o.length===1?.25:1,f=Math.max(64,Math.round(512*r/s));h.width=512*u,h.height=Math.round(f*u);let d=h.getContext("2d");d.scale(u,u),d.fillStyle=a,d.fillRect(0,0,512,f),d.strokeStyle=l,d.lineWidth=6,d.strokeRect(8,8,496,f-16),d.fillStyle=l,d.font="800 "+Math.round(f*.65)+"px Besley, Georgia",d.textAlign="center",d.textBaseline="middle",d.fillText(o,256,f*.49,466);let g=new xn(h);g.colorSpace=Ot,g.anisotropy=4;let x=o==="W"?new Di({map:g}):new Ht({map:g}),m=new lt(new on(s,r),x);m.position.set(e,t,i),m.rotation.y=c,n.add(m)}function Od(){let n=document.createElement("canvas");n.width=n.height=512;let e=n.getContext("2d"),t=At(6751);e.fillStyle="#dddacf",e.fillRect(0,0,512,512);for(let s=0;s<1800;s++){let r=t()*512,o=t()*512,a=t()<.57;e.fillStyle=a?"#fffefa3f":"#89633635";for(let l=0;l<7;l++){let c=(r+t()*30)%512,h=(o+t()*21)%512,u=1.2+t()**2*7;e.beginPath(),e.moveTo(c,h),e.lineTo(c+u,h-.57*u),e.lineTo(c+u*.58,h+1.9),e.fill()}}let i=new xn(n);return i.wrapS=i.wrapT=ts,i.repeat.set(1050/23,920/23),i.anisotropy=4,i}var kd=new on(1,1).rotateX(-Math.PI/2);function zd(n,e){let i=new Uint8Array(16384).fill(255);for(let r=0;r<64;r++)for(let o=0;o<64;o++){let a=Math.abs((r+.5)/64*2-1),l=Math.abs((o+.5)/64*2-1),c=(a**n+l**n)**(1/n);i[4*(o*64+r)+3]=Math.round(255*(1-Be.smoothstep(c,.26,1)))}let s=new ns(i,64,64);return s.magFilter=s.minFilter=mn,s.needsUpdate=!0,new Di({map:s,transparent:!0,color:2627342,opacity:e,depthWrite:!1})}var t_=zd(2,.51),Vd=zd(6,.59);function Hd(n){n.forEach((e,t)=>{let i=new lt(kd,Vd);i.scale.set(t===0?8.45:t===1?5.44:7.4,1,3.71),i.position.y=-.116,e.add(i)})}function Gd(n,e){let t=[[-5,-3.41,33.14,4.48],[16.16,-5.41,7.42,6.2]],i=[];for(let s of[-1.5,1.5])for(let r of[-1.5,1.5])i.push([16.16+s,-5.41+r,1.85,1.85]);if(e===0&&(t.push([-13,-12,15.2,15.95],[17,-26,11,10]),i.push([-20.4,-13,7.9,7.9],[-24.7,-14,7.6,7.6],[2.16,-15.77,5.6,5.6])),e===1)for(let s=0;s<6;s++)t.push([(s-2.7)*9.27,-13.3,12,14]);if(e===2){t.push([4.1,-11.51,9.4,7],[-13,-8.4,18,10]);for(let s of[-3,1,5])i.push([s,-5.45,4.61,3.2])}e===3&&t.push([-8,-17,43,23],[-7,-7.64,12,9.5],[-16,-6,10.3,5.9],[5,-7,11.5,8.3]),n.userData.pads&&i.push(...n.userData.pads);for(let[s,r]of[[t,Vd],[i,t_]]){let o=new un(kd,r,s.length),a=new Qe;s.forEach(([l,c,h,u,f=0],d)=>{a.makeRotationY(f).scale(new C(h,1,u)).setPosition(l,.041,c),o.setMatrixAt(d,a)}),n.add(o)}}var hc=Math.PI,Br=-3.58,n_=`
uniform float riverTick;
varying vec2 waterPos;
float riverhash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*.1021);
  q+=dot(q,q.yzx+31.71);
  return fract((q.x+q.y)*q.z);
}
float wavelet(vec2 p){
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(riverhash(i),riverhash(i+vec2(1.,0.)),f.x),mix(riverhash(i+vec2(0.,1.)),riverhash(i+1.),f.x),f.y);
}
vec3 surfacePaint(vec2 pos){
  float z=pos.y;
  float dx=pos.x-63.-sin(z*.046)*10.-sin(z*.013)*16.;
  float t=riverTick;
  vec2 p=vec2(dx,z-.95*t);
  float streak=wavelet(p*vec2(.55,.25)+2.);
  float breeze=wavelet(p*vec2(1.34,.76)+vec2(sin(t*.32+dx),-.7*t));
  float shore=abs(dx)+.82*streak+.43*breeze;
  float edge=smoothstep(5.2,10.6,shore);
  float terrace=floor(7.*(streak*.57+breeze*.43))*.143;
  vec3 color=mix(vec3(.012,.146,.207),vec3(.024,.32,.386),terrace);
  color=mix(color,vec3(.135,.558,.468),edge);
  color=mix(color,vec3(.61,.709,.424),smoothstep(9.58,11.07,shore));
  vec2 w=vec2(dx*.93,z*5.7-2.15*t);
  float highlight=wavelet(w+vec2(.7*sin(z+.4*t),3.*breeze));
  float shine=smoothstep(.79,.879,highlight)*smoothstep(.34,.71,streak);
  float foam=smoothstep(9.88,10.1,shore+highlight*.55)*smoothstep(.32,.62,breeze);
  color+=vec3(.75,.84,.83)*(shine+.33*foam);
  color+=vec3(.08,.12,.13)*smoothstep(.735,.82,wavelet(vec2(dx*4.35,z*.72-2.05*t)+streak*1.1));
  return color;
}
`;function i_(n){let e={value:0},t=new on(34,940,22,520).rotateX(-hc/2).translate(0,Br,-116),i=t.attributes.position;for(let o=0;o<i.count;o++)i.setX(o,i.getX(o)+kn(i.getZ(o)));let s=new Ht({color:16777215});s.onBeforeCompile=o=>{o.uniforms.riverTick=e,o.vertexShader=`uniform float riverTick; varying vec2 waterPos;
`+o.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      waterPos=position.xz;
      transformed.y+=.032*sin(position.x*2.1+position.z*1.3-riverTick*2.4);
    `),o.fragmentShader=n_+o.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      diffuseColor.rgb=surfacePaint(waterPos);
    `)};let r=new lt(t,s);return r.receiveShadow=!0,n.add(r),e}function Wd(n,e,t){let{widthSegments:i,heightSegments:s,width:r,height:o}=n.parameters,a=(e/r+.5)*i,l=((t+116)/o+.5)*s,c=Math.floor(a),h=Math.floor(l),u=a-c,f=l-h,d=h*(i+1)+c,g=n.attributes.position;return u+f<1?g.getY(d)*(1-u-f)+g.getY(d+1)*u+g.getY(d+i+1)*f:g.getY(d+i+2)*(u+f-1)+g.getY(d+1)*(1-f)+g.getY(d+i+1)*(1-u)}function s_(n,e){let t=At(6405),i=[7754562,11239778,6834498,12884593,11965049],s=r=>r[Math.floor(t()*r.length)];for(let r=0;r<9;r++){let o=new Ct,a=new Ct;for(let l=0;l<71;l++){let c=r*47-330+t()*47,h=t()<.5?-1:1,u=9.7+t()*2.91,f=kn(c)+h*u,d=Vs(f,c)<2.5;if(t()<.48||d){let x=.4+t()**2*1.34;for(let m=0;m<5;m++){let p=f+(t()-.5)*2.2,v=c+(t()-.5)*3.51,y=Wd(e,p,v),_=(.22+t()*.82)*x,T=s(i);y<Br-1||(o.ball(p,y-.16*_,v,_*.94,_*(.77+t()*.54),_*1.4,T,t()*hc),y<Br+.8&&_>.53&&o.ball(p,y+_*.48,v,_*.75,_*.38,_*.89,Go(T,1.24),t()*hc))}}else for(let x=0;x<18;x++){let m=f+1.65*(t()-.5),p=c+3.87*(t()-.5),v=Wd(e,m,p)-.03;if(v<Br-.78)continue;let y=.45+t()**2*1.32;for(let _=0;_<4;_++){let T=t()*.86-.43,w=t()*.86-.43;a.tri([m-.065,v,p-.045],[m+.065,v,p+.045],[m+T,v+y*(.48+.55*t()),p+w],4215851,6389818,s([12502599,10789683,9418052,15056467]))}x%6===0&&(o.tube(m,v+y*.5,p,.018,.029,y,4874277,4),o.tube(m,v+y,p,.061,.07,.37,9782048,5))}}o.finish(n),a.finish(n,!1)}}function r_(n){let e=Br+1.07,t=8474671,i=5454119,s=new Ct,r=new $t;r.position.set(kn(-17)-6.2,e,-17),r.rotation.y=-.25,n.add(r);for(let o=-12;o<=12;o++)s.box(0,0,o*.35,3.55,.18,.324,Go(t,.84+(o+12)%5*.136));for(let o of[-1,1])for(let a of[-3.97,0,3.97])s.tube(o*1.48,-.93,a,.17,.21,3.67,i,8),s.tube(o*1.48,.71,a,.182,.182,.17,15719349,8);for(let o=0;o<5;o++)s.box(-2-o*.46,.09+o*.18,0,.49,.16,1.8,t,0,0,-.33);for(let o=0;o<5;o++){let a=-1.03+o%2*1.1,l=o<3?-2.25:2.44,c=o===2?1.56:.6;s.box(a,c,l,.97,.94,.94,13076033);for(let h of[-1,1])s.box(a,c,l+h*.36,.99,.97,.08,i)}s.finish(r)}function o_(n){let e=new $t,t=new Ct,i=6698792,s=16772542,r=16775913,o=12727840,a=2567473,l=2773080;n.add(e),t.box(0,.16,0,3.85,1.24,11.7,i),t.box(0,.53,0,3.96,.42,11.74,o),t.box(0,.84,0,4.88,.26,11.93,s),t.box(0,1.99,-.23,3.66,2.19,8.69,s),t.box(0,3.19,-.13,4.96,.28,10.72,r),t.box(0,3.38,-.13,5.03,.11,10.83,o),t.box(0,4.26,1.24,2.87,1.8,3.6,s),t.box(0,5.2,1.24,3.43,.22,4.27,o);for(let f of[-1,1]){t.box(1.48*f,4.55,1.24,.1,.93,3.11,l);for(let d of[-.23,.7,1.67,2.66])t.box(1.54*f,4.55,d,.14,1.05,.11,r);t.box(.68*f,4.53,3.07,1.15,.91,.16,l),t.box(.71*f,1.97,4.15,1.17,2.02,.19,o);for(let d=0;d<7;d++)t.box(f*1.86,2.11,-3.79+d*1.21,.113,1.12,.8,l),t.box(f*2.24,2.03,-4.51+d*1.5,.092,2.18,.092,o);for(let d=0;d<15;d++)t.box(f*2.33,3.83,-4.96+d*.71,.068,.91,.064,s);t.box(f*2.33,4.26,0,.095,.094,10.08,i),t.tube(f*1.29,5.37,-1.57,.301,.345,4.04,a,10);for(let d of[6.72,7.24])t.tube(f*1.29,d,-1.57,.36,.36,.15,14456372,10);t.tube(f*1.29,7.53,-1.57,.51,.31,.46,a,10),t.tube(f*1.29,7.77,-1.57,.52,.52,.094,o,10)}t.tube(0,6.32,1.12,.045,.066,2.53,a,6),t.tri([0,7.59,1.12],[0,6.78,1.12],[-1.61,7.16,.78],o),t.finish(e),si(e,0,3.49,5.29,3.56,.66,"DAKOTA","#fff7dd","#972d18");let c=new Ct;for(let f=0;f<12;f++){let d=hc*f/6,g=1.31*Math.cos(d),x=1.31*Math.sin(d);c.box(0,g,x,3.51,.43,.129,o,0,d);for(let m of[-1,1])c.beam(1.56*m,0,0,1.56*m,g,x,.102,i)}c.box(0,0,0,3.99,.35,.35,a);let h=c.finish(e);h.position.set(0,1.15,-6.54);let u=[];for(let f of[-1,1])for(let d=0;d<6;d++){let g=new lt(new Cn(1,0),new Ht({color:11639941,transparent:!0,opacity:.4,depthWrite:!1}));e.add(g),u.push({a:g,j:d,side:f})}return f=>{let d=-17.7+Math.sin(f*.17)*1.35;e.position.set(kn(d)+.61,Br+.076*Math.sin(f*1.86),d),e.rotation.set(.008*Math.cos(f*1.32),.26+.045*Math.cos(f*.22),.017*Math.sin(f*1.29)),h.rotation.x=f*.66;for(let{a:g,j:x,side:m}of u){let p=(f*.37+x/6+m*.041+1)%1;g.position.set(m*1.29-p*p*4,7.98+p*2.7,-1.57+p*.76),g.scale.setScalar(.19+p*1.02),g.material.opacity=.37*(1-p)}}}function Xd(n,e){let t=i_(n);s_(n,e),r_(n);let i=o_(n);return s=>{t.value=s,i(s)}}function qd(n){let e={value:0},t={value:0},i={value:0},s=new lt(new Rs(680,48,24),new jt({side:ln,depthWrite:!1,uniforms:{time:e,dusk:t,night:i},vertexShader:`
      varying vec3 dir;
      void main() {
        dir=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,fragmentShader:`
      varying vec3 dir;
      uniform float time,dusk,night;
      float hash(vec2 p){
        vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float haze(vec2 p){
        vec2 i=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        vec3 d=normalize(dir);
        float alt=clamp(d.y,0.,1.);
        vec3 color=mix(vec3(1.,.843,.616),vec3(.329,.715,.963),smoothstep(-.044,.166,alt));
        color=mix(color,vec3(.074,.31,.713),smoothstep(.092,.49,alt));
        vec3 amber=mix(vec3(1.,.40,.114),vec3(.70,.135,.21),smoothstep(.017,.16,alt));
        amber=mix(amber,vec3(.11,.056,.266),smoothstep(.058,.35,alt));
        vec3 cobalt=mix(vec3(.085,.07,.21),vec3(.006,.013,.065),smoothstep(.016,.34,alt));
        color=mix(mix(color,amber,dusk),cobalt,night);
        vec2 grid=vec2(atan(d.z,d.x),alt)*85.;
        float luck=hash(floor(grid));
        float stars=1.-smoothstep(.03,.151,length(fract(grid)-.5));
        color+=stars*step(.952,luck)*smoothstep(.08,.2,alt)*night;
        vec2 p=1.29*d.xz/(alt+.033)+vec2(time*.021,0.);
        float cloud=.59*haze(p)+.26*haze(2.1*p+13.)+.15*haze(p*4.4+2.);
        float cover=smoothstep(.533,.568,cloud)*smoothstep(.05,.149,alt);
        vec3 vapor=mix(vec3(.832,.818,.77),vec3(1.,.983,.90),smoothstep(.56,.685,cloud));
        vapor=mix(vapor,mix(vec3(.98,.33,.075),vec3(.39,.078,.169),smoothstep(.553,.617,cloud)),dusk);
        color=mix(color,mix(vapor,vec3(.033,.036,.107),night),cover);
        float sun=max(dot(d,normalize(vec3(.868,.22-.094*dusk,-.49))),0.);
        float moon=max(dot(d,normalize(vec3(-.545,.143,-.838))),0.);
        color+=(vec3(.98,.48,.14)*pow(sun,32.)*.47+smoothstep(.99931,.99943,sun)*vec3(1.,1.,.72))*(1.-night);
        color+=night*(pow(moon,129.)*.18+smoothstep(.99952,.9996,moon))*vec3(.75,.89,1.);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }
    `}));return n.add(s),(r,o,a,l)=>{s.position.copy(r),e.value=o,t.value=a,i.value=l}}function Yd(n){let e=new Ct,t=At(1976803),i=[12412474,11555121,11425591,12347709];for(let s=0;s<92;s++){let r=s*2.4,o=332+t()*97,a=Math.cos(r)*o,l=-116+Math.sin(r)*o*.91,c=i[s%4],h=22+t()**2*57,u=8+t()*15,f=t()*3;if(e.tube(a,3,l,u+26,u+57,20,11166787,8,0,0,f),e.tube(a,h*.24+2,l,u+4,u+36,h*.48,Go(c,.84),8,0,0,f),e.tube(a,h*.58,l,u+1,u+5,h*.27,c,8,0,0,f),e.tube(a,h*.734,l,u+.7,u+1.4,h*.055,14977609,8,0,0,f),e.tube(a,h*.85,l,u,u+1,h*.2,c,8,0,0,f),e.tube(a,h*.959,l,u*.91,u+1.02,h*.047,15904622,8,0,0,f),s%3===0){let d=a+u+7;e.tube(d,h*.32,l,6,13,h*.9,11031096,7),e.tube(d,h*.795,l,5.55,6.2,h*.076,15702106,7)}}e.finish(n,!1,!1)}var kr=Math.PI*2,Jd=new C(0,1,0),Yn=new C,hs=new C,Or=new C,uc=new C,a_=[6128183,7771452,4615732,8033087,8886345,10331975,5865534],l_=[2382150,3497541,3564364,3302741],c_;function h_(){let n=document.createElement("canvas"),e=At(2041);n.width=512,n.height=256;let t=n.getContext("2d");function i(a,l,c,h,u){t.strokeStyle="#685438",t.lineWidth=u,t.beginPath(),t.moveTo(a,l),t.lineTo(c,h),t.stroke()}function s(a,l,c,h,u,f){let d=Math.floor(f);t.fillStyle="rgb("+d+","+d+","+Math.round(d*.92)+")",t.beginPath(),t.ellipse(a,l,c,h,u,0,kr),t.fill()}for(let a=0;a<28;a++){let l=a*2.4,c=45+57*e(),h=128+Math.cos(l)*c,u=126+Math.sin(l)*c;i(128,163,h,u,2.4);for(let f=0;f<36;f++){let d=e()*kr,g=51*Math.sqrt(e()),x=h+Math.cos(d)*g,m=u+Math.sin(d)*g;Math.hypot(x-128,m-128)>111+e()*13||s(x,m,3.5+e()*4.5,5+e()*7,d,143+106*e())}}for(let a=0;a<158;a++)s(128+(e()-.5)*109,128+(e()-.5)*119,6+e()*4,7+e()*7,e()*kr,163+88*e());i(384,248,384,23,5);for(let a of[-1,1])for(let l=0;l<16;l++){let c=l/16,h=225-190*c,u=a*(107-75*c)*(.8+e()*.22);i(384,h,384+u,h-43,2.7);for(let f=0;f<66;f++){let d=e();s(384+d*u+17*e()-8,h-46*d-27*e(),1.5+e()*4,9+e()*16,.57*a+e()*.47,140+112*e())}}let r=new xn(n);r.colorSpace=Ot,r.anisotropy=4;let o=new Ht({map:r,vertexColors:!0,alphaTest:.32,side:an,alphaToCoverage:!0});return o.shadowSide=Nn,o}var u_=[[-1,-1],[1,-1],[1,1],[-1,1],[0,0]];function Zd(n,e,t,i,s,r,o,a,l,c){let h=n.p.length/3;for(let[u,f]of u_){let d=u===0&&f===0?a:0;n.p.push(t+hs.x*r*u+Or.x*o*f+Yn.x*d,i+hs.y*r*u+Or.y*o*f+Yn.y*d,s+hs.z*r*u+Or.z*o*f+Yn.z*d),uc.copy(Yn).addScaledVector(hs,u*.58).addScaledVector(Or,f*.54).addScaledVector(Jd,.35).normalize(),n.n.push(uc.x,uc.y,uc.z);let g=(1.36+.21*f)*c;n.c.push(l.r*g,l.g*g,l.b*g),n.uv.push((e?.75:.25)+.247*u,.5+.49*f)}for(let u=0;u<4;u++)n.i.push(h+u,h+(u+1)%4,h+4)}function Kd(n,e,t,i,s,r,o,a=!1){let l=n.leaves??(n.leaves={p:[],n:[],c:[],i:[],uv:[]}),c=o(),h=At(Math.floor(o()*4294967295));for(let y=2;y<(r?3:17);y++)o();let u=r?l_:a_,f=new Te(u[Math.floor(c*u.length)]),d=r?6439728:6637356,g=kr*h(),x=(y,_,T,w,A,R,M)=>n.rod(e+y*s,t+_*s,i+T*s,e+w*s,t+A*s,i+R*s,M*s,d,M*.35*s,a?6:10);if(r){x(0,0,0,0,7.94,0,.27);let y=a?5:8;for(let _=0;_<y;_++){let T=_/y,w=a?5:9-_%3;for(let A=0;A<w;A++){let R=g+2.4*_+kr*(A+.19*h())/w,M=Math.cos(R),b=Math.sin(R),P=(2.17-1.63*T)*(.8+h()*.25),L=.44+.6*T;Yn.set(M*L,1,b*L).normalize(),hs.set(-b,0,M),Or.crossVectors(Yn,hs);let U=1.97+5.78*T+h()*.53;Zd(l,!0,e+M*P*s*.49,t+U*s,i+b*P*s*.49,P*.74*s,(P*.82+.3)*s,.42*s,f,(.74+T*.59)*(.89+.22*h()))}}return}let m=.26*Math.cos(g),p=.26*Math.sin(g);x(0,0,0,m,5.71,p,.31);let v=a?4:6;for(let y=0;y<=v;y++){let _=y===v,T=g+kr*y/v,w=_?.36:1.21+.82*h(),A=Math.cos(T)*w,R=Math.sin(T)*w,M=_?6.15:3.85+1.62*h(),b=(_?1.84:1.26+.64*h())*s;_||(x(m*.42,1.68+h()*.9,p*.42,A*.76,M-.87,R*.76,.165),a||x(A*.76,M-.87,R*.76,A*1.38,M+.05,R*1.38,.078));let P=a?7:14;for(let L=0;L<P;L++){let U=1-(L+.5)*2/P,F=Math.sqrt(1-U*U),z=L*2.4+T;Yn.set(Math.cos(z)*F,U,Math.sin(z)*F),hs.crossVectors(Jd,Yn).normalize(),Or.crossVectors(Yn,hs);let k=!a&&L%4===1,te=b*((k?.93:.52)+h()*.28),V=b*(a?1.23:k?.59:.91)*(.83+h()*.31);Zd(l,!1,e+A*s+Yn.x*te,t+M*s+Yn.y*te,i+R*s+Yn.z*te,V,V*.88,b*.38,f,(_?1.34:.93)*(.98+.34*U)*(.84+h()*.29))}}}function fc(n,e){let t=n.leaves;if(!t)return;let i=new mt;for(let[r,o,a]of[["position",t.p,3],["normal",t.n,3],["color",t.c,3],["uv",t.uv,2]])i.setAttribute(r,new Je(o,a));i.setIndex(t.i);let s=new lt(i,c_??(c_=h_()));s.castShadow=s.receiveShadow=!0,e.add(s),n.leaves=null}var $d=Math.PI,ut=At(175),Wo=n=>n[Math.floor(ut()*n.length)],f_=[5601320,7703850,5206574,7901500,10856503,10133037,6653233];function Hs(n,e,t,i,s=1,r=!1,o=!1){Kd(n,e,t,i,s,r,ut,o)}function nu(n,e,t,i,s,r=11906116){for(let o=0;o<4;o++){let a=e+(ut()-.5)*s,l=i+(ut()-.5)*s,c=(.3+.67*ut())*s,h=(ut()-.5)*s*.35,u=(ut()-.5)*s*.35;n.tri([a-h,t,l-u],[a+h,t,l+u],[a+(ut()-.5)*s*.5,t+c,l+(ut()-.5)*s*.6],7368226,r,15254611)}}function d_(n){let{widthSegments:e,heightSegments:t}=n.parameters,i=n.attributes.position,s=n.index.array,r=s.slice(),o=[],a=[],l=new is,c=new Qe,h=28,u=26,f=h*u*6,d=0;for(let g=0;g<t;g+=u)for(let x=0;x<e;x+=h){let m=g/u%2?e-h-x:x,p=g*(e+1)+m,v=p+u*(e+1)+h,y=new Wn,_=1/0,T=-1/0;for(let w=0;w<=u;w++){let A=p+w*(e+1);for(let M=A;M<=A+h;M++)_=Math.min(_,i.getY(M)),T=Math.max(T,i.getY(M));if(w===u)break;let R=6*((g+w)*e+m);s.set(r.subarray(R,R+6*h),d),d+=6*h}y.min.set(i.getX(p),_,i.getZ(p)),y.max.set(i.getX(v),T,i.getZ(v)),o.push(y.expandByScalar(.001)),a.push({start:0,count:0,materialIndex:0})}return g=>{g.updateMatrixWorld(),l.setFromProjectionMatrix(c.multiplyMatrices(g.projectionMatrix,g.matrixWorldInverse));let x=n.groups;x.length=0;let m;for(let p=0;p<o.length;p++){if(!l.intersectsBox(o[p])){m=null;continue}m||(m=a[x.length],m.start=p*f,m.count=0,x.push(m)),m.count+=f}}}function jd(n){let e=new on(1050,920,448,390).rotateX(-$d/2).translate(0,0,-116),t=e.attributes.position,i=new Float32Array(t.count*3),s=new Te(15118162),r=new Te(7973945),o=new Te(14068324),a=new Te,l=new Te(9990221),c=new Te(15055737);for(let g=0;g<t.count;g++){let x=t.getX(g),m=t.getZ(g),p=xi(x,m);t.setY(g,p);let v=Math.sin(x*.126+Math.cos(m*.24)*.86)+Math.cos(.152*m)+Math.sin(.064*x-.053*m)*1.6+Math.sin(x*.305+.44*m)*.45,y=Wt(.48+.142*v+ut()*.13,0,1);a.copy(r).lerp(s,y).lerp(o,Be.smoothstep(p,4,11)*.64),a.lerp(l,1-Be.smoothstep(Vs(x,m),.8,3.75)),a.lerp(c,1-Be.smoothstep(Math.abs(x-kn(m)),10,15)),a.multiplyScalar(1.055+ut()*.22).toArray(i,g*3)}e.setAttribute("color",new kt(i,3)),e.computeVertexNormals();let h=d_(e),u=new lt(e,[new Ht({vertexColors:!0,map:Od()})]);u.receiveShadow=!0,n.add(u);let f=Xd(n,e),d=new Ct;for(let g=0;g<980;g++){let x=ut()*440-345,m=kn(x)+(g%2?1:-1)*(11+ut()*3.87),p=.056+ut()*.29;d.ball(m,xi(m,x),x,p,p*.68,p*(.71+ut()),Wo([10979430,15777655,9856594,13935218]))}d.finish(n,!1),Yd(n);for(let g=-4;g<4;g++)for(let x=-6;x<2;x++){let m=new Ct,p=new Ct;for(let v=0;v<155;v++){let y=(g+ut())*66,_=(x+ut())*66,T=Vs(y,_);if($e.some(M=>Math.hypot(M.x-y,M.z-_)<42)||T<4||Math.abs(y-kn(_))<12)continue;let w=xi(y,_),A=_<-140,R=Vs(y*1.014,(_+116)*1.014-116)>T;if(ut()<(A?.24:.09)+.12*Math.sin(y*.09+_*.04)+.08*Math.cos(_*.21)){let M=.65+ut()*.82,b=Math.max(.16,(T*.28-w+.23)/(A?8.6:8.25));Hs(m,y,w-.26,_,R?Math.min(M,b):M,A,T>40)}else ut()<.15?m.ball(y,w,_,1.1+ut()*2,.35+ut()*1.7,1+ut(),Wo([9993044,12160092,9597512,13343067]),ut()*3):ut()<.4&&m.ball(y,w,_,1.75,.65,1.2,Wo(f_),ut()*3);if(T<28)for(let M=0;M<6;M++){let b=y+ut()*4,P=_+ut()*4;nu(p,b,xi(b,P)-.05,P,.5+ut()*.9)}}fc(m,n),m.finish(n),p.finish(n,!1)}return(g,x)=>{f(g),h(x)}}function p_(n,e,t,i,s){for(let l of[-1,1]){let c=zt(e,0,1.57*l),h=zt(t,0,1.57*l);for(let f of[.52,-.33,-2.42])n.beam(c.x,f,c.z,h.x,f,h.z,f>0?.088:.29,f>0?11811874:6761244),f<0&&n.beam(c.x,f+.18,c.z,h.x,f+.18,h.z,.124,14182192);n.box(c.x,.13,c.z,.086,.81,.086,11811874,e.yaw);let u=zt(e,0,-1.57*l);if(n.beam(c.x,-.49,c.z,u.x,-.49,u.z,.25,6761244),s%3===0){let f=zt(Yt(s*i+i*3),0,1.57*l);n.beam(c.x,-.38,c.z,f.x,-2.42,f.z,.213,11811874),n.beam(f.x,-.38,f.z,c.x,-2.42,c.z,.22,11811874),n.box(c.x,-1.38,c.z,.26,2.1,.26,11811874,e.yaw);for(let d of[-2.22,-.57]){n.box(c.x,d,c.z,.56,.53,.29,11811874,e.yaw);let g=zt(e,0,1.743*l);n.ball(g.x,d,g.z,.109,.109,.109,14654294)}}}if(s%11===0){n.box(e.x,-2.79,e.z,2.3,.39,4.66,6636600,e.yaw);for(let l=0;l<6;l++)n.box(e.x,-3.26-l*.54,e.z,1.84+l*.107,.523,3.96+l*.138,l%2?10254423:11572598,e.yaw)}}function Qd(n){let e=new Ct;for(let{start:a,end:l}of Vo)for(let c of[a,l]){let h=Yt(c+zo),u=zt(h,0,-2.85),{x:f,z:d}=u;e.box(f,1.92,d,.22,5.1,.22,4534050,h.yaw);for(let g=0;g<3;g++)e.box(f,.56+g*.9,d,.24,.48,.24,16574129,h.yaw);if(c===a){e.box(f,4.33,d,2.12,2.19,.24,4796705,h.yaw);let g=zt(h,0,-2.71);si(n,g.x,4.33,g.z,2,2.07,"W","#ffca4b","#2b2821",h.yaw)}else{for(let g of[-1,1])e.box(f,4.1,d,3.05,.51,.26,16774363,h.yaw,0,g*.7);e.tube(f,4.1,d,.23,.23,.42,11352097,10,$d/2,0,h.yaw)}}e.finish(n);let t=Math.ceil(yt/.92),i=yt/t,s=[6898738,6439474,7226929,7621433,5781540],r=new Ct,o=new Ct;for(let a=0;a<t;a++){let l=a*i,c=Yt(l),h=Yt(l+i),u=Math.abs(kn(c.z)-c.x)<16;if(a%50===0&&(r.finish(n),o.finish(n,!1)),u)if(c.z<-130)p_(r,c,h,i,a);else for(let f of[-1,1]){let d=zt(c,0,f*.96);if(r.box(d.x,-.55,d.z,i+.14,.64,.43,6308139,c.yaw),a%4===0){let g=zt(c,i*4,f*.96),x=zt(c,0,-f*.96);r.box(d.x,-3.75,d.z,.46,6.65,.46,6635307,c.yaw),r.beam(d.x,-.68,d.z,g.x,-3.36,g.z,.22,8803384),r.beam(d.x,-3.36,d.z,g.x,-.68,g.z,.23,9000246),r.beam(d.x,-2.81,d.z,x.x,-.85,x.z,.2,5256996)}}else{o.box(c.x,-.426,c.z,i+.1,.39,3.16,8746086,c.yaw);for(let f=0;f<7;f++){let d=zt(c,(ut()-.5)*i,(ut()>.5?1:-1)*(1.13+ut()*.63));o.ball(d.x,-.29-ut()*.12,d.z,.2,.12,.17,Wo([9599328,8548968,11115397,6771524]),ut()*3)}}r.box(c.x,-.183,c.z,.265,.19,u?3.45:2.42,Wo(s),c.yaw);for(let f of[-1,1]){let d=zt(c,0,f*.62),g=zt(h,0,f*.62);r.beam(d.x,-.064,d.z,g.x,-.064,g.z,.117,4865074),r.beam(d.x,0,d.z,g.x,0,g.z,.088,10984327)}if(a%19===0&&!u){let f=zt(c,0,-4.85);if(!$e.some(d=>Math.hypot(d.x-f.x,d.z-f.z)<26)){let d=xi(f.x,f.z);r.tube(f.x,d+3.52,f.z,.11,.2,7.37,6635563,7),r.box(f.x,d+6.65,f.z,.16,.21,2.64,7488299,c.yaw);for(let g of[-1,1]){let x=zt(c,0,-4.85+g*1.12);r.tube(x.x,d+6.83,x.z,.094,.11,.25,9088160,6);let m=zt(Yt(l+i*19),0,-4.85+g*1.12),p=xi(m.x,m.z);if(!$e.some(v=>Math.hypot(v.x-m.x,v.z-m.z)<26)&&p>-.6){let v=(m.x+x.x)/2,y=(m.z+x.z)/2,_=(d+p)/2+6.17;r.beam(x.x,d+6.88,x.z,v,_,y,.032,3616553),r.beam(v,_,y,m.x,p+6.88,m.z,.032,3616553)}}}}}r.finish(n),o.finish(n,!1)}var Ge={BODY:1,JACKET:2,STACK:3,TENDER:4,FRAME:5,DRIVER:6,TRUCK:7,LINK:8,ARM:9,SLIDE:10,BOGIE:11,GONDOLA:12,BUNKER:13,CABIN:14,ROOF:15,PORCH:16,JOINT:21,SERVICE:22,FRONT:23,LANTERN:24,PILOT:25,FITTING:26,PRESS:27,BELL:28,LEADING:29,CYLINDER:30,CAB:31,CANOPY:32,CONTROLS:33,FEED:34,VALVE:35,PILOT_WHEEL:36,PLATE:37,PUMP_ROD:38,STEP:39},Xo={value:0},iu={grain:17,mail:18,coal:19,tools:20},m_=Object.entries({...Ge,...iu}).map(([n,e])=>"#define PF_"+n.toUpperCase()+" "+e+`
`).join(""),su={value:new Te},ep={value:new Te},ru={value:new Te};function tp(n,e){su.value=e.color,ep.value=e.groundColor,ru.value=n.fog.color}function np(){return new jt({transparent:!0,depthWrite:!1,uniforms:{lit:Xo,skyLight:su,hazeLight:ru},vertexShader:`
      varying vec3 p,n,eye;
      void main(){
        vec4 place=modelViewMatrix*vec4(position,1.);
        p=position;n=normalMatrix*normal;eye=-place.xyz;
        gl_Position=projectionMatrix*place;
      }`,fragmentShader:`
      varying vec3 p,n,eye;
      uniform vec3 skyLight,hazeLight;
      uniform float lit;
      void main(){
        vec3 v=normalize(eye),N=normalize(n);
        vec3 r=reflect(-v,N)*mat3(viewMatrix);
        float grazing=pow(1.-clamp(dot(v,N),0.,1.),3.);
        float y=r.y+.009*sin(24.*p.x+21.*p.z)+.015*step(3.196,p.y);
        float stripe=1.-smoothstep(.006,.069,abs(y-.035));
        float light=smoothstep(-.107,.136,y);
        vec3 glass=mix(vec3(.026,.084,.098),skyLight*vec3(.49,.72,.97),light)+.43*stripe*hazeLight;
        float ledge=smoothstep(2.69,2.93,p.y)*(1.-smoothstep(3.34,3.5,p.y));
        float lantern=1.-smoothstep(.1,.99,length(vec2((p.x+2.77)*.89,p.y-3.32)));
        vec3 amber=vec3(1.,.42,.098)*(.75+.36*ledge+.18*lantern);
        float opacity=.31+.37*grazing+.19*stripe+.13*(1.-ledge);
        gl_FragColor=vec4(mix(glass,amber,lit*(.91-.53*grazing)),min(.86,opacity+lit*(.096+.12*lantern)));
        #include <colorspace_fragment>
      }`})}function g_(){let e=At(19482),t=new Float32Array(256*256*4);for(let[s,r]of[[0,[[5,6,.35],[12,11,.25],[28,24,.2],[80,80,.2]]],[1,[[22,3,.4],[78,6,.4],[172,14,.2]]],[2,[[33,31,.34],[91,90,.3],[240,233,.36]]],[3,[[5,35,.26],[9,93,.4],[19,187,.34]]]])for(let[o,a,l]of r){let c=Float32Array.from({length:o*a},e);for(let h=0;h<256;h++){let u=h/256*a,f=Math.floor(u),d=f*o,g=(f+1)%a*o,x=Be.smoothstep(u-f,0,1);for(let m=0;m<256;m++){let p=m/256*o,v=Math.floor(p),y=(v+1)%o,_=Be.smoothstep(p-v,0,1);t[4*(m+h*256)+s]+=l*Be.lerp(Be.lerp(c[d+v],c[d+y],_),Be.lerp(c[g+v],c[g+y],_),x)}}}let i=new ns(Uint8Array.from(t,s=>Be.clamp((s-.5)*356+128,0,255)),256,256);return i.wrapS=i.wrapT=ts,i.minFilter=mi,i.magFilter=mn,i.generateMipmaps=!0,i.needsUpdate=!0,i}var x_=" vec3 p=vPart;int region=int(vMill.w+.5),kind=int(vMill.z+.5);float roughnessFactor=vMill.x,metalnessFactor=vMill.y;float ash=0.,oil=0.,rub=0.,oxide=0.,sand=0.,joint=0.;float occlusion=1.,wear=0.,scaleTrace=0.;vec2 plane=vec2(p.x+.37*p.z,p.y+.26*p.z);vec4 marks=texture2D(millMap,plane*vec2(.59,.52));vec4 cut=texture2D(millMap,plane*vec2(1.35,.89)+.27);float mottling=marks.r-.5,trails=smoothstep(.51,.93,marks.g+.31*mottling);float grain=cut.b-.5;vec3 base=diffuseColor.rgb;if(region==PF_CONTROLS){float lamp=1.-smoothstep(.074,.64,length(vec3(p.x+2.77,p.y-3.328,abs(p.z)-.691)));float glass=kind==0&&p.y>3.19?1.:0.;totalEmissiveRadiance+=vec3(1.,.43,.094)*(.033+.967*crewLight)*(.084+.4*lamp+glass*2.7);if(kind==0&&glass==0.)totalEmissiveRadiance+=vec3(.21,.13,.059);}if(kind==0&&region==PF_BUNKER){roughnessFactor=.62+.16*mottling;diffuseColor.rgb*=.74+.53*smoothstep(2.88,3.18,p.y)+grain*.4;}if(kind==0&&region==PF_GONDOLA){float strap=abs(fract(p.x/.922+.5)-.5)*.922;float outer=smoothstep(1.06,1.1,abs(p.z));float contact=1.-smoothstep(.045,.16,strap);float seam=abs(fract((p.y-1.323)/.253+.5)-.5);float top=1.-smoothstep(.03,.24,abs(2.19-p.y));float fibres=texture2D(millMap,vec2(p.x*.35,p.y*2.12+p.z*.05)).a;diffuseColor.rgb*=1.+(fibres-.5)*.38-.26*top-.23*smoothstep(.34,.5,seam)-outer*contact*(.31+.53*trails);}if(region==PF_PORCH){float spill=1.-smoothstep(.19,1.62,length(vec3(abs(p.x)-2.21,p.y-2.554,p.z*.97)));totalEmissiveRadiance+=crewLight*vec3(.127,.045,.009)*spill*(.28+.72*marks.a);}if(kind==6){float height=p.y>3.5?(p.y-3.98)/.55:(p.y-2.61)/.82;float shade=1.-.38*smoothstep(.12,.51,height);float lamp=.5+.5*cos(p.x*4.65+p.z*4.09+.8);float falloff=.66+.31*lamp+.19*pow(max(0.,1.-abs(height)),4.);diffuseColor.rgb*=shade*(.88+.31*height)*(1.-.92*crewLight);totalEmissiveRadiance+=crewLight*vec3(1.62,.661,.155)*falloff*shade;occlusion=1.-.74*crewLight;}else if(kind==7){float lens=length(vec2(min(abs(p.x+2.323),abs(abs(p.z)-1.059)),p.y-2.744));float flame=.13+1.85*crewLight;totalEmissiveRadiance+=flame*mix(vec3(1.,.096,.014),vec3(.38,.002,.001),smoothstep(.022,.11,lens));occlusion=.55;}else if(kind==8){float radius=length(vec2(p.y-3.55,p.z));float wick=1.-smoothstep(.041,.147,radius);float bowl=1.-smoothstep(.191,.313,radius);float powered=(.28+.31*bowl+1.1*wick)*crewLight;totalEmissiveRadiance+=vec3(1.68,1.02,.384)*powered+vec3(.78,.61,.38)*wick*.27;roughnessFactor+=.039+.127*crewLight;occlusion=(.92-.49*crewLight)*(.56+.44*bowl);}else if(kind!=0){if(region==PF_JACKET){float band=min(min(abs(p.x+1.4),abs(p.x+.57)),min(abs(p.x-.34),min(abs(p.x-1.42),abs(p.x-2.63))));float front=smoothstep(1.4,1.515,p.x);float ring=1.-smoothstep(.026,.084+.08*marks.r,band);float lower=1.-smoothstep(1.64,2.64,p.y);float upper=smoothstep(2.65,3.16,p.y+.18*mottling);joint=ring*.54;float shoe=1.-smoothstep(.44,.68,length(vec2((p.x-1.88)*1.31,p.z))+.082*mottling);float cap=1.-smoothstep(.016,.1,abs(p.x-2.545));ash=upper*(.17+.23*front+.54*mottling+.43*shoe)+front*(.14+.23*grain);float port=min(min(abs(p.x+1.32),abs(p.x+.06)),min(abs(p.x-1.26),abs(p.x-2.386)));float run=p.x<-.6?.31:(p.x<.6?.46:(p.x<1.8?.19:.58));float streak=(1.-smoothstep(.009,.068,port+.044*grain))*smoothstep(2.57-run,2.61,p.y+.26*mottling)*step(p.y,2.65);oxide=(ring*(.32+.51*lower)+.17*front)*(trails+.21*marks.r)+.5*streak;oil=(.085+.29*lower+.26*ring)*trails+.45*streak;float drain=(1.-smoothstep(.012,.082,abs(p.x-1.736+.049*mottling)))*smoothstep(1.66,1.91,p.y)*(1.-smoothstep(2.03,2.1,p.y));scaleTrace=.23*trails*streak+.079*ring*smoothstep(.55,.82,marks.b)*lower+.39*drain*marks.g;sand=lower*(.16+.22*marks.r);occlusion=1.-.56*lower;float arc=atan(p.y-2.37,abs(p.z)+.0001);vec4 sheet=texture2D(millMap,vec2(p.x*.46+sign(p.z)*.21,arc*.52));float polishLine=texture2D(millMap,vec2(p.x*.24,arc*1.81)).a;if(kind==1){float seam=1.-smoothstep(.037,.096,abs(arc-.63));float hot=(1.-smoothstep(.05,.38,abs(p.x-1.88)+.18*mottling))*front;float rivet=abs(fract((p.x-1.64)/.114+.5)-.5);float drips=(1.-smoothstep(.031,.24,rivet+.26*grain))*smoothstep(.22,.62,arc)*step(arc,.61);float head=smoothstep(.829,.843,length(vec2(p.y-2.37,p.z)))*seam;joint+=.19*cap+.34*seam*(1.-head);rub=.27*cap+.62*head;ash+=.27*hot*upper+.27*seam*sheet.r+.24*drips;oxide+=.3*drips*marks.r+.24*seam*trails;base*=mix(vec3(1.),vec3(1.28,.9,.73),hot*sheet.r);roughnessFactor+=.27*(polishLine-.5)-.08*(1.-cap);}if(kind==2){float shoulder=smoothstep(.46,.97,arc);float seat=min(abs(p.x+1.)-.34,abs(p.x+.04)-.3);float streaks=smoothstep(.52,.9,sheet.g+.21*grain);ash+=shoulder*(.32+.41*streaks)*(1.-smoothstep(.01,.27,seat));oil+=.28*streaks*ring+.11*streaks*lower;base*=vec3(1.04,1.13,1.29)*(.87+.26*sheet.r);roughnessFactor+=.18*(sheet.r-.5)+.12*(polishLine-.5)-.079;metalnessFactor+=.194;}if(kind==3){float rim=smoothstep(.017,.028,band);joint*=.19;ash*=.25;oxide+=.38*(1.-rim)*sheet.g;rub=.32+.19*marks.r+.46*rim;base*=mix(vec3(.91,.69,.47),vec3(1.16,1.21,1.23),rim);roughnessFactor+=.22*(sheet.g-.5)-.06*rim;}if(kind==4){ash*=.14;rub=.28;}}else if(region==PF_PLATE){float radius=length((p.xy-vec2(2.106,2.326))/vec2(.334,.198));float border=smoothstep(.84,.93,radius);float proud=smoothstep(.844,.857,abs(p.z));float recess=1.-proud;joint=.35*recess+.16*(1.-border);oxide=.48*recess*marks.r+.16*border*trails;ash=.22*recess*(.35+marks.g);if(kind==3){rub=.38+.55*proud;base*=vec3(1.22,1.27,1.37);roughnessFactor+=.13*(cut.a-.5);}}else if(region==PF_STACK){float radius=length(vec2(p.x-1.88,p.z));float lip=smoothstep(3.923,4.216,p.y+.112*mottling);float throat=(1.-smoothstep(.26,.384,radius))*step(3.72,p.y);float baseRing=1.-smoothstep(.008,.076,abs(p.y-3.357));float flange=(1.-smoothstep(3.226,3.316,p.y))*smoothstep(.297,.385,radius);float bright=smoothstep(.425,.437,radius)*step(4.157,p.y);float run=smoothstep(3.369,3.913,p.y)*trails;ash=.11+.66*lip+.25*mottling+.86*throat+.28*run+.18*flange;oxide=.26*run+.24*flange*marks.g;joint=.32*baseRing+.31*flange;rub=.37*baseRing+.46*flange+(.68+.23*marks.r)*bright;ash=(ash+.23*throat*marks.b)*(1.-.86*bright);roughnessFactor-=.093;if(kind==3){ash*=.16;rub=.63;}}else if(region==PF_FEED){float line=smoothstep(2.501,2.569,p.y);float hub=length(vec2(p.x-1.585,p.y-2.259));float stem=1.-smoothstep(.049,.144,hub);float gland=1.-smoothstep(.035,.099,abs(p.x-1.737));float coupling=1.-smoothstep(.027,.083,abs(p.y-2.108));float socket=min(min(abs(p.x+1.32),abs(p.x+.06)),min(abs(p.x-1.26),abs(p.x-2.386)));float clampMark=1.-smoothstep(.05,.111,socket);joint=.32*line*clampMark+.33*coupling;oil=.53*stem*(.41+.66*marks.r)+.19*clampMark*marks.g;oxide=.24*trails+.24*(1.-line)*marks.r+.11*clampMark;scaleTrace=gland*(1.-smoothstep(2.104,2.16,p.y))*(.15+.34*marks.g);ash=.22*line*marks.g*smoothstep(1.71,2.498,p.x);if(kind==2){base*=1.17;wear=.34*smoothstep(.56,.88,marks.b);oxide*=.39;}if(kind==3){rub=.52+.31*line-.22*clampMark;joint*=.41;}if(kind==4){rub=.81;oil*=.32;}if(kind==5){rub=.31+.24*marks.a;oxide+=.18*trails;}}else if(region==PF_FRONT){float cap=length(vec2(p.y-2.37,p.z));float hinge=1.-smoothstep(.024,.119,abs(p.z+.641));float seal=1.-smoothstep(.021,.084,abs(cap-.626));float plaque=1.-smoothstep(.015,.082,abs(cap-.267));float pin=smoothstep(2.86,3.02,p.x);joint=(.74*seal+.65*plaque)*(1.-pin);ash=(.19+.38*marks.r+.2*trails+.23*seal)*(1.-pin);oil=(.23*seal+.51*hinge)*(.41+.66*trails);oxide=.26*trails*(.38+seal+hinge);if(kind==3||kind==4){ash*=.15;rub=.42+.44*pin;}if(kind==2)base*=1.4;if(kind==3&&cap<.215){base*=1.56;rub=.84;}}else if(region==PF_LANTERN){float vent=smoothstep(3.88,4.14,p.y);float face=smoothstep(2.87,3.074,p.x);float lid=1.-smoothstep(.008,.083,abs(3.896-p.y));ash=(.18+.37*vent+.23*lid)*(.55+marks.r)*(1.-face);joint=lid*(1.-face)*.47;oxide=(.12+.24*vent+.2*lid)*trails;if(kind==3||kind==4){ash*=.19;rub=.37+.41*face;joint*=.21;}}else if(region==PF_PILOT){float toe=1.-smoothstep(.18,.87,p.y+.19*mottling);float shoe=1.-smoothstep(.031,.077,abs(p.y-.213));float coupling=(1.-smoothstep(.14,.38,abs(p.z)))*smoothstep(.98,1.18,p.y);float shoulder=smoothstep(1.473,1.529,p.y);float lip=smoothstep(4.185,4.312,p.x+.608*abs(p.z));oil=coupling*(.33+.34*marks.r+.19*trails);oxide=trails*(.15+.54*toe+.26*coupling);sand=toe*(.34+.52*marks.r)+.094*trails;rub=shoe*lip;wear=(.56*toe+.35*shoulder+.55*lip)*smoothstep(.59,.88,marks.b+grain*.39);if(kind==4){oil*=.55;rub=.72;}if(kind==1)rub+=coupling*.42+shoulder*.39;occlusion=1.-.34*(1.-smoothstep(3.06,3.55,p.x))*(1.-shoulder);}else if(region==PF_PUMP_ROD){float neck=1.-smoothstep(.022,.049,abs(p.y));float wipe=smoothstep(.031,.045,abs(p.y)+.004*grain);float streak=cut.g-.5;oil=.18+.33*neck+.17*trails;oxide=.26*neck*trails;rub=.52-.26*neck;if(kind==4){oil*=.62-.42*wipe;rub=.68+.3*wipe;roughnessFactor+=.22*streak-.045*wipe;base*=.97+.43*streak;}}else if(region==PF_PRESS&&p.x>.3&&p.y>2.1){vec2 uv=abs(p.xy-vec2(.856,2.333));float z=abs(p.z);float glyph=step(uv.x,.409)*step(uv.y,.091);float top=smoothstep(.87,.877,z);float foot=1.-smoothstep(.863,.873,z);float rim=length(max(uv-vec2(.455,.101),vec2(0.)));float recess=1.-smoothstep(.002,.008,abs(rim-.038));float screw=1.-smoothstep(.02,.051,length(uv-vec2(.439,0.)));float drip=(1.-smoothstep(.006,.025,abs(uv.x-.439+.006*mottling)))*(1.-smoothstep(2.239,2.328,p.y));joint=.39*foot+.29*recess;oil=(.23+.25*marks.r)*(drip*.58+screw*foot);oxide=marks.g*(.43*foot+.36*recess+.27*screw);ash=(.21*recess+.17*foot)*(.37+cut.g);if(kind==3){rub=.44+.48*top+.24*glyph;base*=mix(vec3(1.12,1.,.89),vec3(1.8,2.09,2.51),glyph*top);roughnessFactor+=.17*(cut.a-.5);metalnessFactor-=.2*glyph*top;}if(kind==2){joint=.12+.32*smoothstep(.086,.131,uv.y)+.23*screw;ash*=.27;oxide*=.2;base*=vec3(1.05,.71,.63);roughnessFactor+=.12*(marks.a-.5);}}else if(region==PF_PRESS&&p.z<0.&&p.x<.16&&p.y>1.7){vec3 q=p-vec3(-.794,2.279,-1.052);float u=abs(q.x),r=length(q.yz);float seat=abs(u-.29);float strap=1.-smoothstep(.038,.089,seat);float land=1.-smoothstep(.01,.06,abs(u-.404));float lug=strap*smoothstep(.23,.258,-q.z)*(1.-smoothstep(.065,.119,abs(q.y)));float lower=1.-smoothstep(-.18,.038,q.y);float seam=1.-smoothstep(.023,.051,abs(q.y+.11));float socket=smoothstep(.515,.586,u);float tap=(1.-smoothstep(.066,.151,u))*lower;float stain=smoothstep(.46,.9,cut.g+.23*mottling);float edge=smoothstep(.219,.239,r);float clampDirt=strap*(1.-.85*edge)+land*.46;joint=.55*clampDirt+.31*seam*step(u,.398)+.28*lug;oxide=(.11+.54*clampDirt+.29*lower+.16*socket)*stain;oil=lug*(.23+.37*marks.r)+.31*socket*trails+.46*tap*stain;ash=.18*clampDirt+.19*smoothstep(.099,.224,q.y)*marks.r;sand=.21*lower*trails;occlusion=1.-.33*clampDirt-.21*lower;if(kind==1){base*=vec3(1.09,1.24,1.37)*(.9+.27*cut.r);roughnessFactor+=.19*(cut.a-.5)-.085*(1.-lower);rub=.52*edge*strap+.35*land;wear=.18*seam*smoothstep(.221,.235,r)*step(u,.398);}if(kind==3||kind==4){rub=.47+.36*edge+.24*socket;joint*=.29;oxide*=.55;}if(kind==5)oxide+=.32*socket*marks.r;if(kind==2){base*=1.44;wear=.51*smoothstep(.078,.15,q.x)*marks.b;}if(p.y<1.97)scaleTrace=tap*(.08+.21*stain+.19*(1.-smoothstep(1.844,1.864,p.y)));}else if(region==PF_PRESS){float radius=length(vec2(p.x+.971,p.z-1.077));float pump=1.-smoothstep(.128,.301,radius);float rod=1.-smoothstep(.077,.191,abs(p.y-2.401));float skirt=1.-smoothstep(1.673,1.72,p.y);float endcap=min(abs(p.y-2.91),abs(p.y-2.261));joint=.48*pump*(1.-smoothstep(.03,.112,endcap));oil=pump*(.11+.61*rod+.39*trails);oxide=trails*(.18+.29*pump)+.076*marks.b;ash=(.19+.39*marks.r)*smoothstep(2.71,3.43,p.y);sand=skirt*(.19+.32*trails);occlusion=1.-.21*pump*rod;if(kind==3||kind==5){rub=.37+.19*skirt;oil*=.51;}if(kind==2){base*=1.18;oil*=.46;}if(kind==4){rub=.81+.13*rod;oil*=.31;}if(pump>0.){float fin=(1.-smoothstep(.153,.176,abs(p.y-2.078)))*(1.-smoothstep(.206,.218,radius));float edge=smoothstep(.177,.204,radius+.004*grain);float recess=fin*(1.-edge);float seal=1.-smoothstep(.008,.035,abs(abs(p.y-2.401)-.091));joint+=.48*recess+.18*seal*pump;occlusion*=1.-.55*recess;oil+=.38*recess*trails+.24*seal*pump;ash+=.32*recess;roughnessFactor+=.16*recess;if(kind==1){rub+=.63*fin*edge;wear+=fin*edge*(.18+.25*marks.b);}}if(p.z>1.17&&p.y>2.67){float feed=1.-smoothstep(.019,.081,length(p.xz-vec2(-.715,1.257)));oil+=feed*(.22+.65*trails)*(1.-smoothstep(2.85,2.985,p.y));if(kind==3)rub+=.46*feed*smoothstep(2.967,3.023,p.y);}}else if(region==PF_FITTING){float ring=min(abs(p.y-3.264),abs(p.y-3.582));float cap=smoothstep(3.61,3.765,p.y+.071*mottling);float hood=1.-smoothstep(.011,.081,ring);float whistle=smoothstep(3.836,3.965,p.y);float lip=1.-smoothstep(.026,.084,abs(p.y-4.026));float foot=1.-smoothstep(3.1,3.211,p.y);joint=.4*hood+.27*foot+.41*lip;ash=(.15+.28*cap+.32*foot)*(.38+.76*marks.r+.14*grain);oxide=(.15+.53*hood+.27*foot)*trails+.26*lip;oil=(.14+.29*trails)*(foot+.63*hood)+.23*lip;scaleTrace=whistle*(.13*lip+.063*trails);if(kind==3||kind==4){rub=.4+.22*marks.r+.19*whistle;ash*=.34;joint*=.38;}}else if(region==PF_BELL){float mouth=1.-smoothstep(.021,.122,abs(p.y+.383));float pivot=1.-smoothstep(.023,.126,abs(p.y));joint=.27*pivot;oil=.47*pivot*(.29+.81*marks.r);oxide=.21*trails+.26*pivot;ash=.23*marks.r*(1.-mouth);if(kind==3){rub=.58+.27*mouth;base*=1.12;}if(kind==5){occlusion=.41;ash+=.26;}}else if(region==PF_CYLINDER){float cover=abs(abs(p.x-2.18)-.388);float seat=1.-smoothstep(.041,.128,cover+.027*grain);float drain=1.-smoothstep(.01,.124,abs(abs(p.x-2.18)-.252));float low=1.-smoothstep(.715,1.17,p.y);float guide=1.-smoothstep(1.593,1.77,p.x);float gland=1.-smoothstep(.043,.23,length(vec2(p.x-1.684,p.y-.965)));joint=.5*seat+.33*gland;oil=(.16+.47*trails+.16*marks.r)*(.44*seat+guide+.58*drain*low)+.53*gland;sand=low*(.22+.36*marks.r);oxide=(.1+.21*seat+.32*low)*trails;float spigot=(1.-smoothstep(.013,.092,abs(p.y-.719)))*drain*smoothstep(1.12,1.21,abs(p.z));oil+=spigot*.33;scaleTrace=.17*low*drain*cut.r+.23*spigot*marks.g;float packing=1.-smoothstep(.034,.144,length(vec2(p.x-1.60,p.y-1.358)));float saddle=1.-smoothstep(.056,.18,length(vec2(p.x-.212,p.y-1.278)));oil+=(packing+.87*saddle)*(.57+.3*trails);ash+=.18*saddle;if(kind==3||kind==4){rub=.52+.33*guide;joint*=.14;oil*=.41;}float nozzle=length(vec2(p.x-2.11,p.y-1.086));float socket=1.-smoothstep(.046,.093,nozzle);float lap=1.-smoothstep(.016,.042,abs(p.y-.916));if(kind==2){float run=1.-smoothstep(.006,.034,abs(p.x-2.11+.025*mottling));oil+=.71*socket+.57*run*smoothstep(.865,.972,p.y)*(1.-smoothstep(1.05,1.11,p.y));joint+=.43*lap+.17*socket;ash=.17*marks.g*smoothstep(1.057,1.23,p.y);sand+=.22*lap*marks.r;base*=vec3(.93,1.,1.14);metalnessFactor+=.19;roughnessFactor+=.16*(cut.a-.5)-.087;}else if(abs(p.z)>1.16&&p.y<1.5){float pivot=drain*(1.-smoothstep(.018,.07,abs(p.y-.758)));oil+=.41*socket*marks.r+.48*pivot*marks.r;if(kind==5){oxide+=.24*marks.g;rub=.34+.27*cut.a;}if(kind==3){rub+=.24*socket+.31*pivot;oxide+=.18*spigot;}if(kind==1)rub+=.48*pivot+.37*lap*smoothstep(1.272,1.284,abs(p.z));}}else if(region==PF_LEADING){float hub=length(vec2(min(abs(p.x-1.831),abs(p.x-2.777)),p.y-.427));float bearing=1.-smoothstep(.092,.163,hub);oil=(.21+.42*marks.r)*bearing;sand=.34*marks.g*(1.-smoothstep(.37,.635,p.y));oxide=.15*trails;if(kind==4||kind==3){rub=.68;oil*=.48;}occlusion=.79;}else if(region==PF_BODY){float low=1.-smoothstep(.14,1.75,p.y);sand=low*(.18+.48*marks.r);float deck=step(abs(p.y-1.65),.047)*step(.69,abs(p.z));if(deck>.5){float edge=abs(p.z)-1.086;wear=smoothstep(-.017,.034,edge+.03*mottling)*smoothstep(.44,.87,cut.b)*.62;ash=.42*marks.r;joint=.56*(1.-smoothstep(.75,1.01,abs(p.z)));}if(kind==2&&p.y<1.58){float scrape=(1.-smoothstep(.008,.05,abs(p.y-1.505)))*smoothstep(3.096,3.17,p.x);wear+=.53*scrape*smoothstep(.43,.8,marks.b+.19*grain);}float pump=1.-smoothstep(.18,.54,length(vec2(p.y-.96,abs(p.z)-.93)));oil=pump*(.26+.54*trails);if(p.y>3.7&&p.x< -1.36)ash=.19+.32*marks.r;if(kind==3)rub=.24+.39*cut.r;if(kind==2&&p.y<1.6)oxide=.48*trails*cut.b;occlusion=1.-.57*(1.-smoothstep(.97,1.68,p.y))*(1.-smoothstep(.94,1.21,abs(p.z)));}else if(region==PF_JOINT){float throat=1.-smoothstep(.08,.29,abs(p.x));float edge=smoothstep(.087,.177,abs(p.z));oil=.34+.32*throat+.21*marks.r;rub=.44*edge+.23*cut.a;if(kind==4){oil*=.48;rub=.84;}oxide=.33*trails*(1.-throat);sand=.23*marks.r;occlusion=.71;}else if(region==PF_CAB){float dx=abs(p.x+2.594);float rim=min(abs(dx-.945),abs(abs(p.y-2.14)-.375));float rivet=abs(fract((p.y-1.779)/.187+.5)-.5);float eave=smoothstep(3.37,3.74,p.y+.065*mottling);float sill=1.-smoothstep(.017,.186,abs(2.673-p.y));float boot=1.-smoothstep(1.69,1.913,p.y+.06*mottling);float strap=1.-smoothstep(.035,.116,abs(dx-.945)+.024*grain);float stain=strap*(.38+.62*trails)*(1.-smoothstep(.056,.38,rivet));joint=.42*sill+.41*eave+.22*strap;ash=.39*eave*(.45+marks.r)+.24*sill*marks.g;oxide=.45*stain+.31*trails*(sill+boot);sand=boot*(.14+.27*marks.r);if(kind==2){base*=1.02+.19*marks.r;wear=smoothstep(.48,.84,cut.b)*(.51*(1.-smoothstep(.009,.041,rim))+.31*strap*boot);roughnessFactor=.32+.12*trails;}else{float grip=smoothstep(.97,1.04,dx)*(1.-smoothstep(.24,.65,abs(p.y-2.655)));rub=.35+.19*marks.r+.37*grip;joint*=.36;if(kind==3&&dx<.25&&abs(p.y-2.14)<.33){base*=1.44;rub=.78;oxide=0.;totalEmissiveRadiance+=vec3(.088,.037,.009)*crewLight;}}totalEmissiveRadiance+=vec3(.15,.052,.008)*crewLight*smoothstep(2.61,2.84,p.y)*(1.-smoothstep(1.04,1.14,abs(p.z)));}else if(region==PF_CANOPY){float dx=abs(p.x+2.598),edge=smoothstep(1.093,1.295,abs(p.z));float rib=1.-smoothstep(.009,.108,abs(dx-.702)+.031*mottling);float vent=1.-smoothstep(.42,.72,max(abs(p.x+2.63),abs(p.z)));float plume=1.-smoothstep(.24,1.26,abs(p.z)+.3*mottling);ash=.067+.32*plume*(.3+marks.r)+.22*vent+.16*rib;joint=.32*rib+.3*vent;oxide=(.09+.49*edge+.28*rib)*trails;wear=edge*.38*smoothstep(.47,.87,marks.b);rub=.43*smoothstep(.683,.702,dx)*rib+.24*edge;if(kind==3||kind==4){ash*=.26;rub=.68;}}else if(region==PF_CONTROLS){float hub=1.-smoothstep(.04,.17,length(vec2(p.x+2.564,p.y-2.914)));oil=.36*hub+.12*trails;oxide=.17*trails;rub=kind==3||kind==4?.72:.19;occlusion=.64;}else if(region==PF_STEP){if(p.y>1.7){float palm=(1.-smoothstep(.29,.73,abs(p.y-2.63)+.075*grain))*smoothstep(1.19,1.29,abs(p.z));rub=.2+.76*palm;oxide=(1.-palm)*(.18+.51*trails);joint=.39*(1.-smoothstep(1.15,1.25,abs(p.z)));base*=1.+.34*palm;}else{float dx=abs(p.x+3.346);float boot=(1.-smoothstep(.084,.211,dx+.054*mottling))*smoothstep(1.1,1.27,abs(p.z));float tread=1.-smoothstep(.005,.037,abs(fract((p.y-.825)/.29+.5)-.5)*.29);float back=1.-smoothstep(1.057,1.24,abs(p.z));oil=back*(.21+.42*trails);ash=back*.36*marks.r;sand=.29*marks.r*(1.-boot);oxide=.52*trails*(1.-boot);rub=kind==4?.36+.56*boot:.19+.56*tread*boot;if(kind==1)wear=.68*boot*tread*(.59+.41*cut.a);occlusion=1.-.38*back;}}else if(region==PF_SERVICE){float inside=1.-smoothstep(.38,.526,abs(p.z));float spout=1.-smoothstep(.045,.204,length(vec2(p.x-1.804,p.y-1.18)));float low=1.-smoothstep(1.48,2.54,p.y);float eave=smoothstep(3.34,3.78,p.y+.091*mottling);ash=.4*eave*marks.r+.48*inside+.21*low*marks.r;oil=(low*.29+.53*spout)*(.55+.52*marks.g);joint=.34*eave+.29*spout;oxide=trails*(.093+.34*low);occlusion=1.-.48*inside;if(kind==4||kind==3){rub=.52+.29*marks.a;ash*=.39;oil*=.56;}if(kind==5){oxide*=.5;rub=.34;}if(kind==2){base*=1.+.15*marks.r;oil*=.23;}float warmth=inside*(1.-smoothstep(.09,1.51,abs(p.y-2.327)));totalEmissiveRadiance+=warmth*vec3(.16,.049,.007)*(.19+.81*crewLight)*(kind==1?.67:1.);}else if(region==PF_TENDER||region==PF_FRAME){float sill=1.-smoothstep(.29,1.31,p.y);sand=sill*(.15+.57*marks.r);oil=sill*(.18+.42*trails);occlusion=1.-.79*(1.-smoothstep(.84,1.15,p.y));if(kind==1)wear=.46*smoothstep(.59,.88,cut.b+.31*mottling)*(1.-smoothstep(.012,.043,abs(p.y-1.09)));if(region==PF_TENDER&&p.y>1.06){float seam=min(abs(p.y-1.15),abs(p.y-2.54));float rivet=abs(fract(p.x/.254+.5)-.5)*.254;joint=.32*(1.-smoothstep(.016,.112,seam));float stain=(1.-smoothstep(.014,.055,rivet+.021*grain))*(1.-smoothstep(.018,.65*marks.r+.04,abs(2.54-p.y)));ash=.44*smoothstep(2.21,2.66,p.y)+.5*stain+.26*trails;oxide=.49*stain*marks.g;sand+=.53*(1.-smoothstep(1.09,1.5,p.y+.22*mottling))*marks.r;if(kind==2)wear=.62*smoothstep(.97,1.072,abs(p.z))*smoothstep(1.87,2.06,abs(p.x)+.06*mottling)*smoothstep(.47,.77,cut.b);if(kind==1&&seam<.03){ash*=.21;rub=.25;}}}else if(region==PF_ROOF){float vent=length(vec2(p.x-1.584,p.z-.541));float plume=1.-smoothstep(.08,.88,length(vec2(.56*(p.x-1.21),p.z-.541))+.23*mottling);float stove=smoothstep(3.68,4.5,p.y)*(1.-smoothstep(.21,.34,vent));ash=.07+.49*plume+.6*stove+.17*marks.r;float edge=smoothstep(p.y>4.2?1.063:1.197,p.y>4.2?1.178:1.327,abs(p.z));wear=edge*.29*smoothstep(.41,.86,marks.b);oxide=trails*(.12+.48*edge);joint=.37*(1.-smoothstep(.12,.3,vent));}else if(region==PF_PORCH){float stepEdge=smoothstep(1.21,1.38,abs(p.z))*(1.-smoothstep(.9,1.11,p.y));float grip=smoothstep(1.46,2.08,p.y)*(1.-smoothstep(2.65,2.97,p.y));oil=.69*(1.-smoothstep(.75,1.17,p.y))*(1.-stepEdge)*(.43+marks.r);sand=.31*(1.-smoothstep(.82,1.62,p.y))*marks.r;oxide=(.14+.39*(1.-grip))*trails;rub=.72*stepEdge+.4*grip+.22*marks.a;wear=(.54*stepEdge+.16*grip)*cut.b;occlusion=.61+.39*smoothstep(.92,1.53,p.y);}else if(region==PF_CABIN){float foot=1.-smoothstep(1.37,1.96,p.y+.17*mottling);float sill=1.-smoothstep(.023,.163,abs(p.y-2.088));float drip=1.-smoothstep(.028,.093,abs(abs(abs(p.x)-1.39)-.344));float eave=p.y>3.5?smoothstep(4.14,4.397,p.y):smoothstep(2.973,3.356,p.y);sand=foot*(.19+.32*marks.r);oxide=.16*foot*trails+.33*drip*trails*(1.-smoothstep(1.82,2.116,p.y));joint=.41*eave+.25*drip*sill;if(kind==2){roughnessFactor=.59+.05*marks.a;metalnessFactor=.045;base*=1.03+.28*trails;joint+=.1*(1.-smoothstep(.02,.056,abs(fract(p.x/.214)-.5)));}else if(kind==3)rub=.47;float lamp=length(vec3(p.x+2.323,p.y-2.744,abs(p.z)-1.059));totalEmissiveRadiance+=vec3(.193,.014,.002)*crewLight*(1.-smoothstep(.085,.41,lamp));}else if(region==PF_BOGIE){float journal=length(vec2(abs(p.x)-.456,p.y-.426));float axle=1.-smoothstep(.058,.185,journal+.035*grain);float wiped=smoothstep(.99,1.072,abs(p.z));oil=.12+axle*(.39+.5*marks.g)+.36*trails*(1.-smoothstep(.19,.48,p.y));sand=.35*(1.-smoothstep(.3,.69,p.y))*marks.b;oxide=.23*trails*(1.-wiped);joint=.41*(1.-smoothstep(.018,.052,abs(journal-.115)));rub=wiped*.43+.21*marks.a;occlusion=.67+.27*wiped;if(abs(p.x)<.16&&p.y<.58){rub=.37;oil*=.62;}if(kind==5){oil*=.23;rub=.73;}}else if(region==PF_GONDOLA){float stake=abs(fract(p.x/.922+.5)-.5)*.922;float crown=smoothstep(2.149,2.273,p.y);float foot=1.-smoothstep(.99,1.39,p.y);float rustLine=1.-smoothstep(.012,.038,abs(stake-.051));float bolt=length(vec2(stake,abs(fract((p.y-1.323)/.253+.5)-.5)*.253));joint=.4*rustLine+.27*foot;oxide=(.14+.52*foot+.32*rustLine)*trails;sand=foot*.47*marks.r;occlusion=1.-.46*foot;rub=crown*(.26+.35*marks.r);wear=crown*(.11+.39*smoothstep(.54,.82,cut.b+.23*mottling));if(abs(p.z)>1.227){rub=.61;wear=.37*marks.a;}if(kind==4){joint=0.;rub=.23;oxide*=.24;}else joint+=.31*(1.-smoothstep(.022,.08,bolt));if(p.y>2.34){wear=.12*trails;oxide=.14*marks.r;rub=.47;}}else if(region==PF_BUNKER){float top=smoothstep(2.81,2.98,p.y);float inner=1.-smoothstep(.92,1.068,abs(p.z));ash=smoothstep(2.53,2.77,p.y)*(.23+.27*marks.r+.34*inner);oxide=(.18+.28*marks.b)*trails;wear=top*smoothstep(.52,.86,cut.b+.17*mottling)*.45*smoothstep(.94,1.12,abs(p.z));if(p.x>1.31||p.x< -1.98){ash*=.19;rub=.39;}if(kind==3){rub=.44;oxide*=.36;}}else if(region==PF_DRIVER||region==PF_TRUCK||region==PF_PILOT_WHEEL){float radius=region==PF_DRIVER?.756:.427;float d=length(p.xy),rim=radius-d;float path=1.-smoothstep(.037,.071,abs(abs(p.z)-.625));float tire=1.-smoothstep(.008,.022,abs(rim));float lathe=texture2D(millMap,vec2(.26*p.x,2.83*d)).a;float pin=1.-smoothstep(.132,.28,d);float seat=1.-smoothstep(.014,.065,abs(rim-.079));occlusion=region==PF_DRIVER?.83:.54;oil=pin*(.49+.59*marks.r)+.41*seat*(.4+cut.r);sand=(.17+.34*marks.r)*(1.-pin);rub=kind==4?max(path*tire,.62*(1.-smoothstep(.036,.082,rim))):.12*cut.r;oxide=seat*max(0.,grain+.24)+.16*trails;if(kind==4){base*=.86+.34*lathe;roughnessFactor+=.19*(lathe-.5);}joint=.54*seat;if(region!=PF_TRUCK){float z=abs(p.z);float outer=smoothstep(.691,.711,z);float flange=1.-smoothstep(.533,.575,z);float tread=tire*(1.-smoothstep(.024,.055,abs(z-.622+.006*mottling)));float cheek=1.-smoothstep(.008,.032,abs(rim-.026));float scratch=texture2D(millMap,vec2(.38*p.y,3.75*mix(z,d,outer))).a;occlusion=.71+.28*smoothstep(.645,.717,z);if(kind==4&&rim<.09){float gauge=flange*(1.-smoothstep(.001,.008,abs(z-.539)));rub=clamp(.13+.83*tread+.65*gauge+.69*outer*cheek+.14*(scratch-.5),0.,1.);oil=flange*(.5+.45*marks.r)+.22*seat;sand=(1.-tread)*(.073+.32*flange+.26*seat)*marks.r;oxide=.34*seat*trails+.15*flange;joint=seat*.41;roughnessFactor+=.26*(scratch-.5)-.063*tread;base*=.87+.39*scratch;}else if(kind==2){float edge=smoothstep(.701,.725,z);float root=1.-smoothstep(.016,.054,abs(rim-.165));ash=.18*root*(1.-edge)*marks.r;base*=.92+.21*edge+.12*cut.r;sand*=.61;joint+=.28*root*(1.-edge);roughnessFactor+=.095*(1.-edge);}else if(kind==4&&z>.768&&d>.45){base*=.49+.16*marks.r;rub=.37+.11*scratch;oil=.16+.13*marks.r;sand*=.42;}else if(kind==1&&rim>.084&&d>.35){rub=.27+.27*marks.b;oil=.17+.47*marks.r;joint=.21;}if(d<.13&&z>.79){oil*=.38;rub=.49+.27*lathe;}}if(region==PF_DRIVER&&kind==2){vec2 spoke=vec2(p.x+sign(p.z)*p.y,p.x-sign(p.z)*p.y)*.707107;float boss=1.-smoothstep(.081,.165,length(spoke-vec2(.348,0.))+.031*grain);float streak=abs(abs(spoke.y)-.111*spoke.x+.038*mottling);oil+=.63*boss+.56*(1.-smoothstep(.002,.034,streak))*smoothstep(.318,.452,spoke.x)*(1.-smoothstep(.563,.666,spoke.x));float lip=1.-smoothstep(.003,.024,abs(d-.658+.013*grain));wear=lip*smoothstep(.548,.765,marks.b+.21*mottling)*.52;if(spoke.x<-.26&&abs(p.z)>.74){wear+=.23*(1.-smoothstep(.741,.765,abs(p.z)))*marks.r;oil+=.095*cut.a;}sand*=1.-boss*.68;}}else if(region==PF_VALVE){float d=min(abs(p.x),abs(1.-p.x));float seat=1.-smoothstep(.047,.161+.067*mottling,d);float rim=1.-smoothstep(.012,.06,abs(length(vec2(d*.68,p.y))-.053));float wipe=texture2D(millMap,vec2(.41*p.x,5.2*p.y+abs(p.z))).a;float edge=smoothstep(.014,.031,abs(p.y))*(1.-seat);oil=.052+(.32+.37*marks.r)*seat+.31*rim;oxide=.13*marks.b+.2*seat*trails;joint=.37*seat+.19*rim;sand=.12*(1.-seat)*cut.r;if(kind==4){rub=.58+.3*edge+.36*(wipe-.5);base*=.78+.39*wipe;oil*=.37;oxide*=.25;joint*=.36;roughnessFactor+=.15*(wipe-.53);}else if(kind==3){oil*=.43;rub=.57;joint*=.46;}else{base*=.77+.28*wipe;rub=.22*edge;}}else{float end=region==PF_LINK?min(abs(p.x),abs(abs(p.x)-1.57)):region==PF_ARM?min(abs(p.x),abs(p.x-2.068)):abs(p.x);float bearing=1.-smoothstep(.064,.245+.14*mottling,length(vec2(end,p.y)));oil=.08+.71*bearing+.18*marks.r;if(kind==3)oil*=.51;rub=kind==4?.86-.39*bearing:.14*cut.r;base*=.91+.23*cut.a;joint=.28*bearing;if(kind==4){float draw=texture2D(millMap,vec2(.23*p.x,3.7*p.y)).a;roughnessFactor+=.098*(draw-.5);base*=.88+.32*draw;oil*=.56;rub=.95-.22*bearing;}if(region==PF_LINK){float r=length(vec2(end,p.y));float seal=1.-smoothstep(.004,.028,abs(r-.114+.007*grain));float streak=(1.-smoothstep(.004,.041,end+.014*grain))*smoothstep(.069,.16,p.y);float shoulder=1.-smoothstep(.006,.039,abs(end-.186));oil=.06+.63*seal+.56*streak+.33*shoulder*marks.r;joint=.39*seal+.32*shoulder;oxide=.26*trails*bearing;if(kind==3){base*=1.24;rub=.7+.17*grain;oil*=.51;}else if(kind==4){float wipe=1.-smoothstep(.003,.017,abs(r-.139));rub=.87-.42*bearing+.44*wipe;oil*=.6;}else if(end>.21){rub=.13+.32*cut.a;oil+=.15*(1.-smoothstep(.01,.029,abs(p.y)));}}}if(kind==3||kind==5){oxide+=.42*smoothstep(.48,.87,marks.r+.24*grain)+.09;ash*=.55;sand*=.46;oil*=.61;base*=1.12+.19*grain;}float film=clamp(oil,0.,1.);float polish=clamp(rub,0.,1.);float dirt=clamp(ash*(1.+.32*grain)+.53*sand,0.,.96)*(1.-polish);float rust=clamp(oxide*(1.+grain),0.,.92)*(1.-.65*polish);base*=1.+mottling*.32+grain*.13;base=mix(base,kind==5?vec3(.037,.068,.054):vec3(.114,.039,.012),rust*.8);base=mix(base,vec3(.16,.098,.045),sand*.47*(1.-polish));base=mix(base,vec3(.006,.006,.007),clamp(ash,0.,1.)*.88);base=mix(base,vec3(.014,.009,.006),film*.8);base=mix(base,vec3(.45,.39,.31),scaleTrace);base=mix(base,vec3(.31,.30,.28),wear);if(kind==4)base=mix(base,vec3(.79,.82,.84),polish*.68);roughnessFactor=clamp(roughnessFactor+.13*mottling+.12*grain+.3*rust+.48*dirt-.21*film-.13*polish,.18,.89);metalnessFactor=mix(metalnessFactor,kind==4?.91:metalnessFactor,polish);metalnessFactor*=max(.06,1.-.84*dirt-.68*rust-.62*film);metalnessFactor=mix(metalnessFactor,.68,wear);diffuseColor.rgb=base*(1.-joint*.73);}",__=" if(kind!=0){vec3 refl=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix);float blur=material.roughness*material.roughness;float elev=refl.y+.016*mottling;float overcast=smoothstep(-.04-blur*.56,.09+blur*.7,elev);vec3 field=earthLight*vec3(.78,.49,.29)*(.43+.32*(1.+elev));vec3 blue=skyLight*mix(vec3(.79,1.,1.19),vec3(.31,.55,.91),smoothstep(.08,.86,elev));vec3 landscape=mix(field,blue,overcast);float horizon=(1.-smoothstep(.014,.095+.46*blur,abs(elev-.131)))*(1.-blur);landscape+=hazeLight*(.84*horizon+.12*overcast);landscape*=1.-(.64-.56*blur)*(1.-smoothstep(.024,.067+.34*blur,abs(elev+.047)));float grazing=pow(1.-clamp(dot(geometryViewDir,normal),0.,1.),5.);vec3 spec=mix(material.specularColor,vec3(1.),grazing*(1.-blur));float exposure=.38+.62*smoothstep(.044,.73,hazeLight.r);float reflectionStrength=(.46+.57*metalnessFactor+.18*oil)*(1.-.83*blur)*(1.-joint*.8)*occlusion*exposure;if(kind==8)reflectedLight.directSpecular*=.78-.73*crewLight;reflectedLight.indirectDiffuse*=mix(.54,1.,occlusion);reflectedLight.indirectSpecular+=spec*landscape*reflectionStrength;}",ip=`
  vec3 p=vPart;
  int region=int(vMill.w+.5),kind=int(vMill.z+.5);
  float roughnessFactor=vMill.x,metalnessFactor=vMill.y;
  float joint=0.,oil=0.,occlusion=1.;
  float lot=(vMill.w-float(region))*64.;
  vec2 uv=vec2(p.x+.31*p.z,p.y+.65*p.z)+vec2(.237,.531)*lot;
  vec4 marks=texture2D(millMap,uv*vec2(1.44,1.63));
  float mottling=marks.r-.5;
  float lint=texture2D(millMap,uv*vec2(2.1,1.92)).a;
  if(region==PF_GRAIN){
    float fringe=p.y+.023*sin(13.*p.x+6.*p.z+lot)+.004*mottling+.039*cos(2.*lot);
    float bands=1.-smoothstep(.007,.018,min(abs(fringe-2.344),abs(fringe-2.396)));
    float clean=smoothstep(1.42,2.68,p.y);
    roughnessFactor=.91;
    diffuseColor.rgb*=mix(vec3(1.),vec3(.53,.24,.16),bands)*(.68+.33*clean+.18*mottling+.21*(lint-.5));
  }else if(region==PF_COAL){
    diffuseColor.rgb*=.56+.51*smoothstep(2.2,2.67,p.y)+.35*mottling;
    roughnessFactor=.51+.18*mottling+.18*marks.a;
  }else{
    float z=abs(abs(p.z)-.474),h=(p.z>0.?2.798:2.653)-p.y;
    float strap=abs(abs(p.x)-.477);
    float ledge=1.-smoothstep(.006,.071,abs(h-.16));
    float contact=1.-smoothstep(.036,.096,strap);
    float drips=smoothstep(.48,.84,marks.g)*smoothstep(.09,.32,h);
    if(kind==0){
      float fibre=texture2D(millMap,uv*vec2(.36,2.96)).a;
      diffuseColor.rgb*=1.+.33*(fibre-.5)+.23*mottling-.3*contact-.24*ledge-.32*drips*contact;
    }else{
      float rim=smoothstep(.393,.439,z)*(1.-smoothstep(.02,.12,h));
      float grip=(1.-smoothstep(.05,.12,abs(p.x)))*smoothstep(.429,.473,z);
      float polish=max(max(grip,.65*rim),kind==4?.94:0.);
      float chip=smoothstep(.48,.86,marks.b)*rim;
      float rust=(.24*marks.r+.45*drips*mix(.18,1.,contact)+.19*ledge)*(1.-polish);
      joint=.46*ledge+.24*smoothstep(.32,.84,h);
      oil=.46*ledge*contact;
      occlusion=1.-.51*smoothstep(.37,.76,h);
      vec3 stain=kind==3||kind==5?vec3(.048,.098,.085):vec3(.137,.051,.016);
      vec3 base=mix(diffuseColor.rgb*(1.+.32*mottling),stain,rust);
      float abrasion=.55*chip+(kind==2?.09:.27)*polish;
      diffuseColor.rgb=mix(base,kind==3?vec3(.9,.61,.23):vec3(.53,.48,.41),abrasion)*(1.-joint*.74);
      roughnessFactor=clamp(roughnessFactor+.35*rust+.22*(lint-.5)-.14*polish,.21,.81);
      metalnessFactor=mix(metalnessFactor*(1.-.6*rust),.86,abrasion);
    }
  }
`,dc=new ss({vertexColors:!0}),ou=new ss({vertexColors:!0});dc.onBeforeCompile=n=>sp(n,x_);ou.onBeforeCompile=n=>sp(n,ip);var v_;function au(){return{millMap:{value:v_??(v_=g_())},skyLight:su,earthLight:ep,hazeLight:ru,crewLight:Xo}}function sp(n,e){Object.assign(n.uniforms,au());let t=e===ip?`
#ifdef USE_INSTANCING_COLOR
vMill.w+=(instanceColor.r-.872)*.8;
#endif
`:"if(surface.w=="+Ge.VALVE+".)vPart.xy=uv;";n.vertexShader=`attribute vec4 surface; varying vec4 vMill; varying vec3 vPart;
`+n.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vMill=surface; vPart=position;`+t),n.fragmentShader=m_+`uniform sampler2D millMap; uniform float crewLight; uniform vec3 skyLight,earthLight,hazeLight; varying vec4 vMill; varying vec3 vPart;
`+n.fragmentShader.replace("#include <roughnessmap_fragment>",e).replace("#include <metalnessmap_fragment>","").replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
`+__)}var cu=new Ht({vertexColors:!0,side:an}),rp=new Ht({color:16766064}),lu=[[-12.16,4.65,-3.17],[7.45,4.65,-3.17],[15.35,4.15,2.5]];function qo(n,e,t){let i=new Te(n),s=new Te(e),r=new Te(t);return(o,a,l)=>o.copy(i).lerp(s,a).lerp(r,l)}var y_=qo(16770744,16750933,6524927),M_=qo(16772570,11513855,8693247),b_=qo(13165567,11510254,8626175),S_=qo(12629959,14059137,6511518),w_=qo(15785674,16750470,3684723);function T_(){let n=document.createElement("canvas");n.width=n.height=64;let e=n.getContext("2d"),t=e.createRadialGradient(32,32,0,32,32,32);for(let[s,r]of[[0,"#ffffdf"],[.15,"#ffcf6eb0"],[.44,"#ff96462f"],[1,"#f36c1000"]])t.addColorStop(s,r);e.fillStyle=t,e.fillRect(0,0,64,64);let i=new xn(n);return i.colorSpace=Ot,i}var zr;function op(n,e,t,i,s){zr??(zr=new Sr({map:T_(),blending:Er,depthWrite:!1,transparent:!0}));let r=new wr(zr);return r.position.set(e,t,i),r.scale.set(s,s,1),n.add(r),r}function ap(){return new jt({uniforms:{lit:Xo},transparent:!0,depthWrite:!1,vertexShader:`
      varying vec3 n,eye;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        n=normalMatrix*normal;
        eye=-p.xyz;
        gl_Position=projectionMatrix*p;
      }`,fragmentShader:`
      varying vec3 n,eye;
      uniform float lit;
      void main(){
        vec3 N=normalize(n),v=normalize(eye);
        vec3 sky=reflect(-v,N)*mat3(viewMatrix);
        float f=pow(1.-clamp(dot(N,v),0.,1.),3.);
        float line=1.-smoothstep(.012,.095,abs(sky.y-.165));
        float sun=pow(max(0.,dot(sky,vec3(.66,.75,.04))),95.);
        vec3 c=mix(vec3(.39,.28,.2),vec3(.64,.84,1.),smoothstep(-.05,.19,sky.y));
        gl_FragColor=vec4(c+vec3(.46*line+sun),(.08+.51*f+.29*line+.67*sun)*(1.-.69*lit));
      }`})}function lp(n,e,t){for(let[s,r,o]of lu)n.tube(s,r*.48,o,.075,.128,r*.96,3945264,8),n.tube(s,.76,o,.18,.24,1.5,3945264,8),n.tube(s,r-.39,o,.34,.16,.22,3945264,6),e.tube(s,r,o,.33,.244,.66,16777215,6),n.tube(s,r+.48,o,.06,.48,.33,3945264,6),n.tube(s,r+.73,o,.06,.1,.23,3945264,6),op(t,s,r,o,4.35);e.finish(t,!1,!1,rp)}function cp(n,e,t,i,s,r,o){let a=lu.map(()=>new Po(16756049,0,13,1.84));n.add(...a);let l=new Io(16767879,0,29,.426,.68,1.72);l.position.copy(t.lamp.position),l.position.x+=.108,l.target.position.set(16,-.26,0);let c=t.cars[0],h={value:0},u=new lt(new Fi(5.9,.205,16,24,1,!0).translate(0,8,0),new jt({uniforms:{power:h},blending:Er,transparent:!0,depthWrite:!1,vertexShader:`
        varying float density;
        void main(){
          vec4 pos=modelViewMatrix*vec4(position,1.);
          density=max(0.,dot(normalMatrix*normal,normalize(-pos.xyz)))*(1.-uv.y);
          gl_Position=projectionMatrix*pos;
        }`,fragmentShader:`
        varying float density;
        uniform float power;
        void main(){gl_FragColor=vec4(1.,.73,.31,power*density*density);}`}));u.position.copy(l.position),u.rotation.z=-Math.PI/2-.277,c.add(u),c.add(l,l.target);let f=op(c,l.position.x,l.position.y,0,2.47);f.material=zr.clone();let d=new C,g=new St,x=zr.clone();x.color.setHex(16725266);for(let p of[-1,1]){let v=new wr(x);v.position.set(-2.548,2.744,1.126*p),v.scale.set(1.036,1.036,1),t.cars[5].add(v)}let m=Be.smoothstep;return(p,v,y,_)=>{let T=Math.abs(_-12),w=m(T,4.2,6.65),A=m(T,6.45,8.46),R=m(T,5.62,7.32),M=w*(1-A),{x:b,z:P}=p;y_(i.color,w,A),i.intensity=2.53-.36*M-1.32*A,i.position.set(b+65,73-M*43-A*17,P+3-M*34-A*20),i.target.position.set(b,0,P),M_(s.color,w,A),s.intensity=.81-.29*A,b_(r.color,w,A),S_(r.groundColor,w,A),r.intensity=1.13-.42*A,w_(n.fog.color,w,A),o(v.position,y,w,A),cu.emissive.setHex(16758606).multiplyScalar(1.19*R),rp.emissive.setHex(16768139).multiplyScalar(1.38*R),zr.opacity=.98*R,zr.visible=R>0,R>0&&(d.copy(v.position).sub(c.position).applyQuaternion(g.copy(c.quaternion).invert()).sub(l.position).normalize(),f.material.opacity=R*(.11+.39*m(.05,.96,d.x))),f.visible=R>0&&d.x>-.14,Xo.value=R,x.opacity=.63*R,x.visible=R>0,l.intensity=R*615,h.value=R*.37,u.visible=R>0;let L=1/0,U;for(let{group:F}of e){let z=Math.hypot(b-F.position.x,P-F.position.z);z<L&&(L=z,U=F)}for(let F=0;F<a.length;F++)a[F].position.set(...lu[F]).applyMatrix4(U.matrixWorld),a[F].intensity=R*(F===0?58:79)*(1-m(L,46,90))}}var E_=[3.62,2.095,2.905,2.905,2.905,2.905],_i=new C,zi=new C,A_=new C,pc=new Qe,hp=new C,mc=new C,gc=new C;function Vr(n,e,t,i,s,r){let o=Math.cos(n.rotation.y),a=-Math.sin(n.rotation.y),l=t*(E_[e]-i);return r.set(n.position.x+l*o-s*a,n.position.y,n.position.z+l*a+s*o)}var Zn=20,zn=10,xc=(Zn+1)*zn,_c=[],hu=[],uu=[],vc=[];for(let n=0;n<=Zn;n++)uu.push(Math.cos(n*Math.PI/Zn)),vc.push(Math.sin(n*Math.PI/Zn));for(let n=0;n<zn;n++)_c.push(Math.cos(n*2*Math.PI/zn)),hu.push(Math.sin(n*2*Math.PI/zn));function C_(n){let e=new mt,t=[],i=[],s=[],r=new Te,o=()=>new kt(new Float32Array(6*xc*3),3).setUsage(vn),a=o(),l=o();for(let f=0;f<6;f++)for(let d=0;d<=Zn;d++){let g=Math.abs(d-Zn/2)<=1;r.setHex(g?d===Zn/2?15717272:11299647:2894377);for(let x=0;x<zn;x++){let m=f*xc+d*zn+x,p=m+(x+1)%zn-x;d<Zn&&t.push(m,p,m+zn,p,p+zn,m+zn),i.push(r.r,r.g,r.b),s.push(g?.32:.67,g?.72:.03)}}e.setAttribute("position",a),e.setAttribute("normal",l),e.setAttribute("color",new Je(i,3)),e.setAttribute("surface",new Je(s,2)),e.setIndex(t);let c=new lt(e,n);c.castShadow=c.receiveShadow=!0,c.name="Tender feeds and brake hoses";function h(f,d,g,x){let m=g.x-d.x,p=g.z-d.z,v=Math.hypot(m,p),y=f<2,_=y?.054:.04,T=Math.min(v*v/(7.8*_),Be.clamp((y?.686:.561)-.29*v,.235,y?.608:.517));gc.set(-p/v,0,m/v);for(let w=0;w<=Zn;w++){let A=.5*(1-uu[w]),R=x-T*vc[w],M=_*(w===Zn/2?1.48:Math.abs(w-Zn/2)===1?1.26:1);hp.set(m*vc[w],-2*T*uu[w],p*vc[w]).normalize(),mc.crossVectors(gc,hp);for(let b=0;b<zn;b++){let P=f*xc+w*zn+b,L=_c[b]*mc.x+hu[b]*gc.x,U=_c[b]*mc.y,F=_c[b]*mc.z+hu[b]*gc.z;a.setXYZ(P,d.x+m*A+M*L,d.y+R+M*U,d.z+p*A+M*F),l.setXYZ(P,L,U,F)}}}function u(f){e.setDrawRange(0,f*Zn*zn*6);for(let d of[a,l])d.clearUpdateRanges(),d.addUpdateRange(0,f*xc*3),d.needsUpdate=!0}return{mesh:c,lay:h,finish:u}}function up(n,e,t,i,s){let r=new $t,o=C_(s),a=new un(t.geometry,t.material,4);a.instanceMatrix.setUsage(vn),a.castShadow=a.receiveShadow=!0,a.name="Coupled knuckles",r.add(e,a,i,o.mesh),a.boundingSphere=new En(new C,26),o.mesh.geometry.boundingSphere=a.boundingSphere,e.matrixAutoUpdate=!1;let l,c,h,u;function f(){let d=n[4].visible?4:3,g=n[5].visible,x=n[0].position,m=n[5].position,p=g?m.distanceTo(n[d].position):1/0,v=p<6.22,y=d-1+Number(v);if(!(l===x.x&&c===x.z&&h===p&&u===d)){l=x.x,c=x.z,h=p,u=d,a.boundingSphere.center.copy(n[2].position);for(let _=0;_<=y;_++){let T=_,w=_===d?5:_+1;Vr(n[T],T,-1,.174,0,_i),Vr(n[w],w,1,.174,0,zi);let A=_i.x-zi.x,R=_i.z-zi.z;if(pc.makeRotationY(Math.atan2(-R,A)).scale(A_.set(Math.hypot(A,R),1,1)),pc.setPosition((_i.x+zi.x)/2,_i.y,(_i.z+zi.z)/2),_===0){e.matrix.copy(pc),e.matrixWorldNeedsUpdate=!0;for(let M=0;M<2;M++){let b=(2*M-1)*.894;Vr(n[0],0,-1,.073,b,_i),Vr(n[1],1,1,.073,b,zi),o.lay(M,zi,_i,1.143)}}else a.setMatrixAt(_-1,pc),Vr(n[T],T,-1,.047,.369,_i),Vr(n[w],w,1,.047,-.369,zi),o.lay(_+1,zi,_i,.787)}a.count=y,a.instanceMatrix.needsUpdate=!0,o.finish(2+y),i.visible=!v,i.visible&&(i.position.copy(n[d].position),i.rotation.y=n[d].rotation.y)}}return{group:r,bar:e,joints:a,tail:i,hose:o.mesh,update:f}}function fp(n){let e=n.position.y,t=.5,i=0,s=0,r=!1;return n.castShadow=!1,n.position.y=e-.053,{slider:n,hit:0,step(o,a){if(this.hit=0,!n.parent.visible){t=.5,i=s=0,r=!1,n.position.y=e-.053;return}if(!o||(t=Math.max(0,t-.01*o-.026*Math.max(0,i-a)),i=a,t<.68&&(r=!0),!r))return;let l=s;s+=1.13*o,(l<.5&&s>=.5||s>=1)&&(this.hit=s>=1?2:1,t=Math.min(1,t+.054),s>=1&&(s--,t>=.955&&(r=!1,s=0))),n.position.y=e-.053*Math.cos(2*Math.PI*s)}}}var dp=["AS0VyBYsFCkBKAEGlAaUYpFkg2R/YHw+eDRyLWoqPik/a0JtS2xPaVZeWktdSWlKaallq1yrWqlXmVOQTYpFiD6JP8hqyHLFd796t36YgJaRlpOck+SR7AHrAcorLAACAwQFBgcHCAkTFBUVFhcXGBkZGhskJSYmJygoKSoqKwABAgQFBwkTFRcXGRskJigBBAUFCQoSExcXGxwjJCgFCgsREhcjKCoFCwwQERciIyoFDA0PEBchIioFDQ4PFxwgISoBBQ4PHB0gKgAAAQ4PHR4fIAAADg8PHh8fAA8=","AS0ADgIGRQZHCEcnQyk2KlJcVVtvKmIpXydeCGMGtAe1IrMnsCmgKnR2cIKayK/Kr+tp62rKesh5w2ahYZtfm0fGSMlZyljrCOwD6gPNBckVyUN5Q3QWKgQpAScrLAAAAQICAwQEBQYJCgsLDA0NDg8PEBEVFhcXGBkgISIiIyQkJSYqKwAAAgQJCw0NDxEVFxkgIiQkJicqAAQJDREVGRofICQkJygqBAYJERIUFRoeHyQpKgYICRIUGhseJCgpBgcIEhMUGxwdHigoKQcHCBMUHB0dKAcHExQUHQc=","AhkLFcgWLRQpBCkBJwEHVQZXDlYnUik+Kj5eQmBdYXRphXuLh5Cni8aF0n3cdONd6wHrAco+hD7ITclXx1/BY7Zlp2OYX4xXhU2DAgMEBAUGBgcICAkKDA0ODg8QEBESEhMUFBUWFhcYAgQGBggKDA4QEBIUFBYYAQIGCwwQFBgAGQABAQYKABkaIxkBAQoLFAAaIiMBFBobISIBFBscIQELFBwdIQsQEBQdICEQEB0eHyAQEB4f","Ai4JryWwK64woTubMJYtkTCMWINuenZ7e4mFkJCUnpawlMGPz4fbe+Rs6ljsAesA0QLJFcgWLBMpBCkBJwEHUwdTJ08pPio+ZkJoVmZfXGJTaCltFXYGfgKIAJUDoAs+iz/JXshjxWq6balqmGeSXosaGxwcHR4eHyAmJygoKSoqKywsLQAAAQICAwQGBwgKCwwMDQ4ODxAQERISExQUFRYWFxgaHB4eICEmKCoqLAAAAgQGCAkKDA4OEBISFBYZGh4lJioqAAQKDhISFhguGBkZHiEqBAUJChIYLi8ZISIqBQYSGC8uGSIlKgYSLzA2LiIkJQYSMDE1NiIkBgkSMTI1IiMjJAkJEjI1IwkJMjM0NQkJMzQ=","ATdqmnmafJ1762jrYdxV5kTvL+8d5xXgCMoFvAWZDoAdcFFWV1BbPlgwTiU+IjMjKSkhMRZJE10BXAEFEwUZFBwXJgw4AUQAVQJkB3ARfSiBPoBcfGtwgF6NOp4uqCqvKbgrwS/INs1BzlLKYLxlsTYAAQECAwMEBQUGBwcICQkKCwsMDQ0ODxkaGxscHR8gISEiIyMkJSUmJycoKSkqKzU2AQEDBQUHCQkLDQ0PEBgZGxsdHh8hIyMlJycpKzUBBRgbHicrLDQ1BRcYHicsLTM0BRceHzIzBRYXHzIFCRUWHzEyCRQVHzAxCRQfIy8wCRMUIy4vCRITIy4JDRIjJy0uDRESJyctDRARJycNEA=="];function pp(n,e,t){let i=new mt;return i.setAttribute("position",new Je(n,3)),i.setIndex(e),t?i.setAttribute("normal",new Je(t,3)):i.computeVertexNormals(),i}function R_(){let n=[],e=[],t=[],i=0;for(let s of[0,1,2,3,0,4,4]){let r=Uint8Array.from(atob(dp[s]),c=>c.charCodeAt(0)),o=n.length/3,a=1+r[0],l=i;for(let c=1;c<=r[0];c++){let h=Array.from({length:r[c]},()=>new me(i+r[a++],r[a++]-120)),u=n.length/3;for(let f=0;f<h.length;f++){let d=h[f],g=d.clone().sub(h[f?f-1:h.length-1]),x=h[(f+1)%h.length].clone().sub(d),m=Math.min(4,.38*g.length(),.38*x.length()),p=g.normalize().add(x.normalize()).normalize();l=Math.max(l,d.x);for(let[_,T,w]of[[1,-.003,1],[1,.011,.944],[.68,.014,.7],[0,.015,0]])n.push((d.x+_*m*p.y)/1500,d.y/1500-_*m*p.x/1500,T),e.push(w*p.y,-w*p.x,Math.sqrt(1-w*w));let v=u+f*4,y=u+(f+1)%h.length*4;for(let _=0;_<3;_++){let T=v+_,w=y+_;t.push(T,w,w+1,T,w+1,T+1)}}}for(;a<r.length;a++)t.push(o+r[a]*4+3);i=l+24}return pp(n,t,e).translate(-(i-24)/3e3,0,0)}function mp(n){let e=[],t=[],i=n.length;for(let s=0;s<40;s++){let r=Math.floor(s/10),o=Math.PI/2*(r+s%10/9);for(let[a,l]of n){let c=(r===1||r===2?-.455:.455)+a*Math.cos(o),h=(r>1?-.101:.101)+a*Math.sin(o);e.push(c,h,l||Math.sqrt(.792**2-(h-.037)**2)-.004)}for(let a=0;a<i-1;a++){let l=s*i+a,c=(s+1)%40*i+a;t.push(l,c,c+1,l,c+1,l+1)}}return pp(e,t)}var gp=R_(),xp=mp([[.055,0],[.061,.831],[.06,.843],[.054,.849],[.031,.851]]),_p=mp([[.052,.841],[.061,.847],[.063,.856],[.06,.867],[.055,.873],[.049,.874],[.043,.87],[.038,.865],[.034,.866],[.029,.871],[.023,.871],[.019,.865],[.019,.853]]);function P_(){let n=[[20,32,20,29],[16,31,18,23],[10,30,13,19],[2,30,5,18],[-16,32,-11,19],[-16,29,-11.2,17],[-18,4,-12,6],[-18,0,-11,6],[-14,-2,-9,8],[-10,2,-5,10],[-6,5,1,11],[0,5,12,10],[5,1,19,5],[7,-7,22,-3],[7,-15,22,-12],[5,-22,19,-21],[2,-26,13,-28],[-3,-27,5,-32],[-8,-26,-5,-33],[-11,-23,-13,-30],[-13,-20,-19,-26],[-8,-16,-21,-19],[-8,-13,-21,-14],[-10,-10,-19,-10],[-13,-9,-16,-9]];for(let a=0;a<2;a++){let l=[n[0]];for(let c=1;c<n.length;c++)for(let h of[.25,.75])l.push(n[c].map((u,f)=>Be.lerp(n[c-1][f],u,h)));l.push(n.at(-1)),n=l}let e=[],t=[],i=new mt,s=[[0,0],[0,3],[.09,4.4],[.5,5],[.91,4.4],[1,3],[1,0]],r=s.length;for(let[a,l,c,h]of n){let u=e.length/3;for(let[f,d]of s)e.push((a+(c-a)*f)/100,(l+(h-l)*f)/100,d/100);if(u)for(let f=u;f<u+r-1;f++)t.push(f-r,f,f+1,f-r,f+1,f+1-r)}let o=e.length/3-r;for(let a=1;a<r-1;a++)t.push(0,a,a+1,o,o+a+1,o+a);return i.setAttribute("position",new Je(e,3)),i.setIndex(t),i.computeVertexNormals(),i}var fu=P_();function yp(n,e,t){let i=new mt,s=[],r=[],o=e.length;for(let a=0;a<n;a++)for(let l=0;l<o;l++){let c=a*o+l,h=a*o+(l+1)%o;s.push(...t(a,...e[l])),a<n-1&&r.push(c,h,c+o,h,h+o,c+o)}for(let a of[0,n-1]){let l=s.length/3,c=a*o;s.push(...t(a,0,0));for(let h=0;h<o;h++){let u=c+h,f=c+(h+1)%o;a?r.push(l,u,f):r.push(l,f,u)}}return i.setAttribute("position",new Je(s,3)),i.setIndex(r),i.computeVertexNormals(),i}var Mp=[[1,0],[.88,.62],[.54,.928],[0,1],[-.54,.928],[-.88,.62],[-1,0],[-.88,-.62],[-.54,-.928],[0,-1],[.54,-.928],[.88,-.62]],vp=[[.164,.049,.073],[.198,.046,.067],[.233,.038,.062],[.293,.035,.055],[.456,.031,.049],[.528,.033,.05],[.563,.041,.051],[.584,.064,.053],[.604,.094,.056]],du=yp(vp.length,Mp,(n,e,t)=>{let[i,s,r]=vp[n];return[i,s*e,r*t]}),Mc=n=>.533+.104*n*n,bp=[[1,0],[1,-.68],[.97,-.88],[.9,-.98],[.71,-1],[-.72,-1],[-.92,-.96],[-1,-.71],[-1,0],[-1,.71],[-.92,.96],[-.72,1],[.71,1],[.9,.98],[.97,.88],[1,.68]],yc=yp(33,bp,(n,e,t)=>{let i=(n-16)/16,s=Math.max(0,Math.abs(i)*8-7),r=Mc(i)+(.128-.104*i*i)*e*(1-.68*s*s);return[r*Math.cos(i),r*Math.sin(i),.089*t*(1-.54*s*s)]});function Sp(n){return[[.509,n-.069],[.509,n+.006],[.512,n+.019],[.518,n+.025],[.526,n+.0265],[.533,n+.024],[.539,n+.016],[.544,n+.008],[.551,n+.003],[.562,n+.001],[.578,n+7e-4],[.62,n],[.678,n-.0016],[.699,n-.0035],[.708,n-.008],[.713,n-.016],[.714,n-.023],[.714,n-.058],[.708,n-.066],[.693,n-.069],[.509,n-.069]]}function wp(n,e,t){if(e===du||e===yc)n.push([t,e===yc?bp.length:Mp.length,e.attributes.position.count-2]);else if(e.isLatheGeometry||e.type==="LatheGeometry"){let{segments:i,points:s}=e.parameters;i>=32&&i%2===0&&n.push([t,s.length,e.attributes.position.count])}}function pu(n,e){let t=n.index,i=t.array,s=[],r=i.constructor.from({length:n.attributes.position.count},(a,l)=>l);for(let[a,l,c]of e)for(let h=a+l;h<a+c;h+=2*l)for(let u=h;u<h+l;u++)r[u]-=l;for(let a=0;a<i.length;a+=3){let l=r[i[a]],c=r[i[a+1]],h=r[i[a+2]];l!==c&&c!==h&&l!==h&&s.push(l,c,h)}let o=new kt(new i.constructor(s),1);return a=>n.setIndex(a?o:t)}var ri=.212,fs=1.278,Vi=.475,bc=.208,vi=1.358,yi=.693,us=.115,Gs=1.049,Ws=.289,ds=1.16,ps=Math.hypot(.348,.129);function L_(n,e){let{bar:t,piston:i}=n,s=(t.position.y-.756)/.348,r=(t.position.x+.949)/.348,o=-.949+.129*s,a=.756-.129*r,l=ri-o,c=fs-a,h=l*l+c*c,u=.5*(1+(ds**2-Vi**2)/h),f=Math.sqrt(ds**2/h-u*u),d=o+u*l+f*c,g=a+u*c-f*l,x=ri+(d-ri)*bc/Vi,m=fs+(g-fs)*bc/Vi,p=i.position.x-.142,v=.681,y=0,_=1,T;for(let R=0;R<6;R++){let M=vi-m-us*_,b=vi-v-yi*_,P=Math.sqrt(Gs**2-M*M),L=Math.sqrt(Ws**2-b*b);T=x+P,y+=(p+L-T-(yi-us)*y)/(yi-us+y/_*(yi*b/L-us*M/P)),_=Math.sqrt(1-y*y)}let w=T-us*y,A=(R,M,b,P,L)=>{e[R]=M,e[R+1]=b,e[R+2]=P,e[R+3]=L};A(0,t.position.x,t.position.y,(o-t.position.x)/ps,(a-t.position.y)/ps),A(4,o,a,(d-o)/ds,(g-a)/ds),A(8,ri,fs,(d-ri)/Vi,(g-fs)/Vi),A(12,x,m,(T-x)/Gs,(vi-_*us-m)/Gs),A(16,w,vi,y,-_),A(20,p,v,(w+yi*y-p)/Ws,(vi-yi*_-v)/Ws),A(24,w,vi,1,0)}function Tp(n,e,t,i){let s=e.mesh(n),r=s.geometry;s.name="Outside valve gear",r.boundingSphere=new En(new C(.25,1,0),2.34);let o=r.attributes.position.setUsage(vn),a=r.attributes.normal.setUsage(vn),l=o.array.slice(),c=a.array.slice(),h=new kt(new Float32Array(2*o.count),2);r.setAttribute("uv",h);for(let{start:d,end:g,len:x}of t)for(let m=d;m<g;m+=3)h.setXY(m/3,l[m]/x,l[m+1]);let u=i.map(()=>new Float64Array(28)),f;return d=>{if(d!==f){f=d;for(let g=0;g<2;g++)L_(i[g],u[g]);for(let g=0;g<t.length;g++){let{start:x,end:m}=t[g],p=u[g<7?0:1],v=g%7*4,y=p[v],_=p[v+1],T=p[v+2],w=p[v+3];for(let A=x;A<m;A+=3)o.array[A]=y+T*l[A]-w*l[A+1],o.array[A+1]=_+w*l[A]+T*l[A+1],a.array[A]=T*c[A]-w*c[A+1],a.array[A+1]=w*c[A]+T*c[A+1]}o.needsUpdate=a.needsUpdate=!0}}}var st=1646890,Y=3160386,bi=2373704,Ko=4608866,Ae=10661296,Qt=15575879,wc=16768913,Rt=12530977,Mi=15025186,ft=7808797,Se=[-1,1],ht=Math.PI,ie=new C(1,0,0),G=new C(0,1,0),W=new C(0,0,1),et=11954230,j=15842401,oi=12634316,Q=4937055,ae=5793131,Jn=922908,Ep=new Bn,Hi=new Map,Mu=new ss({vertexColors:!0});Mu.onBeforeCompile=n=>{n.vertexShader=`attribute vec2 surface; varying vec2 vFinish;
`+n.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vFinish=surface;`),n.fragmentShader=`varying vec2 vFinish;
`+n.fragmentShader.replace("#include <metalnessmap_fragment>","float metalnessFactor=vFinish.y;").replace("#include <roughnessmap_fragment>","float roughnessFactor=vFinish.x;")};var Pp=new Map;for(let[n,e,t]of[[.33,.41,[Ae,oi,Qt,j,wc,et]],[.45,.27,[Y,Ko,Q,ae,st]],[.36,.14,[bi,Rt,ft,Mi]]])for(let i of t)Pp.set(i,[n,e]);var D_=[.84,.025],Hr=5339269,Lp=10359558,_u=14475749,Dp=new Map;for(let[n,e,t,i]of[[1,.46,.57,[st,Y,Q,Ko,ae]],[2,.335,.21,[bi,Rt,ft,Mi,2643577,3766171]],[3,.31,.81,[Qt,j]],[4,.32,.74,[Ae,oi]],[5,.34,.73,[et]],[6,.207,.13,[Hr]],[7,.205,.15,[Lp]],[8,.195,.87,[_u]]])for(let s of i)Dp.set(s,[e,t,n]);var Zt=new C,Jt=new C,Sc=new Te,Jo=n=>n===G?null:new St().setFromUnitVectors(G,n);function Up(n,e,t,i){let s=[n,e,t,i].join("/");if(!Hi.has(s)){let r=new Bn(1,1,1,3,3,3),{position:o,normal:a}=r.attributes;for(let l=0;l<o.count;l++){Zt.fromBufferAttribute(o,l);let c=Math.sign(Zt.x),h=Math.sign(Zt.y),u=Math.sign(Zt.z);Jt.set(Math.abs(Zt.x)>.45?c:0,Math.abs(Zt.y)>.45?h:0,Math.abs(Zt.z)>.45?u:0).normalize(),a.setXYZ(l,Jt.x,Jt.y,Jt.z),o.setXYZ(l,c*(n/2-i)+i*Jt.x,h*(e/2-i)+i*Jt.y,u*(t/2-i)+i*Jt.z)}Hi.set(s,r)}return Hi.get(s)}var Xt=class{constructor(e=0){er(this,"p",[]);er(this,"c",[]);er(this,"n",[]);er(this,"i",[]);er(this,"surface",[]);this.area=e}put(e,t,i,s,r,o=1,a=1,l=1,c){let{position:h,normal:u}=e.attributes,f=this.p.length/3;this.rings&&wp(this.rings,e,f),Sc.setHex(t);let[d,g,x=0]=(this.area?Dp:Pp).get(t)||D_;for(let p=0;p<h.count;p++)Zt.fromBufferAttribute(h,p),Zt.set(Zt.x*o,Zt.y*a,Zt.z*l),Jt.fromBufferAttribute(u,p),Jt.set(Jt.x/o,Jt.y/a,Jt.z/l).normalize(),c&&(Zt.applyQuaternion(c),Jt.applyQuaternion(c)),this.p.push(Zt.x+i,Zt.y+s,Zt.z+r),this.n.push(Jt.x,Jt.y,Jt.z),this.c.push(Sc.r,Sc.g,Sc.b),this.surface.push(d,g),this.area&&this.surface.push(x,this.area);let m=e.index?.array;if(m)for(let p=0;p<m.length;p++)this.i.push(f+m[p]);else for(let p=0;p<h.count;p++)this.i.push(f+p)}box(e,t,i,s,r,o,a,l=0,c=W){this.put(Ep,e,t,i,s,r,o,a,l&&new St().setFromAxisAngle(c,l))}bevel(e,t,i,s,r,o,a,l,c=0,h=W){this.put(Up(r,o,a,Math.min(l,Math.min(r,o,a)*.49)),e,t,i,s,1,1,1,c&&new St().setFromAxisAngle(h,c))}beam(e,t,i,s,r,o,a,l,c=l){let h=new C(r-t,o-i,a-s),u=h.length();this.put(Ep,e,(t+r)/2,(i+o)/2,(s+a)/2,u,l,c,new St().setFromUnitVectors(ie,h.normalize()))}drum(e,t,i,s,r,o,a=G,l=16,c=1){let h=l+"/"+c;Hi.has(h)||Hi.set(h,new Fi(c,1,1,l)),this.put(Hi.get(h),e,t,i,s,r,o,r,Jo(a))}rod(e,t,i,s,r,o,a,l,c=10){let h=new C(r-t,o-i,a-s),u=h.length();this.drum(e,(t+r)/2,(i+o)/2,(s+a)/2,l,u,h.normalize(),c)}pipe(e,t,i){let s=new di(t.map(r=>new C(...r)));this.put(new Is(s,t.length*3,i,8,!1),e,0,0,0)}lathe(e,t,i,s,r,o,a){let l="l"+o+"/"+a.join("/");Hi.has(l)||Hi.set(l,new Ni(a.map(([c,h])=>new me(h,c)),o)),this.put(Hi.get(l),e,t,i,s,1,1,1,Jo(r))}band(e,t,i,s,r,o,a,l=.036,c=40){let h=a/2,u=Math.min(.012,h*.44,l*.4);this.lathe(e,t,i,s,r,c,[[-h,o-l],[-h,o-u],[u-h,o],[h-u,o],[h,o-u],[h,o-l]])}ring(e,t,i,s,r,o,a=44){let l=r/2,c=o;this.lathe(e,0,0,t,W,a,[[-l+c,s],[-l,s+c],[-l,i-c],[-l+c,i],[l-c,i],[l,i-c],[l,s+c],[l-c,s],[-l+c,s]])}geometry(){if(!this.g){let e=this.g=new mt;for(let[t,i,s]of[["position",this.p,3],["normal",this.n,3],["color",this.c,3],["surface",this.surface,this.area?4:2]])e.setAttribute(t,new Je(i,s));e.setIndex(this.i)}return this.g}mesh(e,t=0,i=0,s=0,r=this.area?dc:Mu){let o=new lt(this.geometry(),r);return o.position.set(t,i,s),o.castShadow=o.receiveShadow=!0,e.add(o),o}};function Ap(n,e,t,i,s,r,o){if(typeof document>"u")return;let a=document.createElement("canvas");a.width=e==="5"?128:512,a.height=128;let l=a.getContext("2d");l.fillStyle="#ffe19c",l.font="800 108px Besley",l.textAlign="center",l.fillText(e,a.width/2,105,a.width*.94);let c=new xn(a);c.colorSpace=Ot,c.anisotropy=4;let h=new Ht({map:c,alphaTest:.31,alphaToCoverage:!0}),u=new on(r,o);for(let f of Se){let d=new lt(u,h);d.rotation.y=f<0?ht:0,d.position.set(t,i,s*f),n.add(d)}}var U_=new on;function vu(n,e,t,i,s,r,o){n.put(U_,Hr,e,t,i,s,r,1,new St().setFromAxisAngle(G,o))}function F_(n,e){n.bevel(Y,-3.084,1.708,0,1.185,.068,1.093,.011),n.bevel(st,-2.372,2.42,0,1.574,1.582,1.036,.129),n.bevel(Y,-1.579,3.124,0,.103,.976,1.09,.023),n.bevel(Q,-3.159,2.323,0,.142,1.116,.93,.066),n.drum(st,-3.228,2.176,0,.358,.115,ie,32),n.band(ae,-3.285,2.176,0,ie,.346,.048,.045,32),n.drum(Y,-3.303,2.176,0,.286,.051,ie,28),n.rod(Ae,-3.349,2.19,-.191,-3.349,2.19,.227,.036),n.bevel(ft,-3.609,3.557,0,.097,.163,2.131,.017),n.rod(j,-3.661,3.578,-1.019,-3.661,3.578,1.019,.018);for(let t of Se){let i=.782*t;for(let s of Se)n.bevel(Rt,-3.6,3.081,i+s*.246,.1,.867,.087,.014),n.bevel(ft,-3.628,3.081+s*.378,i,.082,.079,.513,.013);vu(e,-3.62,3.081,i,.433,.701,-ht/2),n.box(ft,-3.653,3.181,i,.028,.035,.425),n.bevel(Qt,-3.642,2.706,i,.104,.038,.509,.009),n.bevel(Rt,-3.619,2.633,t*.483,.096,1.883,.073,.014),n.bevel(ft,-3.615,2.141,i,.061,.836,.498,.021);for(let s=-1;s<=1;s++)n.bevel(Rt,-3.652,2.152,i+.144*s,.024,.752,.139,.008);n.pipe(j,[[-3.643,1.815,t*.515],[-3.715,1.857,t*.515],[-3.728,1.944,t*.515],[-3.728,2.942,t*.515],[-3.714,3.012,t*.515],[-3.651,3.041,t*.515]],.024);for(let s of[1.816,3.04])n.drum(Y,-3.66,s,t*.515,.053,.062,ie,10);n.bevel(Y,-3.652,3.466,i,.165,.042,.539,.012),n.rod(et,-3.269,2.386,.365*t,-3.269,3.17,.365*t,.033),n.rod(j,-3.268,3.157,.374*t,-3.268,3.157,.173*t,.031),n.drum(j,-3.294,3.147,.164*t,.119,.081,ie,24),n.drum(15453842,-3.337,3.147,.164*t,.092,.01,ie,20),n.rod(st,-3.347,3.127,.164*t,-3.347,3.199,t*.214,.011,8),n.drum(j,-3.545,1.143,.894*t,.084,.142,ie,14)}n.rod(Q,-3.261,2.814,-.367,-3.261,2.814,.367,.034),n.put(new _n(.127,.019,7,24).rotateY(ht/2),Mi,-3.389,2.828,0),n.drum(j,-3.324,2.828,0,.045,.199,ie,12);for(let t of[-.72,.72])n.box(et,-3.39,2.828,0,.025,.254,.019,t,ie)}function N_(n,e){n.area=Ge.CONTROLS;let t=-2.228,i=3.034;n.pipe(et,[[-3.128,2.755,.461*e],[-3.07,2.78,.551*e],[t-.106,2.78,.551*e],[t,2.804,.551*e],[t,2.991,.551*e]],.032),n.drum(Y,t,i,.525*e,.151,.154,W,28),n.band(j,t,i,.596*e,W,.15,.055,.039,32),n.drum(15587758,t,i,.615*e,.116,.014,W,32);for(let s=-4;s<=4;s++){let r=s*.526,o=Math.sin(r),a=Math.cos(r);n.box(Y,t+.092*o,i+.092*a,e*.624,.009,s%2?.014:.027,.006,-r)}n.rod(st,t+.024,i-.029,.629*e,t-.052,i+.069,.629*e,.009,8),n.drum(j,t,i,.634*e,.019,.019,W,12),n.rod(et,-2.564,2.629,.605*e,-2.564,2.927,.605*e,.043),n.drum(j,-2.564,2.914,.671*e,.069,.199,W,16),n.put(new _n(.122,.017,7,28),Mi,-2.564,2.914,.763*e);for(let s of[-1.08,0,1.08])n.box(Rt,-2.564,2.914,.762*e,.233,.023,.024,s);n.drum(Qt,-2.564,2.914,.789*e,.039,.032,W,6),n.rod(Ae,-2.776,2.551,.73*e,-2.93,2.988,.73*e,.024),n.rod(ae,-2.93,2.988,.73*e,-2.93,2.988,.91*e,.038,16),n.drum(j,-2.93,2.988,.91*e,.04,.027,W,12),n.drum(et,-2.77,3.496,.691*e,.031,.289,G),n.drum(Y,-2.77,3.391,.691*e,.112,.062,G,20,.49),n.lathe(16768924,-2.77,3.329,.691*e,G,20,[[-.088,0],[-.077,.052],[-.043,.079],[.024,.064],[.065,.048]]),n.drum(j,-2.77,3.252,.691*e,.062,.026,G,16)}function B_(n){yu(n,-2.598,4.053,2.48,1.3,.265,[-.702,.702],2.093,1.111,!0),n.bevel(st,-2.63,4.064,0,.872,.158,.957,.028);for(let e of Se){for(let t=0;t<3;t++)n.bevel(Q,-2.63,4.023+t*.052,.489*e,.801,.022,.131,.009,.35*e,ie);n.bevel(st,-2.598,3.723,1.272*e,2.472,.108,.1,.027),n.rod(j,-3.83,3.709,1.319*e,-1.366,3.709,1.319*e,.02);for(let t of[-3.649,-3.3,-1.896,-1.547])n.bevel(Q,t,3.744,1.319*e,.04,.113,.037,.011),n.drum(j,t,3.757,1.343*e,.021,.02,W,10);n.rod(Q,-3.093,4.204,.441*e,-2.167,4.204,.441*e,.019);for(let t of[-.326,.326])n.bevel(st,-2.63+t,4.212,.349*e,.075,.03,.222,.012),n.drum(ae,-2.63+t,4.236,.317*e,.021,.026,G,10),n.drum(Ae,-2.63+t,4.215,.449*e,.033,.119,ie,16)}n.bevel(Ko,-2.63,4.169,0,.972,.079,1.124,.029)}function O_(n,e,t){n.area=Ge.CAB,n.bevel(Rt,-2.594,2.125,.795*t,2.04,1.015,.616,.035),n.bevel(Qt,-2.594,2.633,.805*t,2.089,.062,.657,.013),n.bevel(ft,-2.593,2.68,t*1.12,2.077,.065,.124,.018),n.bevel(Rt,-2.594,3.593,.79*t,2.09,.188,.643,.019),vu(e,-1.565,3.102,.797*t,.465,.806,ht/2);for(let i of[.55,1.04])n.bevel(Rt,-1.56,3.114,i*t,.092,.912,.066,.014);for(let i of[2.674,3.531])n.bevel(ft,-1.56,i,.794*t,.113,.082,.538,.014);n.rod(Y,-1.531,3.135,.57*t,-1.531,3.135,1.03*t,.018);for(let i of[-3.577,-2.922,-2.266,-1.611]){n.bevel(Rt,i,3.123,1.074*t,.102,.948,.183,.02),n.bevel(ft,i,3.12,1.166*t,.054,.761,.016,.006);for(let s of[2.769,3.463])n.drum(j,i,s,1.18*t,.016,.024,W,10)}for(let i of[-3.249,-2.594,-1.939]){let s=i===-2.594,r=s?3.274:2.726;for(let o of Se)n.bevel(ft,i+o*.258,3.113,1.096*t,.049,.824,.071,.011);for(let o of[r,3.49])n.bevel(Rt,i,o,1.106*t,.548,.055,.076,.012);vu(e,i,(r+3.49)/2,1.082*t,.484,3.463-r,t>0?0:ht),s||n.bevel(ft,i,3.195,1.124*t,.506,.031,.041,.009),n.bevel(j,i,r+.013,1.148*t,.159,.034,.029,.009),n.rod(et,i-.28,3.499,1.148*t,i+.28,3.499,1.148*t,.016)}for(let i of Se){let s=-2.594+i*.945;n.bevel(ft,s,2.131,1.107*t,.109,.932,.055,.013);for(let r=0;r<5;r++)n.drum(et,s,1.779+r*.187,1.137*t,.023,.026,W,12,.81);n.bevel(Qt,-2.594+i*.855,2.14,1.114*t,.023,.749,.022,.006);for(let r of[1.821,2.461]){let o=-2.594+i*.802;n.drum(j,o,r,1.12*t,.032,.026,W,12),n.drum(Y,o,r,1.135*t,.016,.019,W,6)}}for(let i of[1.764,2.516])n.bevel(Qt,-2.594,i,1.114*t,1.73,.024,.021,.006);n.put(fu,j,-2.594,2.14,t*1.099,1.023,1,1,t>0?null:new St().setFromAxisAngle(G,ht)),N_(n,t)}function k_(n,e){n.area=Ge.STEP;let t=-3.568,i=[[1.91,1.158],[1.91,1.229],[1.934,1.289],[1.99,1.312],[2.11,1.312],[3.232,1.312],[3.366,1.312],[3.426,1.288],[3.45,1.23],[3.45,1.193]],s=new di(i.map(([r,o])=>new C(t,r,e*o)));n.put(new Is(s,44,.035,14),j,0,0,0);for(let[r,o]of[[1.91,1.133],[3.45,1.17]])n.drum(Y,t,r,e*o,.077,.068,W,20),n.band(et,t,r,e*(o+.034),W,.068,.034,.038,20),n.drum(j,t,r,e*(o+.054),.048,.041,W,16);for(let r of Se){let o=-3.346+r*.204;n.bevel(Y,o,1.151,1.052*e,.066,.83,.077,.012,-.11*e,ie),n.bevel(Q,o,1.482,1.024*e,.111,.132,.139,.015),n.drum(Ae,o,1.464,1.1*e,.034,.03,W,6)}for(let r=0;r<3;r++){let o=1.364-.29*r,a=1.018+r*.032;n.bevel(Y,-3.346,o,a*e,.46,.073,.062,.012),n.bevel(Q,-3.346,o,(a+.246)*e,.466,.074,.064,.012),n.rod(Ae,-3.554,o+.027,(a+.273)*e,-3.138,o+.027,(a+.273)*e,.017,12);for(let l of Se){let c=-3.346+l*.204;n.bevel(Y,c,o,(a+.121)*e,.064,.072,.23,.013),n.drum(j,c,o-.004,(a+.282)*e,.021,.022,W,12)}for(let l=-2;l<=2;l++)n.bevel(ae,-3.346+l*.067,o+.021,(a+.123)*e,.036,.047,.235,.009)}}function z_(n){n.area=Ge.FRONT;let e=2.37;n.lathe(Q,0,e,0,ie,56,[[2.689,.812],[2.74,.83],[2.777,.807],[2.79,.76],[2.79,.646],[2.804,.625],[2.81,.567]]),n.drum(Y,2.79,e,0,.695,.07,ie,52),n.lathe(st,0,e,0,ie,56,[[2.796,.61],[2.854,.613],[2.871,.59],[2.883,.545],[2.926,.38],[2.944,.175],[2.946,0]]),n.band(ae,2.84,e,0,ie,.621,.044,.039,52),n.band(Ae,2.872,e,0,ie,.584,.017,.019,52);for(let t=0;t<24;t++){let i=t*ht/12,s=Math.cos(i),r=Math.sin(i);if(n.drum(ae,2.794,e+.752*s,.752*r,.028,.038,ie,10,.83),t%3||t===18||t===12)continue;let o=e+.663*s,a=.663*r;n.drum(Y,2.843,o,a,.066,.119,ie,14),n.bevel(Q,2.909,e+.61*s,.61*r,.086,.22,.089,.024,i,ie),n.drum(ae,2.959,o,a,.059,.032,ie,14),n.drum(Ae,2.99,o,a,.044,.056,ie,6,.89),n.drum(Y,3.022,o,a,.024,.017,ie,10)}n.drum(Ae,2.952,e,-.641,.043,.841,G,16);for(let t of Se){let i=e+.254*t;n.bevel(Q,2.943,i,-.381,.098,.087,.54,.028),n.bevel(Y,2.855,i+t*.104,-.651,.198,.107,.11,.027),n.drum(ae,2.952,i+t*.105,-.641,.077,.095,G,16),n.drum(Q,2.952,i,-.641,.072,.114,G,16),n.band(j,2.952,i+t*.05,-.641,G,.075,.025,.024,16),n.drum(Y,2.952,e+t*.411,-.641,.057,.043,G,12);for(let s of[-.165,-.464])n.drum(Ae,2.998,i,s,.028,.041,ie,10,.8)}n.drum(Y,2.943,e,0,.268,.111,ie,40),n.drum(ft,3.005,e,0,.235,.049,ie,40),n.lathe(j,0,e,0,ie,40,[[2.969,.259],[2.993,.271],[3.024,.266],[3.049,.246],[3.049,.225],[3.019,.21]]),n.put(fu,j,3.027,e,0,.528,.51,.78,new St().setFromAxisAngle(G,ht/2))}function V_(n){n.area=Ge.LANTERN;let e=3.55;n.bevel(Q,2.631,3.184,0,.648,.109,.826,.032),n.bevel(st,2.575,e,0,.51,.715,.73,.071);for(let t of Se){n.bevel(Q,2.571,e,t*.361,.342,.487,.041,.018),n.bevel(bi,2.571,e,t*.379,.303,.448,.023,.011);for(let i of[3.38,3.72])n.drum(j,2.476,i,t*.398,.023,.024,W,10);n.drum(ae,2.915,e,t*.362,.034,.251,G,14);for(let i of[3.496,3.604])n.drum(j,2.915,i,t*.362,.044,.038,G,14)}n.bevel(j,2.589,3.896,0,.611,.055,.817,.025),n.bevel(Y,2.589,3.931,0,.568,.049,.76,.021),n.lathe(Q,2.584,0,0,G,26,[[3.93,.245],[3.963,.225],[3.988,.147],[4.022,.137],[4.084,.137],[4.084,0]]),n.band(j,2.584,4.019,0,G,.154,.032,.03,26),n.lathe(st,2.584,0,0,G,26,[[4.067,.113],[4.088,.194],[4.114,.192],[4.139,.137],[4.149,0]]),n.lathe(Y,0,e,0,ie,48,[[2.789,.341],[2.855,.372],[2.962,.377],[2.989,.349],[2.987,.27]]),n.band(Qt,2.903,e,0,ie,.381,.026,.023,48),n.lathe(j,0,e,0,ie,52,[[2.962,.35],[2.987,.366],[3.037,.366],[3.062,.354],[3.075,.331],[3.075,.31],[3.053,.297]]),n.lathe(_u,0,e,0,ie,52,[[3.047,.306],[3.018,.291],[2.968,.249],[2.912,.18],[2.877,.112],[2.855,.053],[2.853,0]]),n.drum(j,2.925,e,0,.052,.139,ie,18),n.lathe(_u,0,e,0,ie,24,[[2.987,.052],[3.002,.065],[3.038,.059],[3.06,.034],[3.063,0]]);for(let t=0;t<8;t++){let i=ht*(t+.5)/4;n.drum(Ae,3.076,e+.336*Math.cos(i),.336*Math.sin(i),.015,.018,ie,9)}}function H_(n){n.area=Ge.PILOT;function e(t,i,s,r,o,a,l,c,h,u){let f=new C(o-i,a-s,l-r);n.put(Up(f.length(),c,h,u),t,(i+o)/2,(s+a)/2,(r+l)/2,1,1,1,new St().setFromUnitVectors(ie,f.normalize()))}n.bevel(Rt,3.063,1.342,0,.258,.366,2.482,.037),n.bevel(Y,3.071,1.533,0,.306,.061,2.511,.019);for(let t of Se){for(let i of[.44,.741,1.06])n.drum(ft,3.19,1.355,i*t,.074,.029,ie,14),n.drum(Ae,3.217,1.355,i*t,.047,.05,ie,6,.9);e(Y,2.919,.974,.805*t,3.536,.229,1.169*t,.099,.091,.014),e(Y,4.249,.217,-.023*t,3.476,.217,1.241*t,.159,.154,.025),e(ae,4.314,.213,0,3.54,.213,1.274*t,.089,.056,.016),e(ft,3.67,.687,0,3.322,.687,1.086*t,.094,.101,.016),n.pipe(Q,[[3.176,1.43,1.17*t],[3.283,1.437,1.17*t],[3.313,1.49,1.17*t],[3.313,1.492,.82*t],[3.303,1.438,.744*t],[3.181,1.419,.744*t]],.025),n.drum(Y,3.206,1.432,1.175*t,.055,.051,ie,12)}for(let t=-6;t<=6;t++){let i=.196*t,s=4.242-.116*Math.abs(t);e(t===0||Math.abs(t)===6?ft:Rt,3.1,1.225,.148*t,s,.239,i,.111,.093,.015),n.drum(Y,s+.064,.228,i,.026,.055,ie,10)}n.bevel(Q,3.215,1.265,0,.117,.403,.544,.042);for(let t of Se)for(let i of[1.141,1.381])n.drum(Ae,3.283,i,.199*t,.037,.046,ie,6);n.bevel(st,3.406,1.245,0,.462,.198,.222,.032),n.bevel(Y,3.654,1.245,0,.265,.226,.327,.044),n.bevel(ae,3.797,1.249,.074,.182,.229,.191,.054),n.drum(Ae,3.739,1.248,.078,.048,.278,G,14),n.bevel(Q,3.831,1.236,-.072,.14,.195,.141,.031),n.pipe(st,[[3.243,1.334,-.326],[3.393,1.224,-.382],[3.567,.969,-.445],[3.699,.864,-.644],[3.602,1.062,-.732],[3.354,1.44,-.837]],.034),n.drum(et,3.254,1.33,-.324,.056,.112,ie,12),n.area=Ge.BODY}function G_(n){n.drum(st,-.794,2.279,-1.052,.218,.796,ie,48);for(let o of Se){let a=o>0?ie:new C(-1,0,0),l=-.794+o*.29;n.lathe(Y,-.794,2.279,-1.052,a,44,[[.395,.216],[.414,.217],[.45,.211],[.484,.196],[.514,.171],[.54,.137],[.557,.094],[.563,.051],[.564,0]]),n.band(Q,-.794+o*.404,2.279,-1.052,ie,.226,.032,.014,44),n.lathe(Q,-.794,2.279,-1.052,a,24,[[.545,.082],[.561,.082],[.569,.073],[.574,.054],[.592,.052]]),n.drum(j,-.794+o*.61,2.279,-1.052,.065,.056,ie,8),n.drum(et,-.794+o*.646,2.279,-1.052,.047,.026,ie,20),n.bevel(Y,l,2.279,-.81,.155,.287,.161,.024),n.band(Jn,l,2.279,-1.052,ie,.225,.101,.012,40),n.lathe(ae,l,2.279,-1.052,ie,40,[[-.041,.22],[-.041,.232],[-.035,.237],[.035,.237],[.041,.232],[.041,.22]]),n.band(j,l,2.279,-1.052,ie,.241,.036,.01,40);for(let c of Se)n.bevel(Q,l,2.279+c*.042,-1.052-.245,.108,.041,.087,.012),n.drum(c>0?j:Y,l,2.279+c*.077,-1.052-.26,.033,.032,G,6);n.drum(Ae,l,2.279+.006,-1.052-.26,.018,.204,G,14)}let s=new C(0,-.5,-Math.sqrt(.75));n.bevel(Y,-.794,2.279-.11,-1.052+.22*s.z,.785,.057,.013,.005,-ht/6,ie);for(let o of[-5,-3,-2,-1,0,1,2,3,5])n.drum(ae,-.794+o*.072,2.279+.228*s.y,-1.052+.228*s.z,.014,.015,s,10,.78);n.pipe(ae,[[-.794+.63,2.279,-1.052],[-.083,2.279,-1.052],[-.019,2.249,-1.052],[.006,2.177,-1.052],[.006,1.968,-1.052],[.006,1.877,-1.033],[.006,1.779,-.964]],.031),n.drum(Q,.006,1.779,-.964,.072,.138,ie,20),n.drum(j,.006,2.072,-1.052,.055,.066,G,8),n.drum(Q,.006,2.126,-1.052,.048,.048,G,18),n.pipe(et,[[-.794-.63,2.279,-1.052],[-1.477,2.279,-1.052],[-1.509,2.24,-1.052],[-1.514,2.141,-1.052],[-1.56,2.092,-1.052],[-1.615,2.092,-1.052]],.027),n.drum(Q,-1.569,2.092,-1.052,.052,.061,ie,14);let r=-1.052-.111;n.drum(Y,-.794,2.087,r,.065,.087,G,20),n.drum(j,-.794,2.036,r,.053,.05,G,8),n.lathe(j,-.794,0,r,G,20,[[1.928,.034],[1.955,.035],[1.975,.05],[1.997,.053],[2.026,.039]]),n.lathe(et,-.794,0,r,G,20,[[1.876,.02],[1.844,.02],[1.844,.036],[1.854,.037],[1.87,.029],[1.949,.029]]),n.drum(Jn,-.794,1.882,r,.025,.016,G,16),n.drum(ae,-.794,1.989,r-.055,.033,.089,W,14),n.bevel(Rt,-.794+.056,2.012,r-.103,.175,.037,.028,.011,.39),n.drum(j,-.794,1.989,r-.121,.027,.027,W,6)}function W_(n){let e=new Xt(Ge.PRESS);for(let a of Se){let l=a<0?new St().setFromAxisAngle(G,ht):null;e.put(xp,Y,.856,2.333,0,1,1,1,l),e.put(_p,j,.856,2.333,0,1,1,1,l),e.bevel(ft,.856,2.333,.849*a,.97,.262,.026,.01),e.put(gp,j,.856,2.333,.862*a,1,1,1,l);for(let c of Se){let h=.856+.439*c;e.drum(st,h,2.333,.865*a,.029,.018,W,20),e.drum(j,h,2.333,.878*a,.023,.019,W,18),e.bevel(Jn,h,2.333,.887*a,.033,.006,.004,.001,c*.76)}e.bevel(Qt,-.28,1.663,1.125*a,6.622,.044,.04,.011);for(let c of[-3.38,-1.566,-.31,.87,2.331,2.847])e.drum(ae,c,1.651,a*1.149,.024,.032,W,10)}let t=-.971,i=1.077;for(let a of[2.12,2.726]){e.bevel(st,t,a,.839,.381,.188,.256,.031);for(let l of[-.144,.144])e.drum(Ae,t+l,a,.956,.031,.036,W,8)}e.drum(Y,t,2.078,i,.161,.404,G,28);for(let a=0;a<6;a++)e.lathe(Q,t,1.941+a*.055,i,G,32,[[-.021,.159],[-.012,.19],[-.01,.201],[-.005,.205],[.006,.205],[.012,.199],[.02,.159]]);for(let a of[1.876,2.258,2.543,2.911]){e.band(ae,t,a,i,G,.211,.056,.067,28);for(let l of Se)e.drum(Ae,t+l*.143,a+.026,i+.122,.019,.071,G,6)}e.drum(st,t,2.725,i,.184,.381,G,32),e.drum(bi,t,2.726,i,.187,.264,G,32);for(let a of[2.606,2.844])e.band(j,t,a,i,G,.198,.034,.022,32);e.bevel(Y,t,2.726,i+.184,.233,.25,.095,.026),e.bevel(ft,t,2.726,i+.228,.204,.223,.034,.015),e.lathe(j,t,2.726,i+.245,W,28,[[-.012,.072],[.007,.072],[.018,.061],[.02,.045],[.013,.038]]),e.drum(st,t,2.726,i+.254,.04,.018,W,24),e.drum(Ae,t,2.726,i+.268,.025,.022,W,6);for(let a of Se)for(let l of Se)e.drum(ae,t+a*.076,2.726+l*.085,i+.247,.015,.023,W,6);e.pipe(et,[[t+.085,2.72,i+.19],[t+.224,2.72,i+.19],[t+.256,2.761,i+.18],[t+.256,2.937,i+.18]],.019),e.drum(ae,t+.256,2.85,i+.18,.029,.073,G,8),e.lathe(j,t+.256,2.928,i+.18,G,24,[[-.046,.024],[-.021,.029],[-.01,.051],[0,.061],[.084,.061],[.095,.051],[.096,0]]),e.band(et,t+.256,3.003,i+.18,G,.067,.023,.013,24),e.drum(Q,t+.256,3.035,i+.18,.033,.036,G,8);let s=2.401;for(let a of Se)e.drum(Y,t+a*.142,2.402,i,.033,.295,G,12),e.drum(j,t,s+a*.112,i,.087,.044,G,12),e.band(ae,t,s+a*.095,i,G,.064,.02,.032,24),e.bevel(Q,t+.084,s+a*.126,i+.107,.091,.046,.116,.013),e.drum(j,t+.09,s+a*.115,i+.113,.032,.047,G,16),e.drum(Q,t+a*.14,2.722,i+.134,.014,.401,G,8),e.drum(ae,t,2.726+a*.207,i,.156,.06,G,24);e.lathe(Q,t,2.937,i,G,24,[[0,.159],[.039,.146],[.064,.094],[.069,0]]),e.drum(j,t,3.031,i,.083,.063,G,8),e.pipe(et,[[t,3.06,i],[t,3.167,1.067],[t,3.242,.98],[t,3.331,.58],[t,3.353,.324]],.04),e.drum(j,t,3.352,.39,.064,.086,W,12),e.pipe(et,[[t-.12,2.845,i],[-1.28,2.844,1.07],[-1.34,2.759,1.067],[-1.341,2.231,1.064],[-1.403,2.14,1.05],[-1.602,2.14,.987]],.032),e.pipe(ae,[[t+.1,2.085,i],[-.71,2.087,i],[-.642,2.15,1.056],[-.589,2.395,.923],[-.518,2.464,.895],[-.218,2.463,.862],[-.179,2.346,.735]],.032),e.drum(Q,-.179,2.392,.789,.09,.079,W,18),e.drum(j,-.179,2.397,.839,.056,.042,W,8),e.drum(et,-.179,2.401,.872,.034,.053,W,12),e.pipe(Q,[[t,1.896,i],[t,1.813,i],[-.86,1.771,i],[.992,1.771,i],[1.061,1.777,.948]],.034);for(let[a,l,c]of[[-1.34,2.426,1.067],[-.618,2.277,.983],[t,1.839,i]])e.drum(j,a,l,c,.054,.072,G,8);G_(e);let r=e.mesh(n),o=new Xt(Ge.PUMP_ROD);return o.drum(oi,0,0,0,.034,.403,G,24),o.lathe(j,0,0,0,G,24,[[-.025,.033],[-.024,.054],[-.017,.065],[.017,.065],[.024,.054],[.025,.033]]),o.rod(ae,0,0,.034,.09,0,.113,.021,16),o.drum(oi,.09,0,.113,.014,.421,G,16),o.band(j,.09,0,.113,G,.036,.051,.024,20),o.drum(Ae,.09,0,.148,.015,.02,W,6),r.pump=fp(o.mesh(r,t,s,i)),r}function X_(n){n.area=Ge.FITTING;for(let[e,t]of[[-1,.36],[-.04,.312]]){n.lathe(bi,e,0,0,G,40,[[2.975,t*1.34],[3.065,t*1.309],[3.12,t*1.235],[3.161,t*1.111],[3.208,t*1.028],[3.261,t],[3.543,t]]),n.lathe(bi,e,0,0,G,40,[[3.546,t],[3.602,t*.996],[3.64,t*.963],[3.689,t*.857],[3.723,t*.712],[3.746,t*.532],[3.761,t*.237],[3.763,0]]),n.band(st,e,3.56,0,G,t+.019,.089,.032,36);for(let i of[3.264,3.582])n.band(j,e,i,0,G,t+.027,.041,.032,40);n.band(Q,e,3.225,0,G,t+.021,.042,.042,36);for(let i=0;i<12;i++){let s=ht*(i+.5)/6,r=Math.cos(s),o=Math.sin(s);n.drum(ae,e+(t+.019)*r,3.549,(t+.019)*o,.017,.027,new C(r,0,o),9,.79)}}n.drum(Q,-.04,3.756,0,.118,.057,G,24),n.band(j,-.04,3.788,0,G,.124,.028,.038,24),n.drum(Y,-.04,3.804,0,.085,.048,G,20),n.pipe(ae,[[-.116,3.812,0],[-.094,3.863,0],[.013,3.863,0],[.036,3.812,0]],.016),n.drum(Q,-1,3.765,0,.154,.078,G,24),n.band(j,-1,3.815,0,G,.132,.043,.038,24),n.drum(et,-1,3.902,0,.067,.182,G,18),n.drum(ae,-1.081,3.883,0,.059,.174,ie,14),n.drum(Ae,-1.157,3.883,0,.033,.15,W,12),n.lathe(j,-1,0,0,G,30,[[3.93,.068],[3.953,.101],[3.991,.117],[4.008,.117],[4.008,.05]]),n.drum(Jn,-1,4.022,0,.072,.074,G,20),n.lathe(j,-1,0,0,G,32,[[4.049,.09],[4.057,.114],[4.244,.114],[4.267,.106],[4.284,.078],[4.29,0]]),n.band(Qt,-1,4.235,0,G,.124,.029,.026,32),n.drum(ae,-1,4.3,0,.038,.05,G,8);for(let e of Se){let t=.287*e;n.bevel(Q,.879,3.127,t,.416,.104,.149,.024);for(let i of Se)n.rod(Y,.879+.159*i,3.167,t,.879+.022*i,3.669,t,.037,12),n.drum(Ae,.879+.159*i,3.178,t,.042,.048,G,8);n.drum(Y,.879,3.695,t,.083,.106,W,18),n.drum(j,.879,3.695,.347*e,.056,.057,W,16),n.drum(ae,.879,3.695,.379*e,.032,.03,W,8)}}function q_(n){let e=new Xt(Ge.BELL),t=new Xt(Ge.BELL),i=new Xt(Ge.BELL);e.drum(ae,0,0,0,.038,.59,W,16),e.lathe(j,0,0,0,G,36,[[-.391,.193],[-.397,.212],[-.391,.228],[-.371,.228],[-.349,.203],[-.321,.184],[-.267,.16],[-.169,.132],[-.131,.117],[-.101,.087],[-.096,0]]),e.lathe(et,0,0,0,G,28,[[-.136,0],[-.148,.081],[-.18,.11],[-.274,.14],[-.33,.162],[-.391,.193]]),e.band(Qt,0,-.311,0,G,.188,.021,.023,32),e.drum(Y,0,-.068,0,.055,.105,G,18),e.drum(j,0,-.073,0,.074,.035,G,18),t.rod(Q,0,0,0,0,-.254,0,.019),t.put(new Rs(.052,14,9),ae,0,-.25,0);let s=e.mesh(n,.879,3.695),r=t.mesh(s,0,-.138);i.bevel(Y,-.213,.028,0,.456,.038,.052,.013,-.13),i.drum(Qt,0,0,0,.046,.086,W,12),i.drum(et,-.402,.052,0,.035,.083,W,12);let o=i.mesh(n,-1.157,3.883);o.castShadow=r.castShadow=!1;let a=3,l=!1,c=3,h=u=>u<0||u>2.23?0:Math.sin(u*11.28)*Math.exp(-u*2.21)*.613;return{bell:s,clapper:r,lever:o,ring(u=!1){l=u,a=u?-.24:0},blow(){c=0},step(u){if(!(u<=0)){if(a<2.9){a+=u;let f=l?a-.59:-1;s.rotation.z=h(a)+h(f),r.rotation.z=-.82*(h(a-.073)+h(f-.073))}c<1.21&&(c+=u,o.rotation.z=.274*Be.smoothstep(c,0,.094)*(1-Be.smoothstep(c,.93,1.17)))}}}}function Y_(n,e){n.area=Ge.CYLINDER;let t=.965,i=.975*e;n.drum(bi,2.18,t,i,.293,.852,ie,52);for(let r of[-1,1]){let o=2.18+r*.388;n.band(Q,o,t,i,ie,.316,.104,.031,36),n.band(j,o-.013*r,t,i,ie,.32,.046,.02,36),n.band(Ae,o+.046*r,t,i,ie,.309,.023,.027,36),n.drum(st,o+.054*r,t,i,.289,.042,ie,36);for(let a=0;a<10;a++){let l=(a+.5)*ht/5;n.drum(ae,o+.083*r,t+.231*Math.cos(l),i+.231*Math.sin(l),.026,.046,ie,6)}}n.lathe(Q,0,t,i,ie,32,[[2.623,.194],[2.658,.17],[2.669,.117],[2.699,.096],[2.704,0]]),n.band(Ae,2.659,t,i,ie,.156,.027,.032,28),n.drum(Y,2.706,t,i,.064,.044,ie,8),n.lathe(ae,0,t,i,ie,28,[[1.653,.067],[1.653,.103],[1.681,.123],[1.725,.138],[1.752,.203]]),n.band(j,1.674,t,i,ie,.12,.032,.031,28),n.bevel(Y,2.181,1.295,i,.696,.253,.427,.05),n.bevel(ae,2.181,1.415,i,.755,.06,.459,.021),n.bevel(st,2.18,1.453,i,.722,.038,.441,.016),n.bevel(Q,2.176,1.312,1.187*e,.572,.097,.042,.016);for(let r of[1.932,2.177,2.421])n.drum(Ae,r,1.314,e*1.213,.023,.03,W,6),n.drum(Ae,r,1.458,e*1.154,.026,.048,G,6);let s=new C(0,.37,e*Math.sqrt(1-.37**2));n.lathe(Y,2.11,t,i,s,24,[[.277,.068],[.297,.074],[.307,.07],[.316,.052],[.329,.046]]),n.lathe(j,2.11,t,i,s,24,[[.309,.053],[.316,.059],[.328,.059],[.332,.048],[.357,.046],[.366,.038],[.368,0]]),n.drum(Q,2.11,t+.369*s.y,i+.369*s.z,.034,.027,s,6),n.drum(Ae,2.11,t+.385*s.y,i+.385*s.z,.017,.009,s,12),n.pipe(et,[[1.916,1.631,e*1.054],[1.885,1.534,1.141*e],[1.872,1.459,1.227*e],[1.89,1.314,1.251*e],[1.974,1.231,1.275*e],[2.067,1.209,1.292*e],[2.104,1.18,1.298*e],[2.11,1.104,1.3*e]],.021),n.drum(j,1.877,1.405,e*1.241,.034,.067,G,8),n.drum(j,2.11,1.152,1.298*e,.034,.046,G,8),n.bevel(Q,2.18,.916,1.264*e,.672,.052,.016,.006,.168*e,ie);for(let r of[1.935,2.098,2.262,2.425])n.drum(ae,r,.916,e*1.278,.019,.018,W,14,.81),n.bevel(Y,r,.916,e*1.287,.025,.005,.004,.001,.58*e);n.drum(ae,2.18,.731,1.247*e,.014,.664,ie,14);for(let r of[1.927,2.431])n.drum(j,r,.785,e*1.194,.049,.106,W,14),n.bevel(j,r+.02,.758,1.251*e,.096,.034,.021,.008,-.933),n.drum(ae,r,.785,e*1.255,.031,.045,W,6),n.drum(Ae,r+.04,.731,e*1.262,.018,.021,W,12),n.drum(et,r,.715,e*1.206,.026,.094,G,12),n.band(j,r,.689,e*1.206,G,.033,.025,.013,16);for(let r of[-.147,.147])n.bevel(Q,1.184,t+r,.946*e,1.148,.067,.113,.012),n.bevel(Ae,1.184,t+.84*r,1.001*e,1.119,.02,.022,.007);n.bevel(Y,.665,1.313,.953*e,.129,.437,.15,.017),n.drum(ae,.669,1.118,1.033*e,.046,.048,W,8),n.bevel(Y,ri,1.466,1.026*e,.545,.063,.148,.015);for(let r of Se)n.bevel(Q,ri+.104*r,1.368,1.04*e,.267,.064,.088,.014,.687*r),n.drum(Ae,ri+.213*r,1.462,e*1.104,.023,.025,W,6);n.drum(Y,ri,fs,1.043*e,.102,.127,W,24),n.band(j,ri,fs,1.097*e,W,.099,.031,.025,22),n.pipe(et,[[-.042,1.503,1.127*e],[-.031,1.398,1.134*e],[.137,1.365,e*1.12],[.199,1.332,e*1.095]],.014),n.lathe(Q,0,vi,1.105*e,ie,24,[[1.591,.041],[1.591,.059],[1.61,.069],[1.693,.069],[1.726,.094],[1.85,.094]]),n.band(j,1.618,vi,1.105*e,ie,.076,.036,.022,24),n.band(Ae,1.751,vi,1.105*e,ie,.101,.027,.021,24)}function Z_(n,e){let t=new Xt(Ge.VALVE),i=[],s=0;function r(o){i.push({start:s,end:t.p.length,len:o}),s=t.p.length}for(let o of Se){let a=(c,h,u,f=.052)=>{t.drum(Q,c,0,(h-f/2)*o,u,f,W,20),t.band(Ae,c,0,h*o,W,u*1.035,.018,.021,20),t.drum(j,c,0,(h+.007)*o,.72*u,.023,W,18),t.drum(Y,c,0,(h+.024)*o,.488*u,.023,W,6),t.drum(oi,c,0,(h+.037)*o,.275*u,.012,W,12)},l=(c,h,u,f=!0)=>{t.bevel(Ae,c/2,0,o*h,c,u,.046,.011),f&&t.bevel(Q,c/2,0,o*(h+.023),c-.168,u*.39,.009,.004)};t.bevel(ae,ps/2,0,o*1.143,ps,.109,.056,.018),t.bevel(Ae,ps/2,0,o*1.172,.245,.06,.014,.006),a(0,1.177,.088,.074),t.drum(ae,ps,0,o*1.162,.063,.094,W,20),r(ps),l(ds,1.258,.072),a(0,1.29,.077,.104),a(ds,1.29,.066,.155),r(ds);for(let c of[-1,1]){let h=.058*c;t.pipe(Q,[[0,h*.63,1.134*o],[.097,h+.013,1.134*o],[.246,h+.026,1.134*o],[.397,h+.014,1.134*o],[Vi,h*.63,1.134*o]],.024),t.pipe(Ae,[[.043,h*.56,1.149*o],[.208,h*.65+.022,1.149*o],[.432,h*.56,1.149*o]],.009)}a(0,1.167,.085,.076),t.bevel(j,bc,.014,1.137*o,.082,.11,.065,.012),t.drum(Q,Vi,0,1.145*o,.061,.069,W,20),r(Vi),l(Gs,1.198,.065),a(0,1.227,.058,.068),t.drum(ae,Gs,0,1.215*o,.048,.065,W,20),r(Gs),l(yi,1.268,.081),a(0,1.298,.059,.123),a(us,1.298,.049,.059),a(yi,1.298,.062,.106),r(yi),l(Ws,1.196,.062,!1),a(0,1.229,.055,.101),t.drum(ae,Ws,0,1.196*o,.054,.058,W,18),r(Ws),t.drum(oi,.383,0,o*1.105,.035,.766,ie,24),t.bevel(Y,.032,0,1.113*o,.161,.113,.118,.023),t.drum(ae,0,0,1.16*o,.057,.197,W,20),t.band(j,.126,0,1.105*o,ie,.057,.041,.024,18),r(.766)}return Tp(n,t,i,e)}function J_(n){n.area=Ge.STACK;let e=1.88,t=.813,i=[[0,.267],[-.01,.489],[.007,.511],[.041,.511],[.056,.49],[.059,.437],[.051,.351],[.008,.265]],s=new Ni(i.map(([a,l])=>new me(l,a)),48),{position:r,normal:o}=s.attributes;for(let a=0;a<r.count;a++){let l=r.getZ(a),c=Math.sqrt(t*t-l*l);r.setY(a,r.getY(a)+c),Jt.fromBufferAttribute(o,a),Jt.z+=Jt.y*l/c,Jt.normalize().toArray(o.array,a*3)}n.put(s,Q,e,2.37,0,.762,1,1);for(let a=0;a<14;a++){let l=(a+.5)*ht/7,c=.459*Math.cos(l),h=Math.sqrt(t*t-c*c),u=e+.349*Math.sin(l),f=new C(0,h,c).normalize();n.drum(Y,u,2.432+h,c,.039,.024,f,12),n.drum(ae,u,2.451+h,c,.027,.034,f,6,.906)}n.lathe(st,e,0,0,G,48,[[3.021,.42],[3.096,.41],[3.173,.358],[3.232,.311],[3.295,.272],[3.36,.252],[3.55,.262],[3.877,.305],[3.96,.329],[4.06,.394],[4.134,.421],[4.186,.427],[4.21,.406],[4.222,.356],[4.202,.332],[4.101,.321],[3.948,.243],[3.722,.225]]),n.band(Y,e,3.352,0,G,.285,.079,.044,40),n.band(ae,e,3.363,0,G,.289,.032,.021,40),n.band(Qt,e,3.904,0,G,.34,.052,.043,40),n.band(Q,e,4.148,0,G,.442,.068,.036,48),n.band(ae,e,4.184,0,G,.436,.023,.025,48),n.drum(Jn,e,3.755,0,.23,.029,G,32)}function K_(n,e){n.area=Ge.FEED;let t=new C(0,.28,.91*e).normalize();n.drum(j,.429,2.65,.91*e,.034,4.012,ie,16),n.pipe(j,[[2.421,2.65,.91*e],[2.552,2.65,.91*e],[2.628,2.648,.891*e],[2.676,2.639,.842*e],[2.694,2.608,.743*e]],.034),n.drum(Y,2.693,2.615,.781*e,.064,.047,t,16),n.drum(ae,-1.53,2.65,.91*e,.065,.073,ie,16);for(let o of[-1.32,-.06,1.26,2.386]){let a=o>2?.813:.792;n.lathe(Q,o,2.37,0,t,16,[[a-.026,.087],[a+.016,.089],[a+.029,.079],[a+.042,.046],[.938,.029]]),n.drum(j,o,2.37+t.y*(a+.039),t.z*(a+.039),.059,.029,t,8),n.lathe(Y,o,2.65,.91*e,ie,16,[[-.068,.032],[-.061,.054],[-.034,.057],[-.02,.068],[.02,.068],[.034,.057],[.061,.054],[.068,.032]]);for(let l of Se)n.drum(Ae,o+.057*l,2.65,.91*e,.057,.018,ie,14);n.drum(j,o,2.653,.98*e,.023,.031,W,8)}let i=1.585,s=2.259,r=.922*e;n.pipe(et,[[-1.598,1.937,.911*e],[1.208,1.937,.911*e],[1.387,1.937,.911*e],[1.505,1.953,.918*e],[1.57,2.012,r],[i,2.116,r]],.043),n.drum(Q,i,s,.819*e,.148,.084,W,24),n.band(ae,i,s,.856*e,W,.152,.028,.024,24),n.drum(et,i,s,.899*e,.087,.166,W,20),n.lathe(j,i,0,r,G,22,[[2.059,.041],[2.078,.068],[2.132,.071],[2.15,.054],[2.173,.068],[2.202,.093],[2.243,.114],[2.292,.106],[2.333,.071],[2.362,.061],[2.378,.078],[2.41,.076],[2.422,.064],[2.43,0]]),n.drum(ae,i,2.104,r,.087,.058,G,8),n.drum(j,i,2.432,r,.069,.046,G,8),n.drum(Y,i,s,1.029*e,.071,.089,W,18),n.drum(j,i,s,1.059*e,.063,.063,W,8),n.drum(Ae,i,s,1.102*e,.027,.084,W,12),n.put(new _n(.133,.021,8,32),Mi,i,s,1.14*e);for(let o of[-1.045,0,1.045])n.bevel(Rt,i,s,1.139*e,.246,.021,.028,.007,o);n.drum(Qt,i,s,1.155*e,.044,.064,W,8),n.drum(Ae,i,s,1.192*e,.021,.017,W,10),n.rod(et,1.666,2.23,r,1.735,2.159,r,.027),n.drum(j,1.737,2.128,r,.044,.076,G,8),n.drum(Y,1.737,2.072,r,.025,.06,G,12);for(let o of[-1.275,-.327,.592,1.327]){n.drum(Q,o,1.779,.964*e,.073,.093,ie,12),n.drum(j,o,1.937,.911*e,.066,.094,ie,8);for(let a of Se)n.drum(et,o+.052*a,1.937,.911*e,.057,.021,ie,14);n.bevel(Y,o,1.841,.917*e,.046,.149,.059,.008)}n.area=Ge.BODY}function $_(n){n.area=Ge.PLATE;let e=2.106,t=2.326,i=(c,h=44)=>new Ni(c.map(([u,f])=>new me(f,u)),h).rotateX(ht/2),s=i([[0,1],[.022,1],[.024,.954],[.024,.832]]),r=i([[.015,.96],[.02,1],[.031,1],[.041,.977],[.044,.943],[.042,.878],[.034,.848],[.026,.84]]),o=i([[.021,.856],[.031,.856],[.032,.809],[.032,0]]),a=new _n(1,.235,8,22),l=s.attributes.position;for(let c=0;c<l.count;c++)if(l.getZ(c)<.001){let h=t+.198*l.getY(c)-2.37;l.setZ(c,Math.sqrt(.813**2-h*h)-.817)}for(let c of Se){let h=c<0?new St().setFromAxisAngle(G,ht):null;for(let[g,x]of[[s,Q],[r,j],[o,Jn]])n.put(g,x,e,t,.813*c,.334,.198,1,h);for(let g of Se)n.drum(Y,e+.244*g,t,.847*c,.023,.012,W,16),n.drum(Qt,e+.244*g,t,.855*c,.017,.012,W,10,.88);let u=e-.15*c,f=e-.052*c,d=.849*c;n.bevel(j,u,t,d,.021,.139,.018,.004),n.bevel(j,u-.014*c,t+.051,d,.041,.016,.018,.004,.53*c),n.bevel(j,u,t-.063,d,.064,.014,.018,.004),n.put(a,j,f,t+.024,d,.034,.038,.037),n.pipe(j,[[f+.034*c,t+.027,d],[f+.032*c,t-.01,d],[f+.018*c,t-.047,d],[f-.011*c,t-.063,d],[f-.03*c,t-.062,d]],.01);for(let g of[.046,.145])n.put(a,j,e+c*g,t,d,.034,.059,.037)}}function j_(n){n.area=Ge.JACKET,n.drum(bi,-.349,2.37,0,.792,3.732,ie,72),n.drum(st,2.11,2.37,0,.813,1.26,ie,72);for(let e of[-1.4,-.57,.34,1.42,2.63]){let t=e>1.4?.833:.815;n.band(Jn,e,2.37,0,ie,t-.01,.097,.028,60),n.lathe(j,e,2.37,0,ie,60,[[-.036,t-.018],[-.036,t],[-.032,t+.005],[-.025,t+.005],[-.021,t],[.021,t],[.025,t+.005],[.032,t+.005],[.036,t],[.036,t-.018]])}n.band(Q,1.529,2.37,0,ie,.824,.096,.028,56),n.band(Y,2.545,2.37,0,ie,.825,.082,.027,56);for(let e=0;e<24;e++){let t=(e+.5)*ht/12,i=Math.cos(t),s=Math.sin(t);n.drum(Ae,1.531,2.37+i*.829,s*.829,.031,.028,new C(0,i,s),12,.81),i<.88&&n.drum(ae,2.546,2.37+i*.829,s*.829,.027,.029,new C(0,i,s),12,.72)}for(let e of Se){let t=new C(0,Math.sin(.63),e*Math.cos(.63));n.bevel(Y,2.038,2.37+.817*t.y,.817*t.z,.932,.085,.022,.006,-e*.63,ie);for(let i=0;i<8;i++)n.lathe(ae,1.64+i*.114,2.37,0,t,12,[[.822,.024],[.829,.026],[.839,.022],[.846,.013],[.848,.001]])}$_(n)}function Q_(n,e){n.box(st,-.12,1.13,0,6.84,.49,1.08),n.bevel(Y,-3.453,.823,0,.329,.26,.461,.028),n.box(st,-3.441,1.023,0,.309,.592,1.16),n.box(ft,-.28,1.565,0,6.64,.145,2.21),n.bevel(Y,-.28,1.65,0,6.66,.085,2.24,.014),j_(n),z_(n),J_(n),X_(n),V_(n),n.area=Ge.SERVICE,F_(n,e),B_(n),n.area=Ge.CAB,n.bevel(Rt,-2.594,3.677,0,2.09,.224,2.24,.02);for(let t of Se){O_(n,e,t),K_(n,t);for(let i=0;i<16;i++)n.drum(ae,i*.403-3.3,1.648,t*1.122,.021,.026,W,8);n.rod(ae,-1.54,1.779,.964*t,2.522,1.779,.964*t,.053),n.pipe(ae,[[.073,3.384,.262*t],[.072,3.359,.352*t],[.093,3.264,.448*t],[.11,3.072,.593*t],[.159,2.812,.759*t],[.209,2.595,.841*t],[.321,2.104,.836*t],[.405,1.696,.844*t]],.025),n.box(wc,-.271,1.559,1.111*t,6.637,.043,.022),Y_(n,t),k_(n,t),n.area=Ge.BODY,n.rod(j,2.408,1.72,t*1.054,2.692,2.414,t*.822,.029),n.drum(Q,2.692,2.414,t*.812,.069,.082,W,14),n.drum(Ae,2.692,2.414,t*.858,.039,.025,W,10)}H_(n)}function bu(n,e){n.box(st,0,.817,0,e-.31,.325,1.361),n.bevel(Y,0,1.019,0,e,.171,2.234,.021);for(let t of Se){n.area=Ge.JOINT;let i=t*(e/2-.108);n.bevel(st,i,.805,0,.234,.269,.433,.032),n.drum(ae,i,.663,0,.082,.045,G,16),n.drum(Q,i,.79,-.369*t,.076,.18,ie,12),n.drum(et,i+.052*t,.787,-.369*t,.085,.044,ie,12),n.area=Ge.FRAME,n.box(Q,0,.967,1.122*t,e-.016,.037,.021),n.drum(Y,t*(e/2-.971),.905,0,.353,.181,G,20)}}function ev(n){let e=At(951),t=new on(2.973,1.86,24,13).rotateX(-ht/2),i=(l,c)=>2.835+.299*(1-(l/1.5)**4)*(1-(c/.966)**2)+.039*Math.sin(l*8+c*4),s=t.attributes.position;for(let l=0;l<s.count;l++)s.setY(l,i(s.getX(l),s.getZ(l))+.065*(e()-.5));t.computeVertexNormals(),n.put(t,1645348,-.34,0,0);let r=Fp(),o=new C,a=new St;for(let l=0;l<18;l++)for(let c=0;c<10;c++){let h=(l-8.5)*.157+.099*(e()-.5),u=(c-4.5)*.17+.106*(e()-.5),f=.064+e()*.095;a.setFromAxisAngle(o.set(e(),e(),e()).normalize(),e()*ht*2),n.put(r,l%3===c%3?3158330:e()>.5?1514017:2435123,h-.34,i(h,u)+.027*e(),u,f*1.19,f*.86,f,a)}}function Fp(){let n=new Cn(1,0),{position:e,normal:t}=n.attributes,i=new C;for(let s=0;s<t.count;s++)i.fromBufferAttribute(t,s).lerp(Zt.fromBufferAttribute(e,s),.52).normalize(),t.setXYZ(s,i.x,i.y,i.z);return n}function tv(n){bu(n,4.19),n.bevel(bi,0,1.853,0,4.03,1.502,2.156,.063);for(let e of Se)for(let t=-7;t<=7;t++)for(let i of[1.15,2.54])n.drum(ae,t*.254,i,1.082*e,.032,.035,W,10,.84);n.bevel(st,-.289,2.64,0,3.317,.158,2.191,.037),n.area=Ge.BUNKER;for(let e of Se){for(let t of[1.233,2.473])n.box(Qt,0,t,1.086*e,3.782,.037,.023);for(let t of[-1.871,1.871])n.box(Qt,t,1.851,1.086*e,.038,1.249,.023);n.bevel(bi,-.341,2.808,1.005*e,3.142,.383,.091,.016,.31*e,ie),n.bevel(ft,-.341,2.989,1.068*e,3.227,.089,.144,.026),n.bevel(Q,-.336,2.681,1.065*e,3.202,.077,.079,.011);for(let t=0;t<6;t++){let i=t*.594-1.825;n.bevel(Y,i,2.814,1.066*e,.081,.316,.044,.009,.31*e,ie);for(let s of Se)n.drum(ae,i,2.817+.101*s,(1.092+.033*s)*e,.023,.025,W,8)}for(let t of[-1.953,1.953]){n.bevel(Y,t,1.858,1.067*e,.076,1.433,.081,.014);for(let i=0;i<6;i++)n.drum(ae,t,1.228+.242*i,1.116*e,.022,.027,W,8)}n.pipe(ae,[[-2.008,1.27,e*.741],[-2.122,1.325,e*.741],[-2.133,1.612,e*.741],[-2.133,2.398,e*.741],[-2.083,2.657,e*.741],[-1.903,2.712,e*.741]],.033);for(let t=0;t<3;t++)n.rod(Q,-2.1,1.304+.393*t,.414*e,-2.1,1.304+.393*t,.758*e,.027,8)}for(let e of[-1.888,1.211])n.bevel(Y,e,2.813,0,.077,.386,2.111,.016);n.drum(Q,1.626,2.673,0,.303,.15,G,28),n.band(ae,1.626,2.752,0,G,.319,.068,.032,32),n.drum(Y,1.626,2.777,0,.282,.073,G,28),n.pipe(j,[[1.626,2.793,-.13],[1.626,2.89,-.121],[1.626,2.911,0],[1.626,2.89,.121],[1.626,2.793,.13]],.021),n.area=Ge.SERVICE;for(let e of Se){n.bevel(3290945,1.629,2.609,.695*e,.741,.049,.691,.013);for(let i=-3;i<=3;i++)n.box(4343377,1.631+.097*i,2.637,.695*e,.034,.018,.62);let t=1.126*e;n.pipe(et,[[.446,.924,e*.915],[.528,.952,t],[.64,1.026,t],[1.764,1.026,t],[1.924,1.055,t],[1.977,1.139,e*1.023],[1.982,1.143,e*.893]],.044);for(let i of[.701,1.237,1.719])n.band(Q,i,1.026,t,ie,.066,.072,.029,14);n.drum(j,2.013,1.143,e*.894,.093,.164,ie,14),n.rod(j,1.802,1.026,t,1.802,1.254,t,.034),n.drum(Q,1.802,1.251,t,.06,.13,W,12),n.put(new _n(.113,.019,7,24),Mi,1.802,1.252,e*1.211);for(let i of[-.86,.86])n.box(Rt,1.802,1.252,e*1.211,.223,.027,.021,i);n.drum(j,1.802,1.252,1.222*e,.036,.042,W,8),n.pipe(ae,[[1.973,1.459,t],[2.082,1.611,t],[2.084,2.591,t],[2.064,2.71,t],[1.94,2.76,t],[1.755,2.729,e*.966],[1.737,2.598,e*.925]],.029);for(let i of[1.469,2.526])n.rod(Y,1.961,i,e*1.045,2.076,i,t,.027)}n.area=Ge.BUNKER,ev(n)}function nv(n,e,t=!1){bu(n,5.81),n.area=Ge.GONDOLA,n.box(8996896,0,1.155,0,5.761,.135,2.204);let i=t?[1661777,2650972,3769194]:e?[10240292,12145966,12935734]:[11952940,13531961,14651465];for(let s of Se){for(let r=0;r<4;r++)n.bevel(i[(r+1)%3],0,1.323+r*.253,1.047*s,5.734,.242,.122,.014),n.box(i[r%3],2.809*s,1.323+r*.253,0,.121,.242,1.987);for(let r=-3;r<=3;r++){let o=r*.922;n.bevel(Y,o,1.64,1.129*s,.158,1.168,.068,.011);for(let a of Se)n.box(t?Qt:Q,o+.067*a,1.673,1.17*s,.023,1.107,.04);n.bevel(Q,o,1.141,1.151*s,.227,.221,.081,.016);for(let a of[1.133,1.322,1.573,1.829,2.079])n.drum(a<1.2?ae:Ae,o,a,(a<1.2?1.203:1.177)*s,.035,.034,W,8,.85)}n.bevel(st,0,2.226,1.064*s,5.811,.102,.206,.018),n.box(Y,2.808*s,2.226,0,.167,.102,2.064);for(let r of Se)n.box(Y,2.876*s,1.676,r*.73,.077,1.15,.095),n.bevel(Q,.644*r,.732,s*.869,.077,.42,.096,.012),n.rod(Y,.644*r,.534,s*.869,1.306*r,.954,s*.869,.035),n.bevel(Y,r*2.795,2.184,s*1.113,.208,.173,.137,.016),n.drum(ae,r*2.795,2.169,1.193*s,.04,.039,W,8);n.rod(Y,-.678,.545,s*.869,.678,.545,s*.869,.031),n.drum(ae,0,.545,s*.869,.059,.277,ie,8);for(let r of[.753,1.273,1.692]){let o=-2.475*s;n.rod(Q,o-.201,r,1.248*s,o+.201,r,1.248*s,.026);for(let a of Se)n.rod(Q,o+.191*a,r,1.247*s,o+.191*a,Math.max(r,1.013),1.095*s,.023)}}n.drum(Q,-2.933,1.736,.733,.033,1.723,G,12);for(let s of[1.18,2.162])n.bevel(Q,-2.908,s,.733,.188,.072,.186,.016);n.drum(ae,-2.933,2.605,.733,.05,.093,G,10),n.drum(j,-2.933,2.66,.733,.036,.033,G,6),n.put(new _n(.178,.023,7,26),ft,-2.933,2.61,.733,1,1,1,Jo(W));for(let s of[-.73,.73])n.box(Y,-2.933,2.61,.733,.341,.027,.026,s,G)}function yu(n,e,t,i,s,r,o,a,l,c=!1){let h=(s*s+r*r)/(2*r),u=Math.asin(s/h),f=new Bn(a,1,l*2,1,1,22),d=f.attributes.position;for(let x=0;x<d.count;x++)d.setY(x,d.getY(x)>0?Math.sqrt((h-.096)**2-d.getZ(x)**2)-h:-.31);f.computeVertexNormals(),n.area=c?Ge.CAB:Ge.CABIN,n.put(f,ft,e,t,0),n.area=c?Ge.CANOPY:Ge.ROOF;function g(x,m,p,v,y,_){let T=Math.min(.014,p*.24,v*.33),w=h+y,A=p/2,R=[[-A,w-v],[-A,w-T],[T-A,w],[A-T,w],[A,w-T],[A,w-v],[-A,w-v]],M=new Ni(R.map(([b,P])=>new me(P,b)),_,-ht/2-u,2*u);n.put(M,x,e+m,t-h,0,1,1,1,Jo(ie))}g(Y,0,i,.135,0,32);for(let x of Se)n.rod(st,e-i/2,t-r-.021,x*s,e+i/2,t-r-.021,x*s,.041,12),g(st,x*(i/2-.021),.055,.157,.012,32);for(let x of o)g(Q,x,.044,.032,.026,24)}function iv(n){yu(n,0,3.621,5.08,1.324,.169,[-2.052,-1.55,.58,1.311,2.043],4.229,1.096),yu(n,-.51,4.613,2.086,1.168,.13,[-.536,.52],1.769,.971);for(let[i,s]of[[-2.038,.998],[1.469,2.041]])for(let r of Se){n.box(Y,i+r*s*.31,3.656,0,.074,.073,.566),n.bevel(7358006,i,3.711,r*.123,s,.061,.228,.008);for(let o of Se)n.drum(Q,i+o*s*.31,3.744,r*.128,.026,.012,G,8)}let e=1.584,t=.541;n.lathe(st,e,0,t,G,28,[[3.456,.276],[3.593,.285],[3.637,.248],[3.692,.162],[3.738,.145],[3.771,.133]]),n.drum(Q,e,4.035,t,.117,.691,G,26);for(let i of[3.751,4.269])n.band(Y,e,i,t,G,.149,.065,.045,24);n.drum(Jn,e,4.388,t,.151,.153,G,24),n.lathe(ae,e,0,t,G,28,[[4.45,.117],[4.456,.212],[4.481,.214],[4.557,.068],[4.566,0]]);for(let i of Se)n.rod(Y,e,4.266,t,e+.436*i,3.585,t+.192,.016,8),n.drum(et,e+i*.18,3.627,t,.024,.041,G,8)}function sv(n,e){let s=1.059*e;n.bevel(Y,-2.198,2.605,s,.166,.417,.132,.019),n.bevel(Q,-2.323,2.482,s,.363,.086,.29,.014),n.drum(st,-2.323,2.744,s,.153,.423,G,22);for(let r of[2.551,2.924])n.band(ae,-2.323,r,s,G,.184,.066,.048,20);n.lathe(Y,-2.323,0,s,G,24,[[2.94,.187],[2.967,.199],[3.036,.109],[3.116,.1],[3.119,0]]),n.drum(j,-2.323,3.109,s,.111,.049,G,16,.89),n.put(new _n(.064,.013,6,16),Q,-2.323,3.177,s);for(let r of[new C(-1,0,0),new C(0,0,e)])n.drum(Y,-2.323+r.x*.115,2.744,s+r.z*.115,.142,.117,r,20),n.band(j,-2.323+r.x*.179,2.744,s+r.z*.179,r,.139,.042,.036,24),n.lathe(Lp,-2.323,2.744,s,r,24,[[.159,.113],[.195,.115],[.214,.098],[.224,.066],[.229,0]])}function rv(n,e){n.area=Ge.PORCH;let t=e*2.823;for(let r=0;r<5;r++)n.box(r%2?8540726:7619630,(2.223+.145*r)*e,1.235,0,.135,.066,2.248);n.bevel(Y,2.854*e,1.166,0,.113,.163,2.373,.015),n.bevel(ae,2.89*e,1.244,0,.054,.029,2.329,.009);for(let r of Se){n.bevel(Y,e*2.269,.82,r*1.146,.088,.802,.11,.013);for(let o of[0,1]){let a=r*(1.243-.137*o),l=.581+.327*o;n.bevel(Q,e*2.57,l,a,.749,.074,.306,.019),n.rod(ae,e*2.214,l+.021,a+r*.142,e*2.935,l+.021,a+r*.142,.021,8);for(let c of Se)n.beam(Y,e*2.595+c*.293,l-.014,a,e*2.584+c*.293,1.169,r*.999,.05,.061)}n.pipe(j,[[e*2.19,1.299,r*1.128],[e*2.244,1.414,r*1.181],[e*2.251,2.23,r*1.184],[e*2.229,2.328,r*1.168],[e*2.159,2.349,r*1.141]],.026),n.drum(Y,t,1.348,1.025*r,.069,.264,G,12);for(let o of[.243,.746,1.079])n.drum(ae,2.923*e,1.166,o*r,.031,.038,ie,8)}n.pipe(Q,[[t,1.281,-1.025],[t,2.009,-1.025],[t,2.143,-1.011],[t,2.163,-.866],[t,2.163,.866],[t,2.143,1.011],[t,2.009,1.025],[t,1.281,1.025]],.033),n.rod(Y,t,1.664,-1.014,t,1.664,1.014,.022);for(let r of Se)n.rod(Y,t,1.252,.294*r,t,2.164,.294*r,.023);let i=e*2.701,s=.597;n.drum(ae,i,1.882,s,.036,1.336,G,12),n.bevel(Q,i,1.356,s,.207,.193,.189,.022),n.drum(j,i,2.528,s,.065,.099,G,12),n.put(new _n(.202,.023,7,28),ft,i,2.51,s,1,1,1,Jo(W));for(let r=0;r<3;r++)n.box(Q,i,2.512,s,.386,.029,.027,r*ht/3,G);if(n.drum(Ae,i,2.581,s,.036,.028,G,6),!(e>0)){for(let r of Se){let o=-.653+r*.218;n.rod(Q,-2.913,1.228,o,-2.913,3.459,o,.027),n.pipe(ae,[[-2.913,3.408,o],[-2.913,3.693,o],[-2.856,3.812,o],[-2.696,3.849,o],[-2.494,3.813,o],[-2.36,3.642,o]],.027),n.rod(Y,-2.913,3.318,o,-2.18,3.318,o,.021)}for(let r=0;r<7;r++)n.rod(ae,-2.913,1.43+.316*r,-.881,-2.913,1.43+.316*r,-.425,.021,9);Np(n)}}function Np(n){n.area=Ge.JOINT,n.bevel(Y,-3.081,.825,0,.362,.229,.362,.039),n.bevel(Q,-3.336,.818,-.09,.224,.231,.226,.047),n.drum(ae,-3.301,.838,-.084,.052,.27,G,12),n.pipe(st,[[-2.874,.847,.357],[-3.044,.824,.361],[-3.189,.616,.406],[-3.198,.404,.501],[-3.112,.358,.625]],.041),n.band(et,-3.109,.358,.624,W,.057,.091,.023,14)}function ov(n){let e=new Xt(Ge.JOINT),t=new Xt(Ge.JOINT),i=new Xt(Ge.JOINT);e.bevel(Y,0,.807,0,1,.15,.242,.024),e.bevel(ae,0,.807,0,.729,.033,.268,.012);for(let r of Se)e.drum(Q,r*.5,.81,0,.139,.185,G,20),e.drum(Ae,r*.5,.799,0,.072,.269,G,16),e.drum(j,r*.5,.675,0,.086,.045,G,8),t.bevel(Q,r*.324,.808,0,.416,.153,.209,.019),t.bevel(Y,r*.106,.817,-.067*r,.268,.225,.212,.039),t.drum(ae,r*.061,.813,-.133*r,.094,.209,G,16),t.drum(Ae,r*.061,.81,-.133*r,.043,.254,G,12),t.bevel(Ae,-.018*r,.812,r*.055,.09,.126,.103,.017);Np(i);let s=new $t;return up(n,e.mesh(s),t.mesh(s),i.mesh(s),Mu)}function av(n){bu(n,5.81),n.area=Ge.CABIN,n.bevel(ft,0,1.167,0,5.81,.136,2.305,.013),n.bevel(6826016,0,2.292,0,4.245,2.157,2.206,.027),n.bevel(Rt,-.51,3.914,0,1.783,.914,1.958,.023);for(let i of Se){for(let s=0;s<19;s++)n.bevel(Rt,(s-9)*.214,2.357,1.113*i,.207,1.923,.058,.008);n.bevel(16043396,0,1.361,1.136*i,4.295,.107,.087,.011),n.bevel(16043396,0,3.317,1.136*i,4.327,.088,.083,.013),n.box(ft,0,3.237,1.14*i,4.271,.082,.056);for(let s of Se){let r=1.391*s;n.bevel(16043396,2.041*s,2.361,1.135*i,.112,1.999,.089,.014),n.bevel(ft,r,2.557,1.155*i,.827,1.087,.082,.016),n.bevel(16043396,r,2.566,1.201*i,.748,1.014,.071,.013),n.box(6826016,r,2.58,1.237*i,.637,.917,.031),n.box(Hr,r,2.58,1.258*i,.565,.847,.018),n.bevel(wc,r,2.118,1.23*i,.814,.058,.141,.011),n.bevel(Q,r,3.108,1.21*i,.844,.058,.201,.018),n.box(16043396,r,2.582,1.278*i,.621,.043,.027),n.box(6826016,r,2.578,1.279*i,.025,.841,.026);let o=-.51+s*.389;n.bevel(16043396,o,3.982,.988*i,.697,.68,.07,.013),n.box(6826016,o,3.987,1.03*i,.618,.593,.046),n.box(Hr,o,3.987,1.06*i,.568,.55,.029),n.box(ft,o,3.989,1.084*i,.029,.571,.021),n.bevel(Q,o,3.652,1.029*i,.711,.058,.177,.008)}n.drum(ft,0,2.323,1.164*i,.59,.086,W,40),n.band(j,0,2.323,1.217*i,W,.559,.047,.045,44),n.drum(6826016,0,2.323,1.214*i,.518,.032,W,40);for(let s of[1.557,3.109])n.box(Qt,0,s,1.152*i,1.67,.022,.021),n.box(Qt,0,s,1.159*i,.108,.108,.022,ht/4);for(let s of Se){n.box(Rt,2.128*i,2.318,s*.816,.05,2.019,.594),n.box(16043396,2.155*i,2.35,s*1.077,.062,1.996,.091),n.box(wc,2.17*i,2.276,s*.441,.071,2.044,.068);let r=-.51+i*.907,o=s*.41;n.bevel(16043396,r,3.971,o,.052,.668,.731,.014),n.box(6826016,r+.033*i,3.972,o,.036,.584,.661),n.box(Hr,r+.06*i,3.972,o,.022,.534,.597),n.box(ft,r+.081*i,3.972,o,.026,.562,.031)}n.bevel(ft,2.143*i,2.27,0,.103,2.001,.802,.013),n.bevel(16043396,2.202*i,2.688,0,.045,.874,.66,.014),n.box(Hr,2.23*i,2.69,0,.021,.761,.555),n.box(6826016,2.254*i,2.69,0,.034,.035,.585),n.box(6826016,2.253*i,2.69,0,.034,.771,.029),n.bevel(6826016,2.198*i,1.757,0,.05,.653,.647,.014),n.bevel(Rt,2.233*i,1.764,0,.049,.555,.549,.012),n.drum(j,2.259*i,2.091,.302,.054,.099,ie,12);for(let s of[1.499,2.166,3.072])n.bevel(Y,2.226*i,s,-.351,.058,.065,.221,.01);sv(n,i)}iv(n);for(let i of Se)rv(n,i)}function lv(n){let e=At(3762),t=20,i=[[0,0],[.202,0],[.278,.04],[.302,.14],[.311,.49],[.305,.61],[.317,.67],[.311,.792],[.282,.851],[.225,.892],[.128,.921],[.077,.943],[.079,.958],[.14,.989],[.135,1],[.105,.997],[.061,.976],[0,.967]];for(let s of Se)for(let r of[-1,0,1]){let o=new Ni(i.map(([m,p])=>new me(m,p)),t),a=o.attributes.position,l=i.length,c=2*ht*e(),h=.232*(e()-.5),u=.226*(e()-.5),f=1.58+.157*e()-.119*Math.abs(r);for(let m=0;m<a.count;m++){let p=a.getY(m),v=Math.floor(m/l)*2*ht/t,y=Be.smoothstep(p,.77,.961),_=Math.max(0,(p-.96)*25),T=Math.sin(7*v+c+3*p)+.63*Math.cos(4*v-2*p+c),w=Math.cos(3*v+c)+.26*T,A=i[m%l][0]*(1+(.02+.076*y+.059*_)*T),R=p*f+.014*Math.sin(v*2+c)*Math.sin(p*ht)+.026*_*w;a.setXYZ(m,A*Math.sin(v)+h*y,R,A*.952*Math.cos(v)+u*y)}o.computeVertexNormals();let d=o.attributes.normal;for(let m=0;m<l;m++){let p=m+t*l;Zt.fromBufferAttribute(d,m).add(Jt.fromBufferAttribute(d,p)).normalize();for(let v of[m,p])d.setXYZ(v,Zt.x,Zt.y,Zt.z)}for(let m=0;m<=t;m++)d.setXYZ(m*l,0,-1,0),d.setXYZ((m+1)*l-1,0,1,0);let g=s*.329,x=r*.631;n.put(o,e()>.48?14990195:15913370,g,1.23,x),n.drum(7355170,g+h,1.23+f*.95,x+u,.089,.05,G,14),n.drum(11827002,g+h,1.23+f*.95,x+u,.092,.014,G,14)}}function cv(n){let e=At(8299),t=Fp(),i=new C,s=new St,r=new Bn(1.333,1,1.91,9,1,12),o=r.attributes.position,a=(l,c)=>2.271+.388*(1-(c/.953)**2)+.062*Math.sin(l*9.38+c*2);for(let l=0;l<o.count;l++)o.setY(l,o.getY(l)>0?a(o.getX(l),o.getZ(l)):1.23);r.computeVertexNormals(),n.put(r,1381661,0,0,0);for(let l=0;l<9;l++)for(let c=0;c<12;c++){let h=(l-4)*.143+.062*(e()-.5),u=(c-5.5)*.148+.097*(e()-.5),f=Math.min(.073+.134*e(),.665-Math.abs(h),.95-Math.abs(u));s.setFromAxisAngle(i.set(e(),e(),e()).normalize(),e()*ht*2),n.put(t,[1908777,3618626,2697777,1841953][Math.floor(e()*4)],h,a(h,u)+.018*e(),u,f,f*(.57+.42*e()),f*.83,s)}}function hv(){let n=[[-.43,-1.16],[-.43,-.198],[-.445,-.121],[-.447,-.041],[-.442,-.002],[-.426,.021],[-.403,.029],[.403,.029],[.426,.021],[.442,-.002],[.447,-.041],[.445,-.121],[.43,-.198],[.43,-1.16]],e=new on(1,1,3,n.length-1),t=e.attributes.position;for(let i=0;i<t.count;i++){let[s,r]=n[Math.floor(i/4)],o=[-.053,-.042,.042,.053][i%4],a=Math.abs(o)>.048?.012:0;t.setXYZ(i,o,r-a,s-a*Math.sign(s))}return e.computeVertexNormals(),e}function uv(n,e){let t=hv(),i=e?j:Y;for(let s of Se){let r=.474*s,o=s>0?2.798:2.653,a=r+s*.422;if(n.bevel(e?2643577:10048813,0,(1.23+o-.154)*.5,r,1.238,o-1.384,.838,.032),n.box(st,0,o-.158,r,1.235,.04,.844),n.bevel(e?3766171:7685426,0,o-.09,r,1.267,.154,.871,.028),e){n.bevel(16307347,0,o-.003,r,.617,.024,.412,.009);for(let l of Se)n.beam(ft,.307*l,o+.016,r-.186*s,0,o+.016,r+.063*s,.029,.039);n.drum(11482653,0,o+.033,r+.064*s,.047,.016,G,12)}else{for(let c=-2;c<=2;c++)n.box(c%2?12680256:13932116,0,o-.013,r+c*.164,1.224,.044,.156);let l=5649442;n.beam(l,-.205,o+.012,r-.171,.205,o+.012,r+.171,.012,.058);for(let c of Se){let h=new _n(.072,.025,5,16,ht*1.5);h.rotateX(ht/2).rotateY(-.693-(c>0?ht/4:1.25*ht)),n.put(h,l,.217*c,o+.013,r+.181*c,1,.27,1)}for(let c=0;c<3;c++)n.box(6435611,0,o-.34-.227*c,r,1.24,.015,.841)}for(let l of Se){let c=.477*l;n.put(t,i,c,o,r);for(let h of Se)n.drum(e?et:Ae,c,o+.037,r+.338*h,.026,.018,G,8,.73);for(let h of[.071,.262])n.drum(e?et:Ae,c,o-h,r+s*(h<.1?.45:.435),.027,.026,W,8);n.bevel(i,.569*l,o-.176,r,.082,.091,.876,.011),n.box(st,c,o-.148,r+s*.441,.122,.031,.03),n.rod(Q,c-.06,o-.131,r-.439*s,c+.06,o-.131,r-.439*s,.032,10)}n.bevel(i,0,o-.171,a,.182,.237,.041,.016),n.rod(ae,-.081,o-.104,a+.02*s,.081,o-.104,a+.02*s,.029,10),n.bevel(j,0,o-.207,a+.034*s,.114,.119,.031,.012),n.drum(st,0,o-.205,a+.051*s,.018,.017,W,8);for(let l of[-.211,.211])n.drum(ae,l,o-.076,a+.01*s,.022,.026,W,8)}}var Su=Array.from({length:12},(n,e)=>{let t=e*7%12/11;return new Te(.872+.214*t,.902+.188*t,.91+.19*t)}),mu=new Map;function wu(n){if(!mu.has(n)){let e=new Xt(iu[n]);n==="grain"?lv(e):n==="coal"?cv(e):uv(e,n==="mail"),mu.set(n,e.mesh(new $t,0,0,0,ou))}return mu.get(n)}function gu(n,e=!1){let t=new Xt(n?Ge.DRIVER:e?Ge.PILOT_WHEEL:Ge.TRUCK);(n||e)&&(t.rings=[]),t.drum(Y,0,0,0,.105,1.369,W);for(let i of Se){let s=i>0?W:new C(0,0,-1);if(n||e){let r=n?.756:.427,o=n?64:44;t.lathe(oi,0,0,0,s,o,Sp(r)),t.band(Q,0,0,i*.715,W,r-.047,.006,.008,o);let a=n?14:10;for(let l=0;l<a;l++){let c=2*ht*l/a,h=n?0:.024;t.put(du,n?Mi:Rt,h*Math.cos(c),h*Math.sin(c),i*.667,n?1:.5,n?1:.64,n?1:.71,new St().setFromAxisAngle(W,c))}}if(n){t.lathe(Rt,0,0,0,s,56,[[.604,.59],[.596,.618],[.596,.688],[.709,.688],[.719,.681],[.725,.66],[.725,.617],[.716,.599],[.694,.587],[.639,.586],[.604,.59]]),t.band(Mi,0,0,.725*i,W,.662,.013,.018,56);let r=i*ht/4,o=ht+r;t.put(yc,ft,0,0,.678*i,1,1,1,new St().setFromAxisAngle(W,o));for(let l of[-.72,-.36,0,.36,.72]){let c=Mc(l)*Math.cos(o+l),h=Mc(l)*Math.sin(o+l);t.drum(Y,c,h,.766*i,.033,.012,W,16),t.drum(Ae,c,h,.774*i,.022,.011,W,14)}t.lathe(Rt,0,0,0,s,36,[[.563,.092],[.566,.166],[.582,.192],[.61,.201],[.7,.206],[.747,.196],[.765,.18],[.773,.148],[.773,.087]]),t.band(Mi,0,0,.765*i,W,.174,.021,.024,32),t.drum(Y,0,0,.776*i,.119,.039,W,32),t.band(Ae,0,0,.795*i,W,.115,.015,.023,32),t.drum(j,0,0,.801*i,.081,.022,W,28),t.drum(Q,0,0,.814*i,.047,.016,W,6),t.bevel(Rt,.144,.144*i,.724*i,.418,.203,.118,.05,r);let a=.348/Math.SQRT2;t.lathe(Rt,a,a*i,0,s,24,[[.66,.046],[.673,.109],[.69,.129],[.76,.134],[.783,.129],[.794,.107],[.794,.067]]),t.drum(Q,a,a*i,.8*i,.091,.038,W,24),t.band(j,a,a*i,.802*i,W,.098,.014,.018,24)}else if(e)t.ring(ft,.672*i,.369,.317,.094,.011,40),t.drum(Rt,0,0,.676*i,.133,.13,W,24),t.band(Mi,0,0,.725*i,W,.14,.031,.023,24);else{t.drum(Q,0,0,.539*i,.459,.034,W,32),t.drum(Y,0,0,.616*i,.399,.148,W,32),t.band(Ae,0,0,.628*i,W,.427,.156,.062,32),t.drum(st,0,0,.689*i,.361,.034,W,32),t.drum(Q,0,0,.721*i,.124,.091,W,18);for(let r=0;r<4;r++)t.box(Ko,0,0,.716*i,.676,.043,.041,r*ht/4)}}return t}function fv(){let n=new Xt(Ge.BOGIE),e=new di(Array.from({length:33},(i,s)=>{let r=s*ht/4;return new C(.064*Math.cos(r),.298+s*.008,.064*Math.sin(r))})),t=new Is(e,36,.017,6);n.bevel(Y,0,.615,0,.358,.142,1.958,.022),n.drum(Q,0,.737,0,.219,.157,G,16);for(let i of Se){let s=.9*i;n.bevel(Q,0,.744,s,.479,.082,.161,.014),n.bevel(Y,0,.235,s,.511,.095,.181,.013);for(let r of Se){let o=r*.456;n.put(t,ae,.087*r,0,s),n.bevel(Y,r*.234,.48,s,.063,.504,.145,.009),n.beam(Q,r*.205,.739,s,r*.369,.62,s,.073,.149),n.beam(Y,r*.217,.245,s,r*.374,.298,s,.068,.14);for(let a of[.3,.62])n.bevel(Q,r*.488,a,s,.369,.068,.153,.012),n.drum(Ae,r*.619,a,.981*i,.027,.037,W,6);n.bevel(Y,o,.448,s,.277,.298,.191,.035),n.bevel(st,o,.436,1.01*i,.243,.229,.061,.027),n.drum(ae,o,.426,1.052*i,.103,.039,W,18),n.drum(et,o,.426,1.076*i,.055,.031,W,8),n.drum(Q,o,.556,1.026*i,.037,.268,ie,10),n.bevel(Ae,o,.343,1.078*i,.073,.036,.05,.007)}for(let r of[.245,.607])n.box(Ko,0,r,.981*i,.391,.063,.031)}return n}var xu=.456,Cp=.427,Yo=new C,Zo=new C,Rp=(n,e)=>zs.getPointAt(Be.euclideanModulo(n,yt)/yt,e),dv=new Qe,Ip=new Qe;function pv(n,e,t,i){let s=(d,g)=>{let x=new un(d.geometry(),dc,g);return x.castShadow=x.receiveShadow=!0,x.boundingSphere=new En(new C(0,.46,0),i+1.5),x.instanceMatrix.setUsage(vn),n.add(x),x},r=s(e,2),o=s(t,4);r.castShadow=!1;let a=Se.map(d=>new Qe().makeTranslation(d*i,0,0)),l,c,h=!0;function u(d,g){if(l!==d){l=d,h=!0;for(let x=0;x<2;x++){let m=d+Se[x]*i;Rp(m-xu,Yo),Rp(m+xu,Zo);let p=(Zo.x+Yo.x)*.5-g.x,v=(Zo.z+Yo.z)*.5-g.z,y=Math.atan2(Yo.z-Zo.z,Zo.x-Yo.x)-g.yaw;a[x].makeRotationY(y).setPosition(p*g.dx+v*g.dz,0,v*g.dx-p*g.dz)}}}function f(d){if(!(!h&&c===d)){c=d;for(let g=0;g<2;g++){h&&r.setMatrixAt(g,a[g]);for(let x=0;x<2;x++)Ip.makeRotationZ(-d/Cp+.43*(g*2+x)).setPosition(Se[x]*xu,Cp,0),o.setMatrixAt(2*g+x,dv.multiplyMatrices(a[g],Ip))}h&&(r.instanceMatrix.needsUpdate=!0),h=!1,o.instanceMatrix.needsUpdate=!0}}return{align:u,roll:f}}function Bp(){let n=["No. 5","Coal tender","Gondola A","Gondola B","Gondola C","Caboose"].map(L=>{let U=new $t;return U.name=L,U}),e=new Xt,t=n[0],i=[],s=[],r=new Map,o=gu(!1),a=gu(!0),l=gu(!1,!0),c=fv(),h=[],u=pu(a.geometry(),a.rings),f=pu(l.geometry(),l.rings),d=!1;function g(L){if(!(d?L<32:L>24))return d=!d,u(d),f(d),!0}function x(L,U){let F=Yt(U),z=n[L];return z.position.set(F.x,.045,F.z),z.rotation.y=F.yaw,h[L]?.align(U,F),F}function m(L,U,F=!1){let z=F?.756:.427,k=(F?a:l).mesh(L,U,z);i.push({mesh:k,r:z})}n.forEach((L,U)=>{let F=new Xt(U===0?Ge.BODY:U===1?Ge.TENDER:Ge.FRAME);if(U===0){Q_(F,e);for(let z of Se){F.area=Ge.LEADING,F.bevel(Q,2.304,.527,.807*z,1.217,.101,.105,.024),F.bevel(Y,2.304,.582,.807*z,.596,.09,.138,.022);for(let k of[1.831,2.777])F.drum(Y,k,.427,.795*z,.122,.093,W,24),F.band(Ae,k,.427,.848*z,W,.127,.048,.032,24),F.drum(Q,k,.427,.864*z,.094,.063,W,24),F.drum(j,k,.427,.904*z,.059,.04,W,12),F.drum(ae,k,.427,.926*z,.034,.021,W,6),F.bevel(Y,k,.574,.805*z,.112,.096,.136,.012),F.drum(et,k,.627,.823*z,.039,.041,G,10)}}else U===1?tv(F):U===5?av(F):nv(F,U===3,U===4),h[U]=pv(L,c,o,(U===1?2.095:2.905)-.971);F.mesh(L)});let p=e.mesh(t,0,0,0,np());p.castShadow=p.receiveShadow=!1,p.name="Cab windows",Ap(n[1],"PRAIRIE",0,1.884,1.113,3.22,.89),Ap(n[5],"5",0,2.323,1.237,.795,.896);for(let L of[-2.519,-.949,.621])m(t,L,!0);m(t,1.831),m(t,2.777);for(let L of Se){let U=new Xt(Ge.LINK),F=new Xt(Ge.ARM),z=new Xt(Ge.SLIDE);U.bevel(oi,0,0,0,3.21,.117,.099,.021);for(let k of[-.785,.785]){U.bevel(Y,k,0,L*.05,1.208,.059,.022,.01);for(let te of Se){let V=k+te*.599;U.bevel(ae,V,0,L*.048,.064,.14,.045,.008),U.drum(Ae,V,0,L*.075,.024,.023,W,6)}}for(let k of[-1.57,0,1.57]){if(U.lathe(oi,k,0,0,W,32,[[-.071,.08],[-.071,.134],[-.066,.143],[-.058,.146],[.058,.146],[.066,.143],[.071,.134],[.071,.08]]),U.drum(Q,k,0,L*.061,.126,.05,W,28),U.band(j,k,0,L*.087,W,.112,.029,.046,28),U.drum(Y,k,0,L*.108,.068,.044,W,6),U.drum(Ae,k,0,L*.134,.04,.022,W,18),k){for(let te of Se)U.drum(et,k,te*.088,L*.105,.013,.011,W,12);U.bevel(Y,k,0,L*.146,.061,.011,.006,.002,.52*L)}U.lathe(Q,k,.14,0,G,16,[[-.012,.051],[.016,.054],[.023,.048],[.03,.042],[.05,.042]]),U.drum(j,k,.19,0,.05,.028,G,16,.87),U.drum(Ae,k,.212,0,.029,.022,G,6)}F.bevel(oi,1.034,0,0,2.068,.143,.106,.023),F.bevel(ft,1.034,0,L*.053,1.735,.059,.018,.007),F.drum(Q,0,0,0,.141,.144,W,24),F.drum(j,0,0,.077*L,.094,.031,W,20),F.drum(Y,0,0,.107*L,.063,.043,W,6),F.drum(Ae,0,0,.134*L,.035,.022,W,12),F.bevel(ae,.196,0,.063*L,.071,.169,.042,.012);for(let k of[-.055,.055])F.drum(Ae,.209,k,L*.089,.018,.022,W,8);z.drum(oi,.518,0,-.067*L,.052,1.036,ie,24),z.bevel(Q,0,0,-.084*L,.32,.221,.148,.018),z.drum(ae,0,0,0,.136,.144,W,24),z.band(Ae,0,0,L*.066,W,.143,.037,.033,24),z.drum(j,0,0,.083*L,.104,.036,W,24),z.drum(Y,0,0,.109*L,.069,.051,W,6),z.drum(Ae,0,0,.139*L,.034,.022,W,14),z.bevel(Q,-.083,-.16,.075*L,.315,.07,.067,.014,1.103),z.drum(ae,-.142,-.284,.108*L,.052,.102,W,18),s.push({s:L,bar:U.mesh(t),arm:F.mesh(t),piston:z.mesh(t)})}let v=Z_(t,s),y=new Et,_=W_(t),T=q_(t);y.position.set(1.88,4.255,0);let w=new Et;w.position.set(-1,4.315,0),t.add(y,w);let A=new Xt;A.lathe(16777215,0,0,0,ie,52,[[0,.307],[.01,.29],[.028,.236],[.044,.172],[.054,.094],[.057,0]]);let R=A.mesh(t,3.056,3.55,0,ap());R.castShadow=R.receiveShadow=!1;let M=ov(n),b=null;function P(L,U,F,z,k=0,te=0){n[4].visible=!!(k&2),n[5].visible=!!te,M.update(),_.visible=!!(k&1);for(let V of h)V?.roll(U);for(let{mesh:V,r:re}of i)V.rotation.z=-U/re;for(let{bar:V,arm:re,piston:fe,s:ve}of s){let J=-U/.756+ve*ht/4,ce=-.949+.348*Math.cos(J),ze=.756+.348*Math.sin(J);V.position.set(ce,ze,.881*ve),re.position.set(ce,ze,1.004*ve);let Ve=.965-ze;re.rotation.z=Math.asin(Ve/2.068),fe.position.set(ce+Math.sqrt(2.068**2-Ve*Ve),.965,1.042*ve)}if(v(U),F&&z>0&&!r.has(F)){let V=wu(F),re=new Qe;r.set(F,Array.from({length:3},(fe,ve)=>{let J=new un(V.geometry,V.material,4);for(let ce=0;ce<4;ce++)re.makeTranslation(-2.01+1.34*ce,0,0),J.setMatrixAt(ce,re),J.setColorAt(ce,Su[ve*4+ce]);return J.computeBoundingSphere(),J.castShadow=J.receiveShadow=!0,n[2+ve].add(J),J}))}if(b!==F&&r.has(b))for(let V of r.get(b))V.visible=!1;r.has(F)&&r.get(F).forEach((V,re)=>{V.count=Be.clamp(z-4*re,0,4),V.visible=V.count>0}),b=F}return P(0,0,null,0),{cars:n,update:P,place:x,stack:y,whistle:w,lamp:R,gear:M,express:_,fittings:T,wheelDetail:g}}var Op=Math.PI*2,Tc=9656373,Xs=6240551,kp=9995627,zp=11366469,$o=[-1,1];function Vp(n,e,t,i){let s=new $t,r=new Xt;s.position.set(e,0,t),n.add(s);for(let l of $o){for(let c of $o){let h=l*1.54,u=c*1.54;r.bevel(kp,h,.23,u,.81,.46,.81,.042),r.bevel(Y,h,.53,u,.571,.21,.571,.018),r.bevel(Xs,h,3.03,u,.37,5.09,.37,.021),r.beam(Tc,h,.67,u+c*.11,-h,5.52,u+c*.11,.197,.14),r.beam(Tc,h,.67,u+c*.11,h,5.52,-u+c*.11,.195,.213);for(let f of[.76,5.4])r.box(Y,h,f,u,.415,.184,.415),r.drum(Ae,h,f,u+c*.217,.047,.066,W,6),r.drum(Ae,h+l*.217,f,u,.047,.066,ie,6);r.rod(Q,h,1.1,u,-h,5.39,-u,.031,8)}r.box(Xs,0,.85,1.54*l,3.42,.24,.25),r.box(Xs,0,5.6,1.54*l,5.44,.31,.35),r.box(Tc,1.54*l,5.856,0,.33,.22,5.51);for(let c of[1.38,4.86])r.box(Y,0,c,0,.7,.094,.65)}r.drum(Q,0,2.994,0,.262,6,G,24);for(let l of[.64,1.46,4.88,5.61])r.band(Y,0,l,0,G,.334,.162,.09,24);r.drum(et,0,1.82,.343,.118,.438,W,12),r.put(new _n(.32,.035,7,28),11155238,0,1.82,.59);for(let l of[-.78,.78])r.box(Y,0,1.82,.59,.64,.04,.045,l);r.drum(j,0,1.82,.62,.056,.089,W,6);for(let l=0;l<18;l++)r.box(l%3?Tc:zp,(l-8.5)*.307,6,0,.294,.185,5.51);for(let l of $o)r.bevel(Xs,0,5.963,2.74*l,5.65,.246,.159,.016);r.drum(6436124,0,8.138,0,2.222,4.108,G,60);let o=1;for(let l=0;l<54;l++){l%3===0&&(o=.88+i()*.24);let c=l*Op/54,h=new Te(zp).multiplyScalar(o*(.94+.1*Math.sin(l*8))).getHex();r.bevel(h,Math.sin(c)*2.243,8.115,Math.cos(c)*2.243,.26,4.024,.137,.013,c,G)}for(let l of[6.28,6.79,7.55,8.56,9.44,9.98]){r.band(Y,0,l,0,G,2.353,.092,.068,64);for(let c of $o){let h=c*.68;r.bevel(Q,Math.sin(h)*2.35,l,Math.cos(h)*2.35,.247,.149,.091,.021,h,G),r.rod(Ae,Math.sin(h)*2.37,l,Math.cos(h)*2.37,Math.sin(h)*2.428,l,Math.cos(h)*2.428,.031,6)}}r.lathe(Q,0,0,0,G,64,[[10.038,2.31],[10.094,2.878],[10.182,2.903],[10.242,2.791],[11.59,.289],[11.66,.186],[11.66,0]]),r.band(Y,0,10.147,0,G,2.917,.128,.098,64);for(let l=0;l<22;l++){let c=l*Op/22,h=Math.sin(c),u=Math.cos(c);r.rod(ae,h*2.844,10.222,u*2.844,h*.324,11.588,u*.324,.024,7)}r.drum(Y,0,11.765,0,.321,.406,G,26);for(let l of[11.72,11.845])r.band(et,0,l,0,G,.344,.039,.045,24);r.lathe(ae,0,0,0,G,28,[[11.94,.44],[11.996,.443],[12.12,.23],[12.167,.105],[12.181,0]]),r.bevel(kp,2.014,.116,2.923,1.36,.206,.875,.039);for(let l of $o){r.rod(Y,2.014+.317*l,.16,2.923,2.014+.317*l,6.93,2.923,.053),r.rod(Q,2.014+.317*l,6.19,2.16,2.014+.317*l,9.99,2.16,.046);for(let c of[.57,3.43,5.73])r.box(Xs,2.014+.317*l,c,2.27,.121,.108,1.36)}for(let l=0;l<15;l++)r.rod(ae,1.65,.43+l*.392,2.923,2.38,.43+l*.392,2.923,.033);for(let l=0;l<9;l++)r.rod(ae,1.658,6.49+l*.395,2.16,2.38,6.49+l*.395,2.16,.033);for(let l of[-2.61,-1.28,0,1.28,2.61])r.rod(Y,2.63,6.08,l,2.63,6.84,l,.034);for(let l of[6.46,6.84])r.rod(Y,2.63,l,-2.65,2.63,l,2.65,.037);let a=-1.87;r.drum(Y,a,5.83,2.475,.313,.763,ie,26),r.drum(et,a,5.83,2.475,.2,.834,ie,24),r.pipe(Q,[[a,5.83,2.37],[a,5.86,2.924],[a,5.923,4.796],[a,5.9,5.017],[a,5.83,5.174],[a,5.68,5.261],[a,5.347,5.28]],.22),r.band(Y,a,5.394,5.28,G,.257,.126,.054,28),r.drum(Jn,a,5.34,5.28,.2,.018,G,24);for(let l of[2.991,4.681])r.band(Y,a,5.866+.034*(l-3),l,W,.272,.112,.077,28);return r.bevel(Xs,a,9.934,2.083,.191,.213,1.483,.019),r.drum(Y,a,9.98,2.746,.21,.221,ie,22),r.drum(j,a,9.98,2.746,.105,.241,ie,16),r.rod(Jn,a,10.038,2.94,a,6.151,4.68,.024,8),r.rod(Jn,a,9.988,2.573,a,8.356,2.573,.023,8),r.bevel(Y,a,8.115,2.573,.244,.669,.261,.051),r.bevel(Xs,0,8.083,2.417,3.503,1.071,.12,.056),typeof document<"u"&&si(s,0,8.083,2.488,3.395,.976,"P. F. RY.","#ffe1a8","#50301d"),r.mesh(s),s}var Tu={value:0},Ec=At(1309);function mv(){let n=document.createElement("canvas");n.width=n.height=256;let e=n.getContext("2d");for(let i=0;i<69;i++){let s=Ec()*236+10,r=132+Ec()*88,o=28*(Ec()-.5);e.save(),e.translate(s,256),e.rotate(o/168),e.strokeStyle=i%3?"#d0953d":"#9b7228",e.lineWidth=3,e.beginPath(),e.moveTo(0,0),e.lineTo(0,-r),e.stroke();for(let a of[-1,1])e.beginPath(),e.moveTo(0,-.31*r),e.quadraticCurveTo(a*6,-.6*r,a*21,-.68*r),e.quadraticCurveTo(a*13,-.57*r,0,-.15*r),e.fillStyle=i%2?"#d19630":"#b48024",e.fill();e.translate(0,-r+11),e.rotate(.12);for(let a=0;a<8;a++){let l=a%2?1:-1;e.strokeStyle="#ffe39f",e.lineWidth=.85,e.beginPath(),e.moveTo(l*2,-a*3.4),e.lineTo(l*6,-a*3.4-21),e.stroke(),e.beginPath(),e.ellipse(2*l,-a*3.4,3.2,6,l*.49,0,Math.PI*2),e.fillStyle=a%2?"#ffdb7a":"#efb951",e.fill()}e.restore()}let t=new xn(n);return t.colorSpace=Ot,t.anisotropy=4,t}function Hp(n,e,t,i,s){if(e<19.6&&e>16&&t<0&&t>-9.3)return;let r=n.wheat??(n.wheat={p:[],c:[],n:[],i:[],uv:[]}),o=r.p.length/3,a=Ec()*Math.PI,l=Math.sin(a)*.62,c=Math.cos(a)*.62;for(let[h,u]of[[-1,0],[1,0],[1,1],[-1,1]]){r.p.push(e+l*h+u*.095,i*u,t+c*h);let f=(u?1.02:.44)*s;r.c.push(f,f,f),r.n.push(.21,.956,.19),r.uv.push(.5+h*.5,u)}r.i.push(o,o+1,o+2,o,o+2,o+3)}function Gp(n,e){let t=n.wheat,i=new mt;for(let[o,a,l]of[["position",t.p,3],["normal",t.n,3],["color",t.c,3],["uv",t.uv,2]])i.setAttribute(o,new Je(a,l));i.setIndex(t.i);let s=new Ht({map:mv(),vertexColors:!0,side:an,alphaTest:.31,alphaToCoverage:!0});s.onBeforeCompile=o=>{o.uniforms.breeze=Tu,o.vertexShader=`uniform float breeze;
`+o.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
transformed.x+=uv.y*uv.y*(.062*sin(breeze*1.57+position.x*.74+position.z*.36)+.036*cos(position.z*1.36-breeze*2.37));`),o.fragmentShader=o.fragmentShader.replace("#include <normal_fragment_begin>",`#include <normal_fragment_begin>
normal*=faceDirection;`)};let r=new lt(i,s);r.receiveShadow=!0,e.add(r),n.wheat=null}var at=At(1900),Gi=Math.PI,Wp=2*Gi,Ft=[-1,1],It=16772549,qs=12334112,Qo=14894117,Eu=7284252,yn=9986107,Mn=5978152,gv=3746856,ea=2633522,Wi=3491402,Xp=12151352,Cu=9345683,Xi=4407095,qp=3164499,Gr=n=>n[Math.floor(at()*n.length)];function Kn(n,e,t,i,s,r){let o=e,a=t;for(let l=0;l<=r;l++){let c=e+(i-e)*l/r,h=t+(s-t)*l/r;if(n.box(c,.72,h,.21,1.58+at()*.24,.21,yn,at()*.2),l)for(let u of[.55,1.2])n.beam(o,u,a,c,u,h,.15,12420688,.17);o=c,a=h}}function Yp(n,e,t,i,s=1){n.box(e,t+s*.5,i,s,s,s,12549438);for(let r of Ft)n.box(e+r*s*.43,t+s*.5,i,s*.11,s*1.02,s*1.04,Mn),n.box(e,t+s*.5,i+r*s*.45,s*1.02,s,s*.08,yn);n.beam(e-s*.45,t+.03,i+s*.523,e+s*.45,t+s,i+s*.523,.085,15052393)}function ta(n,e,t,i,s=1,r=1.54,o=It){n.box(e,t,i,s+.2,r+.2,.13,o),n.windows.box(e,t,i+.074,s,r,.04,qp),n.box(e,t,i+.108,.07,r,.05,o),n.box(e,t,i+.108,s,.066,.05,o),n.box(e,t-r*.5-.12,i+.07,s+.35,.12,.3,o)}function Zp(n,e,t,i,s,r,o,a,l){for(let c of Ft)n.box(e+c*s*.25,t+r*.5,i,Math.hypot(s*.5,r)+.32,.24,o+.55,a,0,0,-c*Math.atan2(r,s*.5));for(let c of Ft)n.tri([e-s*.5,t,i+c*o*.5],[e+s*.5,t,i+c*o*.5],[e,t+r,i+c*o*.5],l);n.box(e,t+r,i,.3,.26,o+.75,a)}function xv(n,e,t){let i=t+5.5;n.box(e,2.61,t,9.6,5.18,11,qs);for(let s=0;s<22;s++)n.box(e+4.82,2.6,t-5.25+s*.5,.116,5.12,.15,Qo),n.box(e-4.72+s*.45,2.57,i,.085,5.1,.085,Qo);for(let s of Ft){let r=e+s*4.81;n.box(r,2.6,i,.25,5.3,.24,It),n.box(r,.28,t,.21,.33,11.1,It),n.box(r,5,t,.3,.28,11.1,It),n.box(r,2.6,t-5.5,.23,5.32,.22,It),n.box(e+s*2.5,2.26,i+.18,.25,4.45,.22,It),n.box(e+s*1.205,2.14,i+.1,2.37,4.26,.16,Eu);for(let o=0;o<6;o++)n.box(e+s*(.24+.38*o),2.12,i+.2,.35,4.2,.092,qs);n.box(e+s*1.23,.21,i+.26,2.41,.18,.12,It);for(let o of Ft)n.beam(e+s*1.23-1.12,.24,i+.27,e+s*1.23+1.12,4.12,i+.27,.15,It);n.beam(e+s*1.23-1.12,4.12,i+.27,e+s*1.23+1.12,.24,i+.27,.15,It),ta(n,e+s*3.64,2.89,i+.1,1.04,1.38);for(let o=0;o<4;o++)n.box(r,2.94,t-4+o*2.61,.31,1.73,1.58,It),n.windows.box(r+s*.162,2.94,t-4+o*2.61,.035,1.49,1.38,qp),n.box(r+s*.192,2.94,t-4+o*2.61,.061,1.53,.1,It),n.box(r+s*.192,2.94,t-4+o*2.61,.06,.095,1.4,It)}n.box(e,2.24,i+.31,.17,4.31,.11,It),n.box(e,4.44,i+.22,5.61,.29,.24,It),n.box(e,5.1,i+.04,9.71,.21,.33,It);for(let s of Ft){n.quad([e-4.8,5,t+s*5.5],[e+4.8,5,t+s*5.5],[e+3.1,7.9,t+s*5.5],[e-3.1,7.9,t+s*5.5],qs),n.tri([e-3.1,7.9,t+s*5.5],[e+3.1,7.9,t+s*5.5],[e,9.26,t+s*5.5],Qo);for(let[r,o,a,l]of[[5.19,4.82,3.12,7.99],[3.17,7.99,0,9.36]]){let c=Math.hypot(a-r,l-o),h=-s*Math.atan2(l-o,r-a);n.box(e+s*(r+a)*.5,(o+l)*.5,t,c+.14,.24,12.2,Wi,0,0,h),n.box(e+s*(r+a)*.5,(o+l)*.5,t+6.12,c+.2,.25,.15,It,0,0,h);for(let u=-5;u<=5;u++)n.box(e+s*(r+a)*.5,(o+l)*.5+.136,t+u,c+.08,.11,.062,6058096,0,0,h)}}n.box(e,6.68,i+.1,2.32,2.46,.14,It),n.box(e,6.68,i+.2,2.04,2.18,.11,Eu);for(let s of Ft)n.beam(e-1,6.66-s*1.06,i+.3,e+1,6.66+s*1.06,i+.3,.15,It);n.box(e,9.42,t+1,1.7,2,1.7,It);for(let s=0;s<4;s++)n.box(e,9.62+s*.16,t+1,1.77,.085,1.77,Mn);n.tube(e,10.99,t+1,0,1.86,1.47,Wi,4,0,0,Gi/4),n.tube(e,12,t+1,.042,.056,1.2,Xi,6),n.tri([e,12.1,t+1],[e,12.65,t+1],[e-1.13,12.37,t+1],Qo)}function Au(n,e,t,i){n.tube(e,i*.5,t,2.12,2.12,i,13422273,20);for(let s=0;s<i;s+=1.28)n.tube(e,s+.24,t,2.145,2.145,.083,Cu,20);for(let s of Ft)n.box(e+s*.37,i*.48,t+2.151,.066,i,.08,Xi);for(let s=.3;s<i;s+=.57)n.box(e,s,t+2.16,.86,.062,.08,Xi);n.tube(e,i+.68,t,1.55,2.31,1.37,6651265,20),n.tube(e,i+1.74,t,.4,1.55,.76,9084573,20),n.tube(e,i+2.14,t,.32,.42,.39,Wi)}function _v(n,e,t,i){for(let a of Ft)for(let l of Ft){n.beam(t+a*1.46,0,i+l*1.46,t+a*.28,10.87,i+l*.28,.19,Mn);for(let c=0;c<3;c++){let h=1.46-c*.37,u=h-.37;n.beam(t+a*h,c*3.42,i+l*h,t-a*u,c*3.42+3.42,i+l*u,.102,yn),n.beam(t+a*h,c*3.42,i+l*h,t-a*h,c*3.42,i+l*h,.14,yn)}}n.box(t,10.87-.53,i,1.52,.22,1.56,Mn),n.beam(t,10.87,i,t+3.41,10.87+.85,i-1.15,.14,Cu),n.box(t+3,10.87+.59,i-1.46,1.6,1.54,.12,qs,.57);let r=new Ct;r.tube(0,0,0,.34,.34,.93,Qo,12,Gi/2);for(let a=0;a<18;a++){let l=(c,h,u)=>[Math.sin(c/18*Wp)*h,Math.cos(c/18*Wp)*h,u];r.beam(0,0,0,...l(a,2.94,0),.055,Xi),r.beam(...l(a,2.08,0),...l(a+1,2.08,0),.072,Xi),r.quad(l(a,.88,0),l(a,3.02,0),l(a+.77,3.02,.28),l(a+.65,.88,.14),a%3?14277836:It),r.quad(l(a,2.84,.03),l(a,3.07,.03),l(a+.77,3.07,.31),l(a+.77,2.84,.31),qs)}let o=r.finish(e);return o.position.set(t,10.87,i+.71),o.rotation.order="YXZ",o.rotation.y=.23,o}function vv(n,e,t,i,s){let r=Gr([4926239,9391147,3616295]),o=i,a=(l,c,h,u,f,d,g)=>{n.box(e+(l*Math.cos(s)+h*Math.sin(s))*o,c*o,t+(h*Math.cos(s)-l*Math.sin(s))*o,u*o,f*o,d*o,g,s)};a(0,1.03,0,1.94,.91,.8,It),a(.41,1.06,.02,.76,.9,.86,r),a(-.72,1.17,0,.61,.7,.88,r),a(1.12,1.32,0,.64,.76,.6,r),a(1.43,1.11,0,.21,.32,.55,15246480);for(let l of Ft){a(1.04,1.62,.36*l,.21,.17,.32,r),a(1.27,1.44,.31*l,.08,.09,.08,ea);for(let c of Ft)a(.66*l,.36,.254*c,.21,.77,.21,r)}}function jo(n,e,t,i,s){n.box(e,-.008,t,i,.12,s,12026169);for(let r=-s*.5+.4;r<s*.5;r+=.89){let o=.76+.21*at(),a=.78+.16*at();for(let l=-i*.5;l<i*.5;l+=.27){let c=e+l,h=t+r+at()*.5-.25,u=.86+at()*.58;Hp(n,c,h,u*a,o)}}}function yv(n,e){xv(n,-13,-12),Au(n,-20.4,-13,10.7),Au(n,-24.7,-14,8.5);let t=_v(n,e,2.16,-15.77);jo(n,-1,-29,36,14),jo(n,-29,-25,18,11),jo(n,-24,9,25,11),jo(n,27,11,21,17),jo(n,27,-9,19,15),Gp(n,e),Kn(n,-36,3,-11,3,8),Kn(n,-10.45,3,-10.45,15,4),Kn(n,-8,3,5,3,4),Kn(n,5,3,10,5,2),Kn(n,10,5,10,16,4),Kn(n,16,3,36,3,6),Kn(n,16,3,16,18,5),Kn(n,-5.3,-8.7,1,-8.7,2),Kn(n,1,-8.7,5,-12.6,2),Kn(n,-6,-20,10,-20,5),e.userData.pads=[];for(let[i,s,r]of[[-6.5,5.4,-.55],[-3.15,6.05,1.98],[1.1,5.4,-.45],[4.9,7.55,-2.3],[-.45,9.4,.64],[7.3,12.3,2.7],[2.62,12,.44],[-4.8,12,-2.75],[-1.92,15.4,1.5],[5.37,15.66,-.72]]){let o=.88+at()*.23;vv(n,i,s,o,r),e.userData.pads.push([i,s,4.35*o,2.45*o,r])}for(let[i,s]of[[-19.7,-4.7],[-19.7,-3.35],[-21,-5.21],[-7.1,-8],[-5.61,-7.3],[-3.8,-13.62],[6.5,-12.1],[-2,-17]]){n.box(i,.59,s,1.6,1.18,1.2,16758832);for(let r of Ft)n.box(i+.5*r,.59,s,.1,1.21,1.26,Mn)}for(let[i,s,r]of[[-30,-15,1.32],[-26,-6,.95],[-16,-20,1.1],[-6.5,-17,1.24],[-3,-16,.87],[10,-17,1.25],[19,-21,.86],[23,-18,1.28],[29,-20,.94],[27,15,.86],[-26.5,14.9,.79],[-20.8,14.8,.93],[-12,12,.84],[18,13,1],[12,19,1]]){let o=s>7&&i>0?r*.51:r;Hs(n,i,0,s,o),e.userData.pads.push([i,s,5.7*o,5.7*o])}return Ac(n,17,-26,6,4.4,7,16769452,qs),t}function Ac(n,e,t,i,s,r,o,a){n.box(e,s/2,t,i,s,r,o),Zp(n,e,s,t,i+.33,2.28,r+.42,a,o);for(let l of Ft)ta(n,e+l*i*.29,s*.625,t+r*.5);for(let l of Ft)n.box(e+i*.5*l,s/2,t+r*.5,.26,s,.26,It);n.box(e,1.53,t+r*.5,1.38,3.06,.23,Mn),n.box(e+i*.28,s+.6,t-.8,.81,3.9,.8,Eu)}function Mv(n,e){let t=["SALOON","HOTEL","POST OFFICE","BANK","GENERAL STORE","STABLES"];for(let i=0;i<6;i++){let s=(i-2.7)*9.27,r=-11.1-at()*1.3,o=[6,9,5.4,8.5,7,5.7][i],a=[12012334,15252343,3700072,10114360,14591570,6848122][i];n.box(s,o*.5,r-4,8.15,o,8,a),n.box(s,o,r,8.45,2.83,.47,a),n.box(s,o+1.5,r,8.87,.29,.88,It);for(let l of Ft)n.box(s+3.87*l,o*.5,r,.25,o+2.5,.31,It),n.box(s+3.36*l,1.75,r+2.03,.21,3.5,.21,It),ta(n,s+2.39*l,1.96,r,1.92,1.92),o>=7&&ta(n,s+2.39*l,5.79,r,1.47,1.88);n.box(s,1.52,r,1.55,3.04,.21,Mn),n.box(s,3.67,r+.97,8.74,.25,2.88,Wi,0,.14),n.box(s,.22,r+1.11,8.96,.39,2.66,yn),si(e,s,o+.18,r+.26,7.39,1.83,t[i]),Ac(n,s,-29,7+at(),4+at()*3,7,16767124,Wi),i%2===0&&Hs(n,s+4.12,0,-7,.86)}for(let i of[-22,-13,-4,5,14,23])Ac(n,i,22,6.46,4+at()*3,8,14923128,qs),Hs(n,i+4,0,17,1),Kn(n,i-4,9,i+4,9,3);n.box(-4.6,6,-33,4,12,4,It),n.tube(-4.6,16,-33,0,3.73,8,Wi,4,0,0,.785);for(let i of[-5.9,.6,6,24])n.tube(i,2.1,-7,.09,.143,4.2,Xi),n.windows.tube(i,4.29,-7,.32,.19,.7,16761937,6),n.tube(i,4.83,-7,0,.45,.43,Xi,6)}function bv(n,e){for(let t=0;t<4;t++){let i=-22+t*9.13;n.box(i,3.42,-17.9,9,6.84,16,10767410),Zp(n,i,6.84,-17.9,9,2.6,16,Wi,10110508);for(let s=-1;s<=1;s++)ta(n,i+s*2.69,4,-9.85,1.74,3.92,14920311);if(n.box(i,6.78,-9.82,9,.39,.42,14920311),t>0){let s=13.6+2.26*t;n.tube(i,s/2,-21,1.23,1.87,s,9520689,13),n.tube(i,s,-21,1.41,1.41,.73,gv,13);for(let r=0;r<3;r++)n.tube(i,s-1-r*.72,-21,1.32,1.35,.31,14858124,13)}}n.box(-7,2.94,-8.64,8.4,5.89,4,7946545),n.box(-7,2,-6.56,5.1,4,.35,ea),si(e,-7,5.3,-6.59,8,1.49,"IRON CREEK WORKS");for(let t=0;t<24;t++)Yp(n,-19.6+t%6*1.41,t>=12?1.39:0,-7.24-Math.floor(t%12/6)*1.5,1.38);for(let t=0;t<3;t++)Au(n,11+t*5.1,-27,11);for(let t=0;t<6;t++)n.tube(3+t%3*2.13,1+t%2,-6-Math.floor(t/3)*2.13,.82,1,3,Cu,12);for(let t=0;t<3;t++)Ac(n,t*9-17,22,7,4.41,9,yn,Wi);Kn(n,-26,5,10,5,13)}function Sv(n,e){for(let t=0;t<91;t++){let i=-34+at()*68,s=-16-at()*17,r=2.7+(-s-16)*1.34+Math.cos(i*.31)*2;n.ball(i,r*.18,s,4+at()*6,r*.72,4+at()*6,Gr([8939098,10315857,12287323,12161902,5719868]),at()*Gi)}for(let t of Ft)for(let i of Ft){n.beam(-8+t*4.8,0,-9+i*3.6,-8+t*1.45,15,-9+i*1.54,.61,Mn);for(let s=0;s<3;s++){let r=4.8-s*1.1,o=s*4.83,a=3.65-s*.67;n.beam(-8+r*t,o,-9+i*a,-8-(r-1.1)*t,o+4.83,-9+i*(a-.67),.35,yn),n.beam(-8+r*t,o,-9+i*a,-8-r*t,o,-9+i*a,.37,Mn)}}n.box(-8,14.84,-9,5.53,.43,5.6,yn),n.tube(-8,16.7,-9,2.37,2.37,1.38,Xi,16,Gi/2),n.tube(-8,16.7,-9,1.86,1.86,1.41,Xp,16,Gi/2),n.beam(-6.68,18.64,-8.29,7,1.9,-8.29,.15,ea),n.box(4.1,2.86,-12.25,7,5.72,6,Mn),n.box(4.1,2.3,-9.11,5.58,4.6,.25,1579284),si(e,4.1,5.45,-9.06,6.86,1.37,"BLACKRIDGE");for(let t=0;t<78;t++)n.ball(-19+at()*9,1.88*at(),-7.65-at()*4.85,1.14,1.23,1.26,Gr([3683638,2698027,4866369]),at()*Gi);for(let t=0;t<11;t++)Hs(n,-29+4.9*t,0,19+at()*12,.72+at()*.38,!0);for(let t of[1,4,7]){n.box(t,1.03,-5.45,2.38,1.47,1.74,Xi);for(let i of Ft)n.tube(t+i*.75,.45,-5.45,.43,.43,2,ea,8,Gi/2);n.ball(t,1.7,-5.45,1.27,.61,1,ea)}}function Jp(n,e){let t=new Ct,i=new Ct,s=new $t,r=$e[e];t.windows=new Ct,s.position.set(r.x,-.431,r.z),s.rotation.y=r.yaw,n.add(s);let o=e===2?9925715:13606750;i.box(0,-.05,-5.18,49,.14,8.47,o);for(let h of Ft){i.box(13,.015,h*17,4.24,.075,31.16,14661495);for(let u of Ft)i.box(13+u*.9,.062,h*17,.38,.026,31.15,11766101)}for(let h=0;h<12;h++)t.box(11.06+h*.35,.258,0,.316,.122,1.08,yn);for(let h of Ft)t.box(13,.241,h*1.32,4.3,.11,1.04,yn);for(let h=0;h<90;h++)t.box(-19+h*.314,.82,-4.14,.298,.163,3.95,Gr([yn,12420432,12156999,12290397]));t.box(-21.8,.55,-3.67,5.4,.7,3.07,yn),t.box(-5,.57,-2.48,28.4,.37,.22,Mn);for(let h=-19;h<10;h+=2)t.box(h,.37,-2.45,.23,.88,.24,Mn);Vp(s,16.16,-5.41,at).userData.keepWhole=!0;let a=[yv,Mv,Sv,bv][e](t,s);for(let h=0;h<48;h++){let u=h*2.4,f=33+at()*6,d=Math.sin(u)*f,g=Math.cos(u)*f;if(Math.abs(g)>5.6&&at()>.37){let x=.84+at()*.74;Hs(t,d,0,g,g>0?Math.min(x,g*.03):x,e===2)}}for(let h=0;h<1900;h++){let u=at()*68-34,f=at()*55-24;if(!(Math.abs(u-13)<2.72||Math.abs(f)<1.87)){if(f<0&&f>-8.8)i.ball(u,.041,f,.11+at()*.31,.042,.1+at()*.21,Gr([12027465,15976316,12553046]),at()*Gi);else if(at()<.81&&(nu(i,u,0,f,.2+at()*.72),at()<.098))for(let d=0;d<4;d++)i.ball(u+at()*.61,.26+at()*.18,f+at()*.43,.094,.073,.114,Gr([It,16765731,15496735]))}}if(e===0||e===1){for(let f of Ft){let d=2.17+f*2.76;t.box(d,2.07,-4.67,.176,4.14,.176,Mn),t.tube(d,4.22,-4.67,.035,.18,.23,Xp,6),t.beam(d,2.09,-4.67,d-f*.82,3,-4.67,.116,yn)}t.box(2.17,3.49,-4.67,5.53,1.16,.2,yn),t.box(2.17,4.14,-4.67,6.22,.17,.62,Wi),si(s,2.17,3.49,-4.67+.112,5.31,1.065,r.name.toUpperCase(),"#1e473d","#fff0bc")}lp(t,new Ct,s),fc(t,s),t.windows.finish(s,!1,!1,cu),t.finish(s),i.finish(s,!1),Gd(s,e);let l=new Ct;for(let h of Ft){let u=-16.5+h*2.18;l.box(u,2.53,-4.17,.17,3.37,.17,Mn),l.beam(u,2.9,-4.17,u,3.92,-2.29,.138,yn),l.box(u,2.51,-2.48,.17,3.31,.17,Mn)}for(let h=0;h<11;h++){let u=-19+h*.5;l.box(u,4.21,-3.33,.498,.18,3.31,h%2?16501364:10432802,0,.13),l.box(u,3.87,-1.72,.493,.34,.123,h%2?16501364:12205346)}for(let h=0;h<5;h++)Yp(l,-18.08+h%3*1.15,h<3?.91:1.94,-3.37,1.03);let c=l.finish(s);return c.position.x=-5.35,c.visible=!1,{group:s,fan:a,warehouse:c}}function Kp(n){let s=new Float32Array(84240);n.updateMatrixWorld(!0),n.traverse(l=>{if(!l.isMesh||l.material.transparent||l.material.isShaderMaterial)return;let c=l.matrixWorld.elements,h=l.geometry.attributes.position.array;for(let u=0;u<h.length;u+=3){let f=c[5]*h[u+1]+c[13];if(f<1.5||f>34)continue;let d=Math.floor((c[0]*h[u]+c[8]*h[u+2]+c[12]+243)/1.5),g=Math.floor((c[2]*h[u]+c[10]*h[u+2]+c[14]+310)/1.5);if(d<0||d>=324||g<0||g>=260)continue;let x=d+g*324;s[x]=Math.max(s[x],f)}});let r=600,o=new Float32Array(r),a=new Float32Array(r);for(let l=0;l<r;l++){let c=yt*l/r,h=Yt(c-.5),u=zt(h,13.89,36.89),f=0;for(let d=-12;d<=12;d+=1.4){let g=Yt(c+d);for(let x=.14;x<=1.06;x+=.028){let m=Math.floor((g.x+(u.x-g.x)*x+243)/1.5),p=Math.floor((g.z+(u.z-g.z)*x+310)/1.5),v=s[m+p*324];v>0&&(f=Math.max(f,.74+(v-.21)/x))}}o[l]=Wt(Math.atan2(f-3.44,41.68),.192,.495)}for(let l=0;l<r;l++){let c=0;for(let f=-18;f<=18;f++){let d=Wt(1-(Math.abs(f)-3)/15,0,1);c=Math.max(c,(o[(l+r+f)%r]-.192)*d*d*(3-2*d))}let h=yt*Math.min(l,r-l)/r,u=Wt((h-2)/20,0,1);a[l]=.192+c*u*u*(3-2*u)}return l=>{let c=l/yt*r,h=Math.floor(c),u=c-h;return a[h%r]*(1-u)+a[(h+1)%r]*u}}var{smoothstep:Cc,lerp:$p}=Be;function jp(n,e){let t=new Fn(new C(0,0,1),2e3),i=new Fn(new C(0,-1,0),.49),s=[t,i],r=[],o=new C;return e.localClippingEnabled=!0,n.traverse(a=>{(a.isSprite||a.userData.keepWhole)&&r.push(a),!a.parent?.userData.keepWhole&&(!a.isMesh||a.material.transparent||a.material.isShaderMaterial||a.geometry.type==="PlaneGeometry"||(a.material.clippingPlanes=s,a.material.clipIntersection=!0))}),(a,l,c)=>{let{dist:h,tilt:u,yaw:f}=a;if(!c||h>=24||u>=.99){if(t.constant!==2e3){t.constant=2e3;for(let T of r)T.visible=!0}return}let d=f-l.yaw,g=Math.sin(d),x=Math.cos(d),m=g*Cc(Math.abs(g),.24,.82),p=l.dx*m-l.dz*x,v=l.dz*m+l.dx*x,y=1.86*Math.abs(x)+4.6*Math.abs(m),_=$p(y,h*1.72,Math.max(Cc(h,15.5,24),Cc(u,.54,.99)));t.normal.set(-p,0,-v),t.constant=l.x*p+l.z*v+_,t.normalize();for(let T of r)T.visible=t.distanceToPoint(T.getWorldPosition(o))>=0}}function Qp(n,e){return e?$p(13.65,10.65,Cc(n,.57,1.65)):15}function em(n,e,t){if(n>=1.56)return 0;let i=1/((n<1?.424475:.32492)*.926),s=i/n,r=Math.sin(e),o=Math.cos(e),a=Math.sin(t),l=Math.cos(t),c=f=>4.15*Math.abs(r*l+o*f)+1.37*Math.abs(o*l-r*f),h=4.15*Math.abs(r)+1.37*Math.abs(o),u=f=>h*Math.abs(l-f*a)+Math.max(2.9*(a+f*l),-1.91*(a+f*l));return Math.max(2.9*a+Math.max(c(s),c(-s)),u(i),u(-i))}var na=9850922,Wr=15969596,Ys=3815221,Ru=7427386,tm=13075265,{smoothstep:ia,lerp:Xr}=Be,wv=[-2.92,-9.08,-15.24],nm=-3.09,Rc=-5.07;function Tv(n,e,t){let i=new Ct;n.box(t,3.78,-6.19,.31,6.28,.32,na),n.box(t,1.45,-6.19,.5,1.52,.49,Ys),n.box(t,6.87,-2.92,.29,.32,7.09,na),n.box(t,6.64,-2.92,.23,.15,7.16,Ys),n.beam(t,4.22,-6.19,t,6.77,-4.45,.22,tm),n.box(t,7.45,-6.19,.23,1.21,.23,na),n.box(t,8.02,-6.19,.27,.12,.27,Wr),n.beam(t,7.96,-6.19,t,7.01,.34,.055,Ys),n.tube(t,6.9,.36,.25,.25,.38,Ys,10,0,Math.PI/2),n.tube(t,6.9,.36,.14,.14,.44,Wr,10,0,Math.PI/2);for(let l of[-1,1])n.beam(t,2.77,-6.19,t+l*1.32,.97,-6.19,.15,na),n.box(t,6.89,-2.98+3.38*l,.36,.38,.21,Wr);n.tube(t,2.58,-5.93,.35,.35,.46,Ys,10,0,Math.PI/2),n.tube(t,2.58,-5.93,.21,.21,.51,Wr,10,0,Math.PI/2),i.box(0,0,0,.49,.32,.56,Wr),i.tube(0,-.19,0,.19,.19,.31,Ys,10,0,Math.PI/2);let s=i.finish(e);i.box(0,.5,0,.063,1,.063,Ru);let r=i.finish(e,!1);i.tube(0,0,0,.14,.14,.31,Wr,7),i.box(0,-.16,0,.14,.12,.19,Ys);let o=i.finish(e);for(let l=-2;l<=2;l++)i.box(l*1.2,.02,0,.29,.09,1.93,tm);for(let l of[-1,1]){i.box(0,0,l*.87,5.31,.086,.14,na);for(let c of[-1,1])i.beam(l*2.43,.06,c*.88,l*2.43,1.89,c*.88,.059,Ru),i.beam(l*2.43,1.89,c*.88,0,2.46,0,.057,Ru)}let a=i.finish(e);return{x:t,trolley:s,line:r,hook:o,sling:a}}function im(n,e){let t=$e.map(c=>{let h=wu(c.goods.toLowerCase()),u=new un(h.geometry,h.material,48);return u.castShadow=u.receiveShadow=!0,n.add(u),u}),i=e.map(({group:c},h)=>{let u=new Ct,f=$e[h],d=wv.map(g=>{let x=Yt(f.s+g),m=x.x-f.x,p=x.z-f.z,v=x.yaw-f.yaw;return{...Tv(u,c,g),rx:m*f.dx+p*f.dz,rz:p*f.dx-m*f.dz,angle:Math.atan2(Math.sin(v),Math.cos(v))}});return u.finish(c),c.updateMatrixWorld(!0),d}),s=new Qe,r=new Qe;function o(c,h,u,f,d,g,x,m){let p=t[c];r.makeRotationY(m).setPosition(d,g-1.23,x);for(let v=u;v<f;v++)s.makeTranslation(v*1.34-2.01,0,0).premultiply(r).premultiply(a),p.setColorAt(p.count,Su[h*4+v]),p.setMatrixAt(p.count++,s)}let a,l;return c=>{let h=c.phase==="loading",u=c.phase==="unloading",f=h?c.stop:u?c.buyer:-1,d=[...c.stock.map(Math.floor),...c.received.map(Math.ceil)].join(".");if(f<0&&l===d)return!1;l=f<0?d:"";for(let g of t)g.count=0;for(let g=0;g<4;g++){a=e[g].group.matrixWorld;let x=h&&g===f?c.batch:0,m=Math.floor(c.stock[g])+x;for(let p=0;p<3;p++){let{x:v,rx:y,rz:_,angle:T,trolley:w,line:A,hook:R,sling:M}=i[g][p],b=Wt(c.batch-p*4,0,4),P=f===g&&b>0,L=Wt(m-p*4,0,4);o(g,p,h&&P?b:0,L,v,.91,Rc,0),u&&P||o(c.sentBy[g],p,0,Wt(Math.ceil(c.received[g])-p*4,0,4),v,.91,nm,0);let U=v,F=Rc,z=5.88;if(M.visible=P,P){let k=h?p:Math.ceil(c.batch/4)-1-p,te=Wt((c.progress-k*.104)/(1-(Math.ceil(c.batch/4)-1)*.104),0,1),V=ia(te,0,.105)*(1-ia(te,.895,1)),re=ia(te,.29,.71),fe=h?re:1-re,ve=ia(te,.09,.34)*(1-ia(te,.66,.91)),J=Xr(v,y,fe),ce=Xr(h?Rc:nm,_,fe),ze=T*fe,Ve=Xr(.91,1.706,fe)+2.11*ve;o(c.stop,p,0,b,J,Ve,ce,ze);let Z=(b-4)*.67,ee=J+Z*Math.cos(ze),xe=ce-Z*Math.sin(ze);U=Xr(v,ee,V),F=Xr(Rc,xe,V),M.position.set(ee,Ve,xe),M.rotation.y=ze,M.scale.set(b/4,V,1),M.visible=V>.01,z=Xr(5.88,Ve+2.48,V)}R.position.set(U,z,F),A.position.copy(R.position),A.scale.y=6.38-z,w.position.set(v,6.46,F),U!==v?(A.position.x=U,A.rotation.z=Math.atan2(U-v,A.scale.y),A.scale.y=Math.hypot(U-v,A.scale.y)):A.rotation.z=0}}for(let g of t)g.visible=g.count>0,g.visible&&(g.instanceMatrix.needsUpdate=!0,g.instanceColor.needsUpdate=!0,g.computeBoundingSphere());return!0}}function Ev(){return new jt({uniforms:au(),transparent:!0,depthWrite:!1,vertexShader:`
      attribute vec4 mist;
      varying vec3 local,vNormalWorld,eye;
      varying vec4 fade;
      void main(){
        vec4 p=instanceMatrix*vec4(position,1.);
        mat3 basis=mat3(instanceMatrix);
        vNormalWorld=mat3(normalize(basis[0]),normalize(basis[1]),normalize(basis[2]))*normal;
        local=position;
        eye=cameraPosition-p.xyz;
        fade=mist;
        fade.x*=smoothstep(mist.w,mist.w+.12,p.y);
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,fragmentShader:`
      uniform sampler2D millMap;
      uniform vec3 skyLight,hazeLight;
      uniform float crewLight;
      varying vec3 local,vNormalWorld,eye;
      varying vec4 fade;
      void main(){
        vec3 n=normalize(vNormalWorld);
        vec2 uv=local.xy+local.z*vec2(.26,.58);
        vec4 cloud=texture2D(millMap,.39*uv+fade.z);
        float flock=.64*cloud.r+.36*cloud.b;
        float depth=clamp(dot(n,normalize(eye))+.62*(flock-.54),0.,1.);
        float alpha=fade.x*smoothstep(.04,.98,depth)*(.42+.97*flock);
        float top=.54+.4*n.y+.14*n.x;
        vec3 vapor=mix(vec3(.91,.914,.932),vec3(.131,.103,.09),fade.y);
        vec3 sky=mix(hazeLight,skyLight,.29);
        vec3 light=mix(sky,vec3(dot(sky,vec3(.24,.62,.14))),.36+.35*crewLight)*(.73+.47*top)+vec3(.086,.064,.038)*crewLight;
        gl_FragColor=vec4(vapor*light*(.85+.27*flock),alpha);
        #include <colorspace_fragment>
      }`})}var Av=Math.PI*2;function sm(n,e){let t=new Cn(1,1),i=At(93012),s=138,r=new un(t,Ev(),s),o=new Ui(new Float32Array(4*s),4).setUsage(vn);t.setAttribute("mist",o),r.instanceMatrix.setUsage(vn),r.name="Engine exhaust",n.add(r);let a=e.cars[0],l=new Et,c=new C,h=new C,u=new C,f=new C(0,1,0),d=new C;a.updateMatrixWorld(!0);let g=(y,_,T,w=0)=>{let A=y.clone().applyMatrix4(a.matrixWorld),R=Array.from({length:_},(M,b)=>({origin:A.clone(),v:new C,out:new C,age:T*b/_,factor:.82+.39*i(),phase:Av*i(),seed:i()*3,weight:y===e.stack.position?.21:0,power:0}));return{side:w,port:y,life:T,last:A,parts:R}},x=g(e.stack.position,78,2.16),m=g(e.whistle.position,28,.72),p=[x,m,...[-1,1].flatMap(y=>[1.927,2.431].map(_=>g(new C(_,.666,1.206*y),8,.63,y)))];function v(y,_,T,w){a.updateWorldMatrix(!0,!1),r.count=0;for(let A of p){let{port:R,last:M,life:b,side:P,parts:L}=A;c.copy(R).applyMatrix4(a.matrixWorld),y>0&&h.subVectors(c,M).multiplyScalar(1/y),u.set(0,0,P).applyQuaternion(a.quaternion);for(let U of L){if(U.age+=y,U.age>=b){U.age%=b,U.origin.lerpVectors(M,c,1-U.age/y),U.v.copy(h),U.out.copy(u),U.power=Math.min(_/18.75,1);let ce=(T-U.age*_)/.756,ze=.5+.5*Math.cos(ce*4);if(P){let Ve=-ce+P*Math.PI/4,Z=.5+.5*Math.cos(Ve)*(R.x>2?-1:1);U.weight=Be.smoothstep(_,.06,.91)*(1-Be.smoothstep(_,6,12))*(.39+.55*Z)}else A===m?U.weight=w?.56:0:U.weight=.21+.43*U.power+.39*ze*Be.smoothstep(_,.18,5)}if(!U.weight)continue;let F=U.age/b,z=U.age,k=U.phase,te=Math.sin(k+F*2.8),V=Math.cos(k+F*3.8),re=P?.075:.16;l.position.copy(U.origin).addScaledVector(U.v,re*(1-Math.exp(-z/re)));let fe,ve,J=0;P?(l.position.addScaledVector(U.out,(1-Math.exp(-z*5))*.83),l.position.y+=.23*F-.39*(1-Math.exp(-z*13)),l.position.x+=te*F*.27,fe=(.058+.51*F**.73)*U.factor,ve=U.weight*(1-F)**1.65):A===m?(l.position.y+=5.6*z,l.position.x+=(.32*te-1.77)*F*F,l.position.z+=.45*V*F*F,fe=(.109+.64*F)*U.factor,ve=U.weight*(1-F**1.43)):(l.position.y+=3.04*z+(.64+.4*te)*F+.66*U.power*(1-Math.exp(-z*6)),l.position.x+=1.52*te*F-5.4*F*F,l.position.z+=1.74*V*F,fe=(.215+1.08*(1-Math.exp(-z*1.94))+.87*F)*U.factor,ve=U.weight*(1-F**1.22),J=(.56+.26*U.power+.16*Math.sin(k))*(1-Be.smoothstep(z,.045,1.04))),A===m?(d.copy(U.v).multiplyScalar(Math.exp(-z/re)-1),d.x-=3.54*F/b,d.y+=5.6,l.scale.set(fe,fe*.86+d.length()*b/L.length,fe),l.quaternion.setFromUnitVectors(f,d.normalize()),l.rotateY(k+F)):(l.scale.set(fe,fe*(P?.68:1.14),fe),l.rotation.set(k+F,2*k,F*1.76)),l.updateMatrix(),o.setXYZW(r.count,ve,J,U.seed+.19*F,P?.012:R.y-.041),r.setMatrixAt(r.count++,l.matrix)}M.copy(c)}o.needsUpdate=r.instanceMatrix.needsUpdate=!0,r.computeBoundingSphere()}return{step:v,cloud:r}}var Cv=Math.PI*2,Rv=(n,e)=>Math.atan2(Math.sin(e-n),Math.cos(e-n));function Iv(){let n=new C,e=new C,t,i,s,r,o;return({camera:a,sun:l,freight:c,train:h,coupling:u,sites:f,yardChanged:d},g)=>{let x=h.fittings.bell.rotation.z,m=f[0].fan.rotation.z;return!g&&!d&&t===c.miles&&i===x&&s===u&&r===c.upgrades&&n.distanceToSquared(a.position)<25e-6&&e.distanceToSquared(l.position)<25e-6&&Math.abs(m-o)*3.07<2*(l.shadow.camera.right-l.shadow.camera.left)/l.shadow.mapSize.x?!1:(n.copy(a.position),e.copy(l.position),t=c.miles,i=x,s=u,r=c.upgrades,o=m,!0)}}function Pv(n,e){let o=new Cn(1,2),a=At(9842),l=new Ui(new Float32Array(10),1).setUsage(vn);o.setAttribute("vaporAlpha",l);let c=new Ht({color:8484199,transparent:!0,depthWrite:!1});c.onBeforeCompile=x=>{x.vertexShader=`attribute float vaporAlpha; varying float vFade;
`+x.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vFade=vaporAlpha;`),x.fragmentShader=`varying float vFade;
`+x.fragmentShader.replace("#include <opaque_fragment>",`diffuseColor.a*=vFade*smoothstep(.1,.99,dot(normal,normalize(vViewPosition)));
#include <opaque_fragment>`)};let h=new un(o,c,10),u=new Et;h.instanceMatrix.setUsage(vn),n.add(h);let f=e.getWorldPosition(new C),d=f.clone(),g=Array.from({length:10},(x,m)=>({age:m*4/10,base:f.clone(),factor:.76+a()*.6,shift:a()-.5,angle:a()*Cv}));return x=>{e.getWorldPosition(d),h.count=0;for(let m of g){let{factor:p,angle:v,shift:y,base:_}=m;m.age+=x,m.age>=4&&(m.age%=4,_.lerpVectors(f,d,1-m.age/Math.max(1e-5,x)));let T=m.age/4;u.position.copy(_),u.position.x-=1.53*(T*T*6.5+y*T*2.4),u.position.z+=(Math.sin(v+T*4)+y)*T*1.7*1.53,u.position.y+=(T*6.43+T*y*2.6)*1.53,u.scale.setScalar((.26+Math.pow(T,.77)*1.86)*p*1.53),u.scale.y*=1.07,u.rotation.set(v+T,v-2*T,T),u.updateMatrix(),l.setX(h.count,.65*(1-T**1.33)),h.setMatrixAt(h.count++,u.matrix)}f.copy(d),h.visible=h.count>0,h.visible&&(l.needsUpdate=h.instanceMatrix.needsUpdate=!0,h.computeBoundingSphere())}}var Ic=class{constructor(e,t){this.canvas=e,this.freight=t;let i=this.renderer=new lc({canvas:e,antialias:!0,powerPreference:"high-performance",alpha:!1});i.setClearColor(16243893),i.shadowMap.enabled=!0,i.shadowMap.type=hl,i.shadowMap.autoUpdate=!1,this.shadowDirty=Iv();let s=this.scene=new Mo;s.fog=new yo(15785674,.00385),this.dome=qd(s);let r=this.sun=new Tr(16770744,2.53);r.castShadow=!0,r.shadow.mapSize.set(2048,2048),Object.assign(r.shadow.camera,{left:-43,right:43,bottom:-43,top:43,near:2,far:226}),r.shadow.normalBias=.034,r.shadow.bias=-32e-5;let o=new Tr(16772570,.81);o.position.set(-26,38,57);let a=new Co(13165567,12629959,1.13);s.add(r,r.target,o,a),tp(s,a),this.camera=new rn(36,1,.33,900),this.view={x:0,z:0,y:0,dist:47,yaw:0,tilt:.51,fit:0},this.dest={...this.view},this.following=!0,this.scenic=!1,this.riding=!1,this.orbit=.43,this.time=0,this.keys=new Set,this.coupling=t.caboose?1:0,this.surface=jd(s),Qd(s);let l=this.sites=$e.map((c,h)=>Jp(s,h));this.sightline=jp(s,i),this.yard=im(s,l),this.clearance=Kp(s),this.train=Bp(),Hd(this.train.cars),s.add(...this.train.cars,this.train.gear.group),this.illuminate=cp(s,l,this.train,r,o,a,this.dome),this.moveCars(),this.exhaust=sm(s,this.train),this.jetTime=0,this.fumes=[1,2,3].map(c=>{let h=new Et;return h.position.set(-22+c*9.13,14.1+2.26*c,-21),l[3].group.add(h),Pv(s,h)}),this.resize(!0),this.cameraTarget(1),Object.assign(this.view,this.dest),this.input(),window.addEventListener("resize",()=>this.resize())}resize(e=!1){let t=innerWidth,i=innerHeight;this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(24e5/(t*i)))),this.renderer.setSize(t,i,!1),this.camera.aspect=t/i,this.camera.fov=t/i<1?46:36,this.camera.updateProjectionMatrix(),this.riding?this.ride():(e||this.following)&&(this.view.fit=0,this.view.dist=this.dest.dist=t/i<1?Math.min(68,33*i/t):47)}blow(){this.jetTime=1.1,this.train.fittings.blow()}ring(e=!1){this.train.fittings.ring(e)}get tail(){return this.freight.capacity===12?21.4:15.24}moveCars(){let e=this.train,t=this.freight;e.cars.forEach((s,r)=>{if(r===5&&!t.caboose)return;let o=e.place(r,t.s+[zo,2.39,-2.92,-9.08,-15.24,-this.tail-6*(1-this.coupling)**2][r]);r===0&&(this.loco=o)});let i=t.phase==="loading"||t.phase==="unloading";e.update(this.time,t.miles,t.batch?t.origin.goods.toLowerCase():null,i?0:t.amount,t.upgrades,t.caboose),this.yardChanged=this.yard(t)}visit(e){let t=$e[e],i=zt(t,0,-6.2);this.following=!1,this.scenic=!1,this.riding=!1,Object.assign(this.dest,{x:i.x,z:i.z,y:2.8,yaw:t.yaw+.42,tilt:.56,dist:this.camera.aspect<1?72:[56,56,63,66][e]})}panTo(e,t){this.following&&this.view.fit>.01&&(this.view.dist+=this.view.fit,this.view.fit=0,this.dest.dist=this.view.dist),this.following=!1,this.scenic=!1,this.riding=!1,Object.assign(this.dest,{x:e,z:t,y:Math.max(xi(e,t),0)+1.2})}track(e=!0){this.following=!0,this.scenic=!1,this.riding=!1,e&&(this.orbit=.43,this.dest.tilt=.51,this.dest.dist=this.camera.aspect<1?Math.min(68,33/this.camera.aspect):47)}panorama(){this.following=!0,this.scenic=!0,this.riding=!1,this.orbit=.34,this.guided=!0,this.dest.tilt=.192,this.dest.dist=this.camera.aspect<1?Math.min(73,31/this.camera.aspect):42.5}ride(){this.freight.caboose&&(this.following=!0,this.riding=!0,this.scenic=!1,this.orbit=this.camera.aspect<1?-1.25:-1.08,this.dest.tilt=.209,this.dest.dist=this.camera.aspect<1?38:25.2)}cameraTarget(e){let t=this.dest;this.scenic&&this.guided&&(t.tilt=this.clearance(this.freight.s));let i=this.following&&!this.riding&&!this.scenic,s=Qp(this.camera.aspect,i);t.dist=Wt(t.dist,s,168),t.tilt=Wt(t.tilt,.154,1.495);let r=i?1-Be.smoothstep(t.dist,15,36):0,o=i?1-Be.smoothstep(t.dist,10.65,15):0,a=0;if(this.riding){let x=this.camera.aspect<1,m=Be.lerp;a=1-Be.smoothstep(t.dist,15,x?38:25.2);let p=Yt(this.freight.s-this.tail),v=zt(p,m(9.75,x?1.39:3.78,a),m(x?-2.36:-3.45,x?-.52:-1.47,a));t.x=v.x,t.z=v.z,t.y=1.49+.44*a,t.yaw=p.yaw+this.orbit}else if(this.following){let x=1-Be.smoothstep(this.camera.aspect,.95,1.56),m=Be.lerp(-(this.freight.capacity===12?2.85:.5)-this.coupling*3,zo+Be.lerp(.58-.42*o,.267,x),r),p=Yt(this.freight.s+m),v=zt(p,0,-2.4*(1-r));t.x=v.x,t.z=v.z,t.y=this.scenic?3.44:1.2+.64*r-.06*o-.35*x*r,t.yaw=p.yaw+this.orbit}t.x=Wt(t.x,-236,233),t.z=Wt(t.z,-315,85);let l=this.view,c=this.freight.capacity===12,h=this.camera.aspect<1,u=this.following&&!this.riding?(c?h?1.29:1.102:1)+this.coupling*(h?.24:.084):1;for(let x of["x","y","z"])l[x]+=(t[x]-l[x])*e;l.tilt+=(Wt(t.tilt-.188*r+.088*a,.154,1.495)-l.tilt)*e;let f=h?a*Wt(7.1/this.camera.aspect-14.3,1.2,5):0,d=o*1.72*Be.smoothstep(Math.abs(Math.sin(this.orbit)),.33,1);l.dist+=(t.dist*Be.lerp(u,1,r)+f+d-l.dist)*e,l.yaw+=Rv(l.yaw,t.yaw)*e;let g=i?Math.max(0,em(this.camera.aspect,l.yaw-this.loco.yaw,l.tilt)-s):0;l.fit+=(g*(1-Be.smoothstep(t.dist,s,49))-l.fit)*e}pan(e,t){let i=this.dest,s=Math.sin(i.yaw),r=Math.cos(i.yaw),o=i.dist*.67/innerHeight,a=i.x+o*(s*t+r*e),l=i.z+o*(r*t-s*e);this.panTo(a,l)}turn(e,t){(e||t)&&(this.guided=!1),this.following?this.orbit+=e:this.dest.yaw+=e,this.dest.tilt+=t}input(){let e=this.canvas,t=new Map,i=()=>{let[s,r]=t.values();return Math.max(3,Math.hypot(s.x-r.x,s.y-r.y))};e.oncontextmenu=s=>s.preventDefault(),e.onpointerdown=s=>{e.setPointerCapture(s.pointerId),t.set(s.pointerId,{x:s.clientX,y:s.clientY,rotate:s.button===2||s.shiftKey})},e.onpointerup=e.onpointercancel=e.onlostpointercapture=s=>t.delete(s.pointerId),e.onpointermove=s=>{let r=t.get(s.pointerId);if(!r)return;let o=s.clientX-r.x,a=s.clientY-r.y,l=t.size===2?i():0;r.x=s.clientX,r.y=s.clientY,l?(this.dest.dist*=l/i(),this.turn(-o*.003,a*.002)):r.rotate?this.turn(-o*.006,a*.004):(o||a)&&this.pan(-o,-a)},e.addEventListener("wheel",s=>{s.preventDefault(),this.guided=!1,this.dest.dist*=Math.exp(Wt(s.deltaY,-180,180)*.00116)},{passive:!1})}draw(e,t){this.time+=t,Tu.value=this.time,this.freight.caboose&&(this.coupling=Math.min(1,this.coupling+Math.min(t,e)*.83));let i=(...y)=>y.some(_=>this.keys.has(_))?1:0,s=i("KeyD","ArrowRight")-i("KeyA","ArrowLeft"),r=i("KeyS","ArrowDown")-i("KeyW","ArrowUp");(s||r)&&this.pan(s*innerHeight*e,r*innerHeight*e),this.turn((i("KeyQ")-i("KeyE"))*e*1.9,0);let o=this.loco,a=this.following&&!this.riding&&!this.scenic;if(this.moveCars(),a&&this.view.dist<15){let y=1-Be.smoothstep(this.view.dist,12.4,15);this.view.x+=(this.loco.x-o.x)*y,this.view.z+=(this.loco.z-o.z)*y}this.train.fittings.step(Math.min(e,t)),this.train.express.pump.step(Math.min(e,t),this.freight.speed),this.cameraTarget(1-Math.exp(-e*(this.following?Math.max(11,t/e*10):7)));let{x:l,y:c,z:h,yaw:u,tilt:f}=this.view,d=this.view.dist+this.view.fit,g=this.camera,x=d*Math.cos(f),m=this.riding?50:this.scenic?g.aspect<1?55:47:g.aspect<1?46:36;Math.abs(g.fov-m)>.005&&(g.fov+=(m-g.fov)*(1-Math.exp(-e*9)),Math.abs(g.fov-m)<.005&&(g.fov=m),g.updateProjectionMatrix()),g.position.set(l+Math.sin(u)*x,c+d*Math.sin(f),h+Math.cos(u)*x),g.position.y=Math.max(g.position.y,xi(g.position.x,g.position.z)+2.65);let p=Math.max(1,g.position.distanceTo(this.train.cars[0].position)-3.4),v=this.train.wheelDetail(.756*this.canvas.height*g.projectionMatrix.elements[5]/(2*p));g.lookAt(l,c,h),this.sightline(this.view,this.loco,a),this.illuminate(this.view,g,this.time,this.freight.hour),this.sites[0].fan.rotation.z=this.time*.54;for(let y of this.sites)y.warehouse.visible=!!(this.freight.upgrades&4);this.surface(this.time,g),this.exhaust.step(t,this.freight.speed,this.freight.miles,this.jetTime>0),this.jetTime=Math.max(0,this.jetTime-Math.min(t,e));for(let y of this.fumes)y(t);this.shadowDirty(this,v)&&(this.renderer.shadowMap.needsUpdate=!0),this.renderer.render(this.scene,g)}};var qi=540,Zs=290,Pc=Math.PI,ms=n=>270+n*1.1,gs=n=>145+(n+116)*.82,rm=["Sweetwater","Copper Bend","Blackridge","Iron Creek"];function bn(n,e,t,i,s=[]){n.beginPath(),n.strokeStyle=t,n.lineWidth=i,n.setLineDash(s),e.forEach(([r,o])=>n.lineTo(r,o)),n.stroke(),n.setLineDash([])}function Js(n,e,t,i,s){n.beginPath(),n.arc(e,t,i,0,2*Pc),n.fillStyle=s,n.fill()}var sa=class{constructor(e,t=!1){this.el=e,this.large=t,this.ctx=e.getContext("2d"),this.base=document.createElement("canvas"),this.base.width=e.width,this.base.height=e.height;let i=this.base.getContext("2d"),s=e.width/qi,r=At(206);i.scale(s,s),i.fillStyle="#efd79e",i.fillRect(0,0,qi,Zs);for(let l=0;l<18;l++){let c=r()*qi,h=r()*Zs;for(let u=0;u<4;u++)i.beginPath(),i.ellipse(c,h,48-u*8,27-u*5,Math.sin(l),0,Pc*2),i.strokeStyle="#94703532",i.stroke(),u===1&&(i.fillStyle="#957e4420",i.fill())}for(let l=0;l<Zs;l+=40)bn(i,[[0,l],[qi,l]],"#9d7b4230",1);for(let l=0;l<qi;l+=40)bn(i,[[l,0],[l,Zs]],"#9d7b4230",1);for(let l=0;l<19e3;l++)i.fillStyle=r()<.5?"#603f1a10":"#fffae320",i.fillRect(r()*qi,r()*Zs,1.2,1);let o=[];for(let l=-330;l<90;l++)o.push([ms(kn(l)),gs(l)]);bn(i,o,"#788966",13),bn(i,o,"#7ab2aa",11);let a=[];for(let l=0;l<yt+3;l+=3){let c=Yt(l);a.push([ms(c.x),gs(c.z)])}bn(i,a,"#594331",5.3),bn(i,a,"#f5e4bd",2,[6,6]),this.labels=this.base.cloneNode(!1),i=this.labels.getContext("2d"),i.scale(s,s),this.links=$e.map((l,c)=>{let h=$e[c+1]?.s??yt,u=[];for(let f=0;f<=90;f++){let d=Yt(l.s+(h-l.s)*f/90);u.push([ms(d.x),gs(d.z)])}return u});for(let l=0;l<4;l++){let c=$e[l],h=ms(c.x),u=gs(c.z);Js(i,h,u,13,"#ffeece"),Js(i,h,u,10,"#1f4938"),Js(i,h,u,4,"#ffdb80"),t&&(Js(i,h,u,11,"#1f4938"),i.font="600 16px Barlow",i.textAlign="center",i.fillStyle="#fff1ce",i.fillText(l+1,h,u+5)),i.font="600 "+(t?18:23)+"px Barlow",i.textAlign="center",i.lineWidth=5,i.lineJoin="round",i.strokeStyle="#f6dea8",i.fillStyle="#43321f";let f=h+(l===1?-1:0),d=u+[-20,32,30,32][l];i.strokeText(rm[l],f,d),i.fillText(rm[l],f,d)}i.font="800 16px Besley",i.fillStyle="#755832",i.fillText("N",506,24),bn(i,[[498,51],[506,31],[514,51],[506,45],[498,51]],"#6a5136",2),i.fillStyle="#745030",i.fill();for(let l=0;l<3;l++){let c=22+21*l,h=45-9*(l%2);bn(i,[[c-16,h],[c,h-19],[c+16,h]],"#8c653b99",2)}}select(e,t,i){let s=this.el.getBoundingClientRect(),r=(e.clientX-s.left)*qi/s.width,o=(e.clientY-s.top)*Zs/s.height,a=$e.findIndex(l=>Math.hypot((r-ms(l.x))*.58,o-gs(l.z))<44);a!==-1?t(a):i((r-270)/1.1,(o-145)/.82-116)}update(e,t,i){let s=this.ctx,r=this.el.width/qi;s.setTransform(1,0,0,1,0,0),s.drawImage(this.base,0,0),s.scale(r,r);for(let f=0;f<i.hops;f++){let d=this.links[(i.stop+f)%4];bn(s,d,"#853b1b",9),bn(s,d,"#feaf32",5.5),bn(s,d,"#ffecaf",2,[7,7])}for(let f=0;f<i.plan;f++){let d=this.links[(i.buyer+f)%4];bn(s,d,"#fef1c7",9),bn(s,d,"#147464",6,[10,4])}if(this.large)for(let f=0;f<i.hops+i.plan;f++){let d=this.links[(i.stop+f)%4],g=d[45],x=d[46];s.save(),s.translate(...g),s.rotate(Math.atan2(x[1]-g[1],x[0]-g[0]));let m=[[-5,-6],[3,0],[-5,6]];bn(s,m,"#fff3ca",7),bn(s,m,f<i.hops?"#934110":"#0c6856",3.8),s.restore()}s.drawImage(this.labels,0,0,qi,Zs);let o=ms(i.destination.x),a=gs(i.destination.z);Js(s,o,a,15,"#fff9e5"),Js(s,o,a,12.4,"#7c3415"),Js(s,o,a,10.1,"#ffbd48"),s.fillStyle="#7c3415",s.beginPath();for(let f=0;f<10;f++){let d=Pc*.2*f,g=f%2?3.6:8.5;s.lineTo(o+Math.sin(d)*g,a-Math.cos(d)*g)}s.fill();let l=ms(t.x),c=gs(t.z);s.beginPath(),s.arc(l,c,21,0,Pc*2),s.strokeStyle="#fff6d9",s.lineWidth=5,s.stroke(),s.strokeStyle="#3d6349",s.lineWidth=2,s.stroke();let h=ms(e.x),u=gs(e.z);s.translate(h,u),s.rotate(-e.yaw),s.beginPath(),s.moveTo(15,0),s.lineTo(-10,-10),s.lineTo(-6,0),s.lineTo(-10,10),s.closePath(),s.lineJoin="round",s.strokeStyle="#fff5d5",s.lineWidth=5,s.stroke(),s.fillStyle="#b2351c",s.fill()}};var xs=25,Ks=[{id:"express",bit:1,cost:320,title:"Express upgrade",icon:"engine",effect:"Raise top speed by 25% on every trip."},{id:"wagon",bit:2,cost:420,title:"Third freight car",icon:"car",effect:"Haul up to 12 units instead of 8."},{id:"supply",bit:4,cost:560,title:"Depot network",icon:"depot",effect:"All stocks and orders refill 60% faster."}],qr=[1e3,2500,5e3],om=n=>Math.round((10+9.6*n/yt)*1e8)/1e8%24,am=n=>Ks.reduce((e,t)=>e+(n&t.bit?t.cost:0),0),lm=n=>9.2+n*.76,Iu=(n,e)=>e===1?8.1+n*.38:17+n*.9,Lc=class{constructor(){this.stop=0,this.cash=240,this.jobs=0,this.phase="empty",this.elapsed=0,this.stock=[8,6,5,4],this.want=[6,8,7,5],this.batch=0,this.received=[0,0,0,0],this.sentBy=[0,0,0,0],this.hops=1,this.extra=[5,6,7,6],this.plan=0,this.upgrades=0,this.signals=0,this.caboose=0,this.speed=0,this.miles=0,this.amount=0,this.fraction=0}get capacity(){return this.upgrades&2?12:8}get topSpeed(){return this.upgrades&1?18.75:15}get investment(){return am(this.upgrades)}get value(){return this.cash+this.investment}get hour(){return om(this.miles)}get moonlight(){if(this.caboose||this.stars!==3)return!1;let e=om(this.miles-this.fraction*this.leg);return e>=19||e<6}get stars(){return qr.filter(e=>this.value>=e).length}buy(e){let t=Ks.find(i=>i.id===e);return!t||this.phase!=="empty"||this.cash<t.cost||this.upgrades&t.bit?!1:(this.cash-=t.cost,this.upgrades|=t.bit,!0)}get buyer(){return(this.stop+this.hops)%4}get next(){return $e[(this.stop+1)%4]}get origin(){return $e[this.stop]}get destination(){return $e[this.buyer]}get station(){return["arrived","unloading"].includes(this.phase)?this.destination:this.origin}demand(e){return e===1?this.want:this.extra}get refill(){return this.upgrades&4?1.6:1}available(e,t=this.stop,i=0){let s=(t+e)%4,r=i*this.refill;return Math.floor(Math.min(this.capacity,this.stock[t]+r/lm(t),this.demand(e)[s]+r/Iu(s,e)))}price(e,t=this.stop){return e===1?$e[t].rate:$e[t].through}offer(e,t=1,i=this.stop,s=0){let r=$e[(i+e)%4],o=this.available(e,i,s);return{name:r.name,units:o,fee:o*this.price(e,i),seconds:Math.ceil(((r.s-$e[i].s+yt)%yt/this.topSpeed+3.1)/t)}}forecast(e,t=1){if(this.phase==="empty")return this.offer(e,t);let i=this.phase==="unloading"?1.2-this.elapsed:this.phase==="arrived"?1.2:1.2+this.duration+(this.phase==="loading"?1.2:0)-this.elapsed;return this.offer(e,t,this.buyer,i)}schedule(e){return this.phase==="empty"?this.choose(e):[1,2].includes(e)?(this.plan=this.plan===e?0:e,!0):!1}choose(e){return this.phase!=="empty"||e!==1&&e!==2?!1:(this.hops=e,!0)}get units(){return this.batch||this.available(this.hops)}get bonus(){return xs*((this.signals&1)+(this.signals>>1))}get fee(){return this.units*this.price(this.hops)+this.bonus}zone(e){let t=Vo[(this.stop+e)%4],i=(this.stop+e>=4?yt:0)-this.origin.s;return{start:t.start+i,end:t.end+i}}get signal(){if(this.phase!=="rolling")return;let e=this.fraction*this.leg;for(let t=0;t<this.hops;t++){let{start:i,end:s}=this.zone(t),r=1<<t;if(this.signals&r||e>=s)continue;let o=e>=i,a=(o?s:i)/this.topSpeed+1.55-this.elapsed;return{bit:r,open:o,seconds:Math.max(.001,a)}}}soundWhistle(){let e=this.signal;return e?.open?(this.signals|=e.bit,!0):!1}get leg(){return(this.destination.s-this.origin.s+yt)%yt}get midway(){return this.next.s+(this.next.s<this.origin.s?yt:0)}get duration(){return this.leg/this.topSpeed+3.1}get s(){return this.origin.s+this.fraction*this.leg}get progress(){return this.phase==="rolling"?this.fraction:Wt(this.elapsed/1.2,0,1)}order(){if(this.phase==="empty"&&this.units>0)return this.batch=this.units,this.stock[this.stop]-=this.batch,this.phase="loading","load";if(this.phase==="ready")return this.phase="rolling","whistle";if(this.phase==="arrived")return this.phase="unloading","load"}step(e){let t=this.refill*e;for(let i=0;i<4;i++)this.received[i]=Math.max(0,this.received[i]-e*.75),this.stock[i]=Math.min(12,this.stock[i]+t/lm(i)),this.want[i]=Math.min(12,this.want[i]+t/Iu(i,1)),this.extra[i]=Math.min(12,this.extra[i]+t/Iu(i,2));if(this.phase==="loading"||this.phase==="unloading"){this.elapsed+=e;let i=this.phase==="loading",s=Math.floor(this.progress*this.batch);if(this.amount=i?s:this.batch-s,this.progress>=1){if(this.elapsed=0,i)return this.phase="ready","bell";let r=this.fee,o=this.stars,a=this.bonus,l=this.moonlight&&this.hops===2&&this.signals===3;return l&&(this.caboose=1),this.cash+=r,this.jobs++,this.received[this.buyer]=this.batch,this.sentBy[this.buyer]=this.stop,this.demand(this.hops)[this.buyer]-=this.batch,this.stop=this.buyer,this.hops=this.plan||1,this.plan=0,this.batch=0,this.phase="empty",this.fraction=0,this.signals=0,{income:r,bonus:a,star:this.stars>o,award:l}}}else if(this.phase==="rolling"){this.elapsed+=e;let i=Math.min(this.duration,this.elapsed),s=3.1,r=this.duration-i,o=i<s?i*i/(2*s):r<s?this.duration-s-r*r/(2*s):i-s*.5,a=Wt(o/(this.duration-s),0,1);if(this.speed=this.topSpeed*Math.min(1,i/s,r/s),this.miles+=this.leg*(a-this.fraction),this.fraction=a,r<=0)return this.fraction=1,this.phase="arrived",this.speed=0,this.elapsed=0,"arrive"}}restore(e){if(!(!e||!["empty","loading","ready","rolling","arrived","unloading"].includes(e.phase))&&(e={hops:1,extra:[5,6,7,6],upgrades:0,signals:0,caboose:0,received:[0,0,0,0],sentBy:[0,0,0,0],plan:0,...e},!(![0,1,2].includes(e.plan)||e.plan&&e.phase==="empty")&&!(![1,2].includes(e.hops)||!Number.isInteger(e.stop)||!Number.isInteger(e.upgrades)||e.upgrades<0||e.upgrades>7))){for(let t of Object.keys(this))if(Array.isArray(this[t])&&(!Array.isArray(e[t])||e[t].length!==4||e[t].some(i=>!Number.isFinite(i)||i<0||i>12))||typeof this[t]=="number"&&!Number.isFinite(e[t]))return;if(!(!$e[e.stop]||e.amount<0||e.amount>e.batch||e.batch<0||e.batch>(e.upgrades&2?12:8)||e.fraction<0||e.fraction>1)&&!this.sentBy.some((t,i)=>!Number.isInteger(e.sentBy[i])||!$e[e.sentBy[i]])&&!(!Number.isInteger(e.signals)||e.signals<0||e.signals>=1<<e.hops)&&!(![0,1].includes(e.caboose)||e.caboose&&(!e.jobs||e.cash+am(e.upgrades)<qr[2]))&&!(e.signals&&!["rolling","arrived","unloading"].includes(e.phase))){for(let t=0;t<e.hops;t++)if(e.signals&1<<t){let i=$e[e.stop],s=($e[(e.stop+e.hops)%4].s-i.s+yt)%yt;if(e.fraction*s<(Vo[(e.stop+t)%4].start-i.s+yt)%yt-1e-6)return}for(let t of Object.keys(this))this[t]=e[t]}}}};var ai=(n,e)=>n+Math.random()*(e-n),$s=(n,e,t,i)=>n.gain.setTargetAtTime(e,t,i),Dc=class{constructor(){this.enabled=!1,this.phase=this.beat=0,this.near=1,this.next=Object.create(null)}enable(e=!0){if(!e)return this.enabled=!1,this.ctx&&$s(this.master,0,this.ctx.currentTime,.025),!1;try{let t=globalThis.AudioContext||globalThis.webkitAudioContext;if(!t)return!1;this.ctx||this.init(new t);let i=this.ctx;i.state!=="running"&&i.resume().catch(()=>{}),$s(this.master,.78,i.currentTime,.055),this.enabled=!0}catch{this.ctx?.close().catch(()=>{}),this.ctx=null,this.enabled=!1}return this.enabled}gain(e,t){let i=this.ctx.createGain();return i.gain.value=t,i.connect(e),i}init(e){this.ctx=e,this.master=this.gain(e.destination,0),this.mix=e.createDynamicsCompressor(),this.mix.threshold.value=-17,this.mix.ratio.value=3,this.mix.knee.value=15,this.mix.connect(this.master),this.engine=this.gain(this.mix,this.near),this.horn=this.gain(this.mix,1);let t=e.createDelay(),i=e.createBiquadFilter();t.delayTime.value=.31,i.frequency.value=905,this.horn.connect(t).connect(i).connect(this.gain(this.mix,.22)),this.pipe=e.createPeriodicWave(new Float32Array(7),new Float32Array([0,1,.31,.17,.065,.042,.017])),this.noise=e.createBuffer(1,32e3,16e3);let s=this.noise.getChannelData(0);for(let r=0;r<s.length;r++)s[r]=ai(-1,1);this.wind=this.air(this.mix,0,580,0,0,"lowpass"),this.leaves=this.air(this.mix,0,1750,0,0),this.steam=this.air(this.engine,0,3330,0,0),this.rolling=this.air(this.engine,0,180,0,0,"lowpass"),this.birdAt=1.8,this.localAt=3}voice(e,t,i,s,r,o,a){let l=this.gain(i,0);return t.connect(l),o&&(l.gain.setValueAtTime(0,s),l.gain.linearRampToValueAtTime(r,s+a),l.gain.exponentialRampToValueAtTime(1e-5,s+o)),e.buffer?e.start(s,ai(0,1.9)):e.start(s),o&&e.stop(s+o+.01),l}air(e,t,i,s,r,o="bandpass",a=.009){let l=this.ctx.createBufferSource(),c=this.ctx.createBiquadFilter();return l.buffer=this.noise,l.loop=!0,c.type=o,c.frequency.value=i,c.Q.value=.8,l.connect(c),this.voice(l,c,e,t,s,r,a)}note(e,t,i,s,r,o=i,a="sine",l=.004){let c=this.ctx.createOscillator();c.type=a,c.frequency.setValueAtTime(i,t),o!==i&&c.frequency.exponentialRampToValueAtTime(o,t+r*.62),this.voice(c,c,e,t,s,r,l)}whistle(e){let t=.36+.64*this.near;this.air(this.horn,e,2450,.14*t,1.25,"bandpass",.09),this.air(this.horn,e+.96,1720,.085*t,.85,"bandpass",.1);for(let[i,s]of[195.4,246.4,294.6,330.8,392.2].entries()){let r=this.ctx.createOscillator(),o=this.gain(this.horn,0),a=e+.025+.014*i,l=e+1.05+ai(0,.065),c=t*[.099,.069,.061,.049,.043][i];r.setPeriodicWave(this.pipe),r.frequency.setValueAtTime(s*.89,a),r.frequency.linearRampToValueAtTime(s*.989,a+.085),r.frequency.linearRampToValueAtTime(s*1.003,a+.23),r.frequency.linearRampToValueAtTime(s*.997,a+.47),r.frequency.linearRampToValueAtTime(s*1.006,l-.12),r.frequency.linearRampToValueAtTime(s*.903,l+.18),o.gain.setValueAtTime(0,a),o.gain.linearRampToValueAtTime(c,a+.17),o.gain.linearRampToValueAtTime(c*.77,a+.48),o.gain.linearRampToValueAtTime(c,l-.06),o.gain.exponentialRampToValueAtTime(1e-5,l+.29),r.connect(o),r.start(a),r.stop(l+.3)}}bell(e,t,i,s=this.mix){for(let[r,o,a]of[[1,.078,2.1],[1.51,.032,1.2],[2.006,.036,1.45],[2.56,.019,.7],[4.16,.012,.31]])this.note(s,e,t*r,i*o,a);this.air(s,e,1850,i*.16,.09)}stroke(e,t){let i=[1,.72,.9,.68][this.beat]*ai(.92,1.05),s=.5-t*.27;if(this.air(this.engine,e,ai(370,475),.46*i,s,"bandpass",.014),this.air(this.engine,e+.009,ai(1280,1600),.115*i,s*.9,"bandpass",.024),this.note(this.engine,e,119,.06*i,s,60,"triangle"),this.beat===0)for(let r of[0,.13-.057*t])this.note(this.engine,e+r,535,.036,.11,270,"triangle"),this.air(this.engine,e+r,2100,.12,.075);this.beat=(this.beat+1)%4}update(e,t,i,s,r=0){if(!this.enabled||this.ctx.state!=="running")return;let o=this.ctx.currentTime,a=Math.min(1.25,Math.abs(e)/15);if(this.near=1/(1+(t/90)**2),r&&this.near>.05){let l=r===1;this.note(this.engine,o+.005,l?212:164,.028,.113,l?116:83,"triangle"),this.air(this.engine,o+.013,l?1420:860,.085,l?.153:.204,"bandpass",.013)}if(o>=(this.nextMix||0)&&(this.nextMix=o+.06,$s(this.engine,this.near,o,.11),$s(this.rolling,a*.31,o,.14),$s(this.steam,.012+.013*(1-a),o,.2),$s(this.wind,.066+.024*Math.sin(o*.54)+.013*Math.sin(o*1.07),o,.4),$s(this.leaves,(i==="farm"?.023:.014)+.006*Math.sin(o*.68),o,.38)),a>.006){let l=Math.max(0,Math.min(s,.1)),c=a*8;this.phase+=l*c,this.phase>=1&&(this.phase-=1,this.near>.033&&this.stroke(o+l-this.phase/c,a))}else this.phase=.98;if(o>=this.birdAt){this.birdAt=o+(i==="farm"?ai(6,13):ai(14,26));let l=ai(1760,2400);for(let[c,h]of[[0,1],[.2,1.14],[.33,1.06]])this.note(this.mix,o+c,l*h,.011,.165,l*h*1.28,"sine",.046)}if(o>=this.localAt&&(this.localAt=o+ai(11,22),i==="town"&&this.bell(o,331,.15),i==="mine"||i==="works")){let l=i==="mine"?173:721;for(let c of[0,.54])this.note(this.mix,o+c,l,.016,.52,l*.97,"triangle"),this.air(this.mix,o+c,760,.07,.28)}}play(e){if(!this.enabled)return;let t=this.ctx.currentTime+.008;if(!(this.next[e]>t))switch(this.next[e]=t+(e==="whistle"?1.35:e==="bell"?.45:.1),e){case"whistle":this.whistle(t);break;case"bell":this.bell(t,482,.87);break;case"arrive":this.air(this.engine,t,1980,.26,1.85,"bandpass",.13),this.note(this.engine,t,1270,.028,.78,680,"sine",.085),this.bell(t+.24,482,.76),this.bell(t+.83,478,.57);break;case"load":for(let i of[0,.14,.36])this.air(this.mix,t+i,720,.32,.21),this.note(this.mix,t+i,ai(155,220),.105,.34,74,"triangle");this.note(this.mix,t+.37,870,.025,.26);break;case"cash":this.air(this.mix,t,1240,.21,.19),this.note(this.mix,t,285,.064,.17,124,"triangle");for(let[i,s]of[659.25,830.61,987.77,1318.51].entries())this.note(this.mix,t+i*.088,s,.064,.83),this.note(this.mix,t+i*.088,s*2.03,.019,.26);break;case"map":this.air(this.mix,t,1340,.099,.24,"bandpass",.028),this.note(this.mix,t+.032,470,.038,.14,315,"triangle");break}}};var Pu={car:'<path d="M2 5h20l-1 10H3L2 5Zm6 0v10m8-10v10M2 16h20M4 9h16"/><circle cx="6" cy="18.5" r="2"/><circle cx="18" cy="18.5" r="2"/>',depot:'<path d="M2 10 12 3l10 7-2 1v10H4V11Zm5 11V11h10v10M7 14h10M7 17h10M11 8h2"/>',office:'<path d="M2 9 12 3l10 6H2ZM3 20h18M2 22h20M5 11v6m4.5-6v6m5-6v6m4.5-6v6"/>',vista:'<circle cx="16.5" cy="6" r="3"/><path d="M2 19 9 6l7 13H2Zm12-4 3-4 5 8h-6M6 12l2 1 2-2 2 1"/>',engine:'<path fill="currentColor" stroke="none" d="M2 6h9v2h-1v3h4V9h2v2h1V7h-1V5h5v2h-1v4l2 2v3H2v-2h1V8H2zm3 2v4h3V8z" fill-rule="evenodd"/><circle cx="6" cy="17.5" r="2.5"/><circle cx="13" cy="17.5" r="2.5"/><circle cx="19" cy="18" r="1.7"/><path d="M2 22h20M17 3h-3l-2-1H9"/>',pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',sound:'<path d="M3 9h4l5-5v16l-5-5H3zM15 8q4 4 0 8m3-11q7 7 0 14"/>',mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6l-6 6"/>',farm:'<path d="M4 21 17 8m-4 3c0-4-3-6-3-6-2 4-1 6 1 8m-3 3C4 15 4 10 4 10q5 1 5 5m3-2q4-2 8 1-5 3-8-1m-5 5q4-2 8 1-5 3-8-1m9-9q-1-6 5-6-1 6-5 6Z"/>',town:'<path d="M3 20h18M4 20V9h16v11M2 9l2-6h16l2 6M3 9q2 4 5 0 4 4 8 0 3 4 5 0M9 20v-6h6v6"/>',mine:'<path d="M3 21 18 6m-8-4q10 1 12 12L10 2Z" stroke-width="2.5"/>',works:'<path d="M2 20V9l7 4V9l7 4 1-10h3l2 17zm4-3h1m4 0h1m4 0h1"/>',package:'<path d="M3 7 12 2l9 5v10l-9 5-9-5ZM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5v4"/>',arrow:'<path d="M3 12h17m-6-6 6 6-6 6"/>',locate:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>',map:'<path d="M2 5l6-2 8 2 6-2v16l-6 2-8-2-6 2zm6-2v16m8-14v16"/>',expand:'<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',whistle:'<path d="M15 12H9a5 5 0 1 0 5 5h8v-5h-4m-8 5h.1M6 8 3 5m7 1V2m4 6 3-3"/>',moon:'<path d="M20 16A9 9 0 0 1 8 4a9 9 0 1 0 12 12Z" fill="currentColor"/><path d="M17 3v6m-3-3h6"/>',caboose:'<path d="M1 16h22M4 16V8h16v8M2 8h20M8 8V4h8v4M6 4h12M8 11v2m4-2v2m4-2v2"/><circle cx="6" cy="18.5" r="2"/><circle cx="18" cy="18.5" r="2"/>',sun:'<circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',close:'<path d="m5 5 14 14M5 19 19 5"/>',mail:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m2 6 10 8L22 6"/>',coal:'<path d="m2 19 1-7 5-3 3-4 7 2 4 8-3 4zm6-10 7 2 4 8m-4-8 3-4M7 19l3-5 5-3"/>',tools:'<path d="M14 4a6 6 0 0 0-4 7l-7 7 3 3 7-7q8 1 8-7l-4 3-4-3 2-4z"/>',unload:'<path d="M4 14v6h16v-6M12 3v12m-5-5 5 5 5-5"/>'};Pu.grain=Pu.farm;function li(n){return'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+Pu[n]+"</svg>"}function cm(){for(let n of document.querySelectorAll("[data-icon]"))n.innerHTML=li(n.dataset.icon)}var Sn=n=>document.getElementById(n),js=n=>"$"+n.toLocaleString("en-US");function hm(n,e,t){let i=Sn("office"),s=Sn("shop"),r=Ks.map(c=>{let h=document.createElement("div");h.className="asset",h.innerHTML='<span class="badge">'+li(c.icon)+"</span><div><h3>"+c.title+"</h3><small>"+c.effect+"</small></div>";let u=document.createElement("button");return u.dataset.buy=c.id,u.onclick=()=>{n.buy(c.id)&&(o(c.title+" installed."),t(c))},h.append(u),s.append(h),u});function o(c=""){Sn("worth").textContent=js(n.value),Sn("funds").textContent=js(n.cash),Sn("invested").textContent=js(n.investment),Sn("trips").textContent=n.jobs.toLocaleString("en-US");let h=n.stars;for(let[x,m]of[...Sn("stars").children].entries())m.classList.toggle("lit",x<h);Sn("stars").setAttribute("aria-label",h+" of 3 railroad stars"),Sn("nextStar").textContent=h<3?"Next star at "+js(qr[h]):"All three railroad stars earned";let u=qr[h-1]||0,f=h===3?1:(n.value-u)/(qr[h]-u);Sn("starFill").style.transform="scaleX("+f+")";for(let[x,m]of r.entries()){let p=Ks[x],v=!!(n.upgrades&p.bit);m.disabled=v||n.cash<p.cost||n.phase!=="empty",m.classList.toggle("owned",v),m.textContent=v?"\u2713 Installed":"Buy "+js(p.cost),m.setAttribute("aria-label",p.title+" \xB7 "+m.textContent)}let d=Ks.find(x=>!(n.upgrades&x.bit)),g=n.caboose?"Red caboose earned! Press T or tap the caboose for a rear view.":n.stars===3?"Moonlight Special \xB7 Start a long haul from 7 PM to 6 AM and whistle at both boards to earn a red caboose.":d?n.phase!=="empty"?"Finish this delivery before buying upgrades.":d.cost>n.cash?"Earn "+js(d.cost-n.cash)+" more for the "+d.title.toLowerCase()+".":"Choose an upgrade to put your earnings to work.":"Earn three stars to unlock the Moonlight Special.";Sn("officeNote").textContent=c||g}function a(){if(i.open){i.close();return}e(),o(),i.showModal()}Sn("ledger").onclick=a;function l(){let c=n.phase==="empty"&&Ks.some(h=>!(n.upgrades&h.bit)&&n.cash>=h.cost);Sn("ledger").classList.toggle("opportunity",c),Sn("ledger").title="Railroad Office (O) \xB7 "+js(n.value)+" company value"+(c?" \xB7 Upgrade available":""),Sn("rating").textContent="\u2605".repeat(n.stars)}return{dialog:i,toggle:a,update:l}}var ci=n=>document.getElementById(n);function Rn(n,e){n.textContent!==e&&(n.textContent=e)}function um(n,e,t,i){let s=$e.map((u,f)=>{let d=document.createElement("button");return d.title="View "+u.title+" ("+(f+1)+")",d.innerHTML="<b>"+li(u.kind)+(f+1)+" \xB7 "+u.title+"</b><span></span><small></small>",d.onclick=()=>e(f),ci("stops").append(d),d}),r=[1,2].map(u=>{let f=document.createElement("button");return f.innerHTML="<i></i><b></b><strong></strong><small></small>",f.onclick=()=>t(u),ci("routes").append(f),f}),o=ci("mapSignal");o.onclick=i;let a=ci("tripGoods"),l=ci("mapPlan");function c(){l.hidden=n.phase==="empty",l.classList.toggle("planned",!!n.plan),ci("mapMobile").classList.toggle("planned",!!n.plan),l.hidden||Rn(l.firstElementChild,n.plan?"Next load to "+$e[(n.buyer+n.plan)%4].name:"Plan from "+n.destination.name)}function h(u,f){let d=n.phase==="empty",g=n.phase==="loading",x=n.phase==="rolling",m=n.phase==="arrived"||n.phase==="unloading",p=d?n.origin:n.destination,v=d?n.hops:n.plan,y=Math.ceil((n.duration-(x?n.elapsed:0))/u),_=d?"At the depot":g?"Loading":x?"En route \xB7 "+y+"s":m?n.phase==="arrived"?"Arrived":"Unloading":"Ready \xB7 "+y+"s";Rn(ci("runState"),f?"Paused":_),Rn(ci("itinerary"),n.origin.name+" \u2192 "+n.destination.name),Rn(a.firstElementChild,(d?n.units:n.batch)+" "+n.origin.goods+(d?" offered":"")),Rn(a.lastElementChild,"+$"+n.fee);let T=n.signal,w=T?.open&&!f;o.disabled=!w,o.hidden=d;let A=w?"Whistle +$"+xs:T&&!f?"Whistle in "+Math.ceil(T.seconds/u*10)/10+"s":f?"Paused":m?"Unload to collect":x?"Boards passed":"Bonus up to $"+xs*n.hops;Rn(o.children[1],A),Rn(ci("boardTitle"),d?"Choose buyer":"Plan next load"),Rn(ci("shipper"),"From "+p.name),Rn(ci("planHint"),d?"Choose a buyer, then load at the station.":v?"Plan saved. Select again to clear.":"Estimates at unloading. Pick the next buyer.");for(let R=0;R<4;R++){let M=$e[R],b=s[R];b.classList.toggle("receiving",R===n.buyer),b.classList.toggle("next",!!n.plan&&R===(n.buyer+n.plan)%4),Rn(b.children[1],Math.floor(n.stock[R])+" "+M.goods),Rn(b.children[2],"Needs "+Math.floor(n.want[R])+" "+$e[(R+3)%4].goods.toLowerCase()+" + "+Math.floor(n.extra[R])+" "+$e[(R+2)%4].goods.toLowerCase())}for(let R=0;R<2;R++){let M=n.forecast(R+1,u),b=r[R];b.getAttribute("aria-pressed")!==String(v===R+1)&&b.setAttribute("aria-pressed",String(v===R+1)),Rn(b.children[1],M.name),Rn(b.children[2],(d?"+$":"~$")+M.fee),Rn(b.children[3],(R?"Long haul":"Local")+" \xB7 "+M.units+" "+p.goods+" \xB7 "+M.seconds+"s")}}return{update:h,ribbon:c}}var Oe=n=>document.getElementById(n),Yr=Oe("order"),In=Oe("atlas"),ra=Oe("guide"),fm="prairie-freight.game.v1";cm();async function Lv(){await Promise.all([document.fonts.load("800 20px Besley"),document.fonts.load("600 17px Barlow")]);let n=new Lc,e=new Dc,t=!0;try{let J=JSON.parse(localStorage.getItem(fm));n.restore(J?.freight),t=J?.sound!==!1}catch{}let i=async J=>{Oe("loadingMsg").textContent=J,await new Promise(ce=>requestAnimationFrame(()=>setTimeout(ce,0)))};await i(n.phase==="empty"?"Building the rail line\u2026":"Restoring your shipment\u2026");let s=new Ic(Oe("world"),n);await i("Raising steam\u2026"),await s.renderer.compileAsync(s.scene,s.camera),await i("Opening the line\u2026");let r=new sa(Oe("minimap")),o=new sa(Oe("bigmap"),!0),a=Array.from(Oe("offers").children);for(let J of a)J.innerHTML='<span class="selectDot"></span><span class="buyerName"></span><span class="bidAmount"></span><span class="bidTime"></span><strong></strong>',J.onclick=()=>y(+J.dataset.hops);let l="",c=1,h=!1,u,f=0,d=-1,g=()=>{try{localStorage.setItem(fm,JSON.stringify({freight:n,sound:t}))}catch{}},x=hm(n,()=>{s.keys.clear(),e.play("map")},()=>{e.play("cash"),g(),_()}),m=(J,ce=2400)=>{clearTimeout(u),Oe("notice").textContent=J,Oe("notice").classList.add("show"),u=setTimeout(()=>Oe("notice").classList.remove("show"),ce)};function p(J){if(J==="whistle"&&s.blow(),(J==="bell"||J==="arrive")&&s.ring(J==="arrive"),J==="arrive"&&m("Arrived at "+n.destination.title+" \xB7 Unload to collect $"+n.fee),typeof J=="object"){let ce=J.star&&n.stars===3?" \xB7 Moonlight Special unlocked":J.bonus?" \xB7 Includes $"+J.bonus+" whistle bonus":n.jobs===1?" \xB7 Visit the Office for upgrades":"";J.award?m("+$"+J.income+"   \u2022   Red caboose earned!  Press T for the new view.",4600):m((J.star?"\u2605 Railroad star earned!   ":"Delivered!   ")+"+$"+J.income+" at "+n.origin.name+ce,3100),e.play("cash")}else e.play(J);g()}function v(){if(h){T();return}if(n.signal?.open)return w();let J=n.order();J&&p(J),_()}function y(J){n.choose(J)&&(e.play("map"),m(J===2?"Long haul \xB7 Pass through "+n.next.name:"Local \xB7 Stop at "+n.next.name,1800),_(),g())}function _(){let J=n.progress,ce=n.phase==="rolling";Yr.querySelector("#progress").style.transform="scaleX("+J+")",Oe("follow").classList.toggle("active",s.following&&!s.scenic&&!s.riding),Oe("ride").classList.toggle("active",s.riding),Oe("scenic").classList.toggle("active",s.scenic);let ze=n.phase==="empty",Ve=n.signal,Z=Ve?.open&&!h,ee=Math.floor(n.hour*6+1e-5)%144;if(d!==ee){d=ee;let we=Math.floor(ee/6);Oe("skyIcon").innerHTML=li(we>=19||we<6?"moon":"sun"),Oe("clock").lastElementChild.textContent=(we%12||12)+":"+ee%6+"0 "+(we>=12?"PM":"AM")}if(Ve){let we=Ve.seconds/c,Re=h?"Paused":(Ve.open?"Whistle now \xB7 ":"Whistle in ")+(we<3?(Math.ceil(we*10)/10).toFixed(1):Math.ceil(we))+"s";Oe("tip").textContent!==Re&&(Oe("tip").textContent=Re)}Oe("whistle").classList.toggle("soon",!!Ve&&!h&&!Z&&Ve.seconds<=c),ce&&(Oe("line").lastElementChild.style.left=100*J+"%");let xe=Math.ceil((n.duration-n.elapsed)/c),Xe=[n.phase,n.units,n.stop,n.hops,n.plan,n.amount,n.upgrades,ze&&n.available(1),ze&&n.available(2),xe,h,c,t,n.jobs,n.signals,Ve?.bit,Z].join(":");if(l===Xe)return;l=Xe,Oe("cash").textContent="$"+n.cash.toLocaleString("en-US"),Oe("delivered").textContent=n.jobs,x.update(),F.ribbon();let Ce=n.phase==="arrived"||n.phase==="unloading",rt=ce?n.destination.kind:n.station.kind;Oe("sector").innerHTML=li(ce?"engine":rt),Oe("station").textContent=ce?n.destination.title:n.station.title,Oe("status").textContent=(ze?"Choose buyer":ce?"In transit":Ce?"Arrived":n.phase==="ready"?"Ready to roll":"Loading")+"  \u2022  "+(ze?"No. 5":n.hops===2?"Long haul":"Local"),Oe("offers").hidden=!ze,Oe("ticket").hidden=ze,Oe("ride").hidden=!n.caboose;let Mt=Oe("special");if(Mt.hidden=!n.moonlight||!ze&&n.hops!==2,!Mt.hidden){Mt.disabled=!ze||n.hops===2;let we=[0,1].some(Re=>!(n.signals&1<<Re)&&n.fraction*n.leg>=n.zone(Re).end);Mt.querySelector("small").textContent=n.hops===1?"Choose long haul to earn a caboose":we?"Board missed \xB7 Try another night run":n.signals===3?"Both whistles! Unload for your caboose":n.signals===1?"One more whistle for a red caboose":"Whistle at both boards for a red caboose"}if(ze)for(let we of a){let Re=+we.dataset.hops,be=n.offer(Re,c);we.setAttribute("aria-pressed",String(Re===n.hops)),we.children[1].textContent=be.name,we.children[2].textContent=be.units+" "+n.origin.goods,we.children[3].textContent=be.seconds+"s",we.children[4].textContent="+$"+be.fee}if(Oe("recipient").textContent=Ce?"Depot":n.destination.name,Oe("quantity").textContent=n.amount+"/"+n.capacity+" "+n.origin.goods,Oe("cargoIcon").innerHTML=li(n.origin.goods.toLowerCase()),Oe("fare").textContent="+$"+n.fee,Oe("whistle").classList.toggle("call",!!Z),Yr.classList.toggle("call",!!Z),Oe("signal").hidden=!(ce||n.phase==="ready"||Ce),!Oe("signal").hidden){Ve||(Oe("tip").textContent=h&&ce?"Paused":n.phase==="ready"?"Whistle bonus +$"+xs*n.hops:n.bonus?"Bonus +$"+n.bonus:"Boards passed");let we=Oe("line");ce||(we.lastElementChild.style.left=Ce?"100%":"0%");for(let Re=0;Re<2;Re++){let be=we.children[Re],{start:wt,end:Pe}=n.zone(Re);be.hidden=Re>=n.hops,be.style.left=100*wt/n.leg+"%",be.style.width=100*(Pe-wt)/n.leg+"%",be.className=n.signals&1<<Re?"won":n.fraction*n.leg>=Pe?"past":""}}let[D,Pt]={empty:n.units?["Load "+n.origin.goods.toLowerCase(),"package"]:["Waiting for stock","package"],loading:["Loading\u2026","package"],ready:["Depart for "+n.destination.name,"engine"],rolling:Z?["Whistle  +$"+xs,"whistle"]:["En route  \xB7  "+xe+"s","engine"],arrived:["Unload & collect","unload"],unloading:["Unloading\u2026","unload"]}[n.phase];Yr.disabled=!h&&!Z&&(!["empty","ready","arrived"].includes(n.phase)||n.units===0),Oe("action").textContent=h?"Resume":D,Oe("actionIcon").innerHTML=li(h?"engine":Pt),Yr.querySelector("kbd").hidden=Yr.disabled,Oe("audio").innerHTML=li(t?"sound":"mute"),Oe("pause").classList.toggle("on",h),document.querySelectorAll("[data-rate]").forEach(we=>we.classList.toggle("on",!h&&+we.dataset.rate===c))}function T(){h=!h,_(),m(h?"Paused \xB7 Press P to resume":"Running at "+c+"\xD7",1300)}function w(){h||(s.blow(),t&&e.play("whistle"),n.soundWhistle()&&(m("Good whistle!   +$"+xs+" on delivery",1800),g(),_()))}function A(){t=!t,e.enable(t),g(),_(),t&&e.play("bell"),m(t?"Sound on":"Sound off",1100)}let R=()=>{t&&!e.enabled&&e.enable()};document.addEventListener("pointerdown",R,{capture:!0});let M=()=>{s.track(),_(),In.open&&In.close(),m("Following No. 5",1200)};function b(){if(s.scenic)return M();s.panorama(),_(),m("Scenic view \xB7 F to return to No. 5",1650)}function P(){if(n.caboose){if(s.riding)return M();s.ride(),_(),m("Caboose view \xB7 F to return to No. 5",1650)}}function L(J){s.visit(J),_(),e.play("map"),In.open&&In.close();let ce=$e[J],ze=$e[(J+3)%4];m(ce.title+" \xB7 Ships "+ce.goods.toLowerCase()+" \xB7 Needs "+ze.goods.toLowerCase()+" & "+$e[(J+2)%4].goods.toLowerCase())}function U(J){e.play("map"),(In.open?o:r).select(J,L,(ze,Ve)=>{s.panTo(ze,Ve),_(),In.close()})}r.el.onclick=o.el.onclick=U;let F=um(n,L,z,w);function z(J){n.schedule(J)&&(e.play("map"),_(),g(),k())}function k(){o.update(s.loco,s.view,n),F.update(c,h)}function te(){In.open?In.close():(k(),s.keys.clear(),In.showModal(),e.play("map"))}function V(){ra.open?ra.close():(s.keys.clear(),ra.showModal())}Oe("mapToggle").onclick=Oe("mapMobile").onclick=Oe("mapPlan").onclick=te,Oe("return").onclick=Oe("focus").onclick=Oe("follow").onclick=M,Oe("scenic").onclick=b,Oe("special").onclick=()=>y(2),Oe("ride").onclick=P,Oe("help").onclick=V,Oe("whistle").onclick=w,Oe("audio").onclick=A,Oe("pause").onclick=T,Yr.onclick=v,document.querySelectorAll(".close").forEach(J=>J.onclick=()=>J.closest("dialog").close()),document.querySelectorAll("dialog").forEach(J=>J.addEventListener("click",ce=>{ce.target===J&&ce.offsetX<0&&J.close()})),document.querySelectorAll("[data-rate]").forEach(J=>J.onclick=()=>{c=+J.dataset.rate,h=!1,_()}),addEventListener("keydown",J=>{if(J.ctrlKey||J.altKey||J.metaKey||(R(),J.repeat))return;let ce=J.code;if(ra.open){ce==="KeyH"&&V();return}if(x.dialog.open){ce==="KeyO"&&x.toggle();return}ce==="KeyM"?te():ce==="KeyF"?M():/^Digit[1-4]$/.test(ce)?L(+ce.at(-1)-1):In.open&&ce==="KeyC"?z(n.phase==="empty"?3-n.hops:n.plan===1?2:1):In.open&&ce==="KeyB"?w():In.open&&ce==="KeyP"?T():In.open||(ce==="Space"?(J.preventDefault(),v()):ce==="KeyO"?x.toggle():ce==="KeyC"?y(3-n.hops):ce==="KeyR"?b():ce==="KeyT"?P():ce==="KeyB"?w():ce==="KeyP"?T():ce==="KeyH"?V():ce==="KeyV"?A():s.keys.add(ce))}),addEventListener("keyup",J=>s.keys.delete(J.code)),addEventListener("blur",()=>s.keys.clear()),addEventListener("pagehide",g),document.addEventListener("visibilitychange",()=>{document.hidden?(s.keys.clear(),g(),e.enable(!1)):e.ctx&&t&&e.enable(!0)});let re=performance.now(),fe=-1;function ve(J){let ce=Math.min(.25,Math.max(.001,(J-re)/1e3));re=J;let ze=h||ra.open||x.dialog.open||document.hidden?0:ce*c,Ve=n.s,Z=n.step(ze);if(n.hops===2&&n.phase==="rolling"){let Mt=n.midway;Ve<Mt&&n.s>=Mt&&(m("Passing "+n.next.name+" \xB7 Next stop "+n.destination.name,2100),s.ring(),e.play("bell"))}Z&&p(Z),J-f>1800&&(g(),f=J),s.draw(ce,ze);let{loco:ee,view:xe}=s,Xe=Math.hypot(xe.x-ee.x,xe.z-ee.z),Ce="farm",rt=1/0;for(let Mt of $e){let D=Math.hypot(xe.x-Mt.x,xe.z-Mt.z);D<rt&&(rt=D,Ce=Mt.kind)}e.update(ze?n.speed:0,Xe,Ce,ce,s.train.express.pump.hit),J>fe+70&&(In.open&&k(),r.update(ee,xe,n),fe=J),_(),requestAnimationFrame(ve)}re=performance.now(),ve(re),Oe("loading").remove()}Lv().catch(n=>{console.error(n),Oe("loadingMsg").textContent="Unable to start. Check that WebGL 2 is enabled and reload."});})();
