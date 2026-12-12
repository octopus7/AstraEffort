(()=>{var X1=Object.defineProperty;var q1=(i,e,t)=>e in i?X1(i,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):i[e]=t;var Nn=(i,e,t)=>q1(i,typeof e!="symbol"?e+"":e,t);var Ac="172";var Ju=0,Bh=1,$u=2;var zh=1,Ku=2,Ti=3,Xi=0,Qt=1,Wt=2,ji=0,sr=1,Ji=2,kh=3,Vh=4,Qu=5,ws=100,ed=101,td=102,nd=103,id=104,sd=200,rd=201,od=202,ad=203,rc=204,oc=205,cd=206,ld=207,hd=208,fd=209,ud=210,dd=211,pd=212,md=213,gd=214,Cc=0,Rc=1,Ic=2,rr=3,Pc=4,Lc=5,Dc=6,Uc=7,Gh=0,xd=1,vd=2,$i=0,_d=1,yd=2,Md=3,bd=4,Sd=5,wd=6,Td=7;var Hh=300,hr=301,fr=302,Nc=303,Fc=304,ea=306,jr=1e3,Ss=1001,ac=1002,ln=1003,Ed=1004;var ta=1005;var yn=1006,Oc=1007;var kn=1008;var Ei=1009,Wh=1010,Xh=1011,no=1012,Bc=1013,Is=1014,Ai=1015,io=1016,zc=1017,kc=1018,ur=1020,qh=35902,Yh=1021,Zh=1022,ei=1023,jh=1024,Jh=1025,ir=1026,or=1027,na=1028,Vc=1029,$h=1030,Gc=1031;var Hc=1033,ia=33776,sa=33777,ra=33778,oa=33779,Wc=35840,Xc=35841,qc=35842,Yc=35843,Zc=36196,jc=37492,Jc=37496,$c=37808,Kc=37809,Qc=37810,el=37811,tl=37812,nl=37813,il=37814,sl=37815,rl=37816,ol=37817,al=37818,cl=37819,ll=37820,hl=37821,aa=36492,fl=36494,ul=36495,Kh=36283,dl=36284,pl=36285,ml=36286;var Bo=2300,cc=2301,sc=2302,Ph=2400,Lh=2401,Dh=2402;var Ad=3200,Cd=3201;var Rd=0,Id=1,Ki="",Bn="srgb",ar="srgb-linear",zo="linear",wt="srgb";var nr=7680;var Uh=519,Pd=512,Ld=513,Dd=514,Qh=515,Ud=516,Nd=517,Fd=518,Od=519,Nh=35044;var ef="300 es",wi=2e3,ko=2001,qi=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;let n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;let s=this._listeners[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){if(this._listeners===void 0)return;let n=this._listeners[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},on=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var lh=Math.PI/180,lc=180/Math.PI;function ca(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(on[i&255]+on[i>>8&255]+on[i>>16&255]+on[i>>24&255]+"-"+on[e&255]+on[e>>8&255]+"-"+on[e>>16&15|64]+on[e>>24&255]+"-"+on[t&63|128]+on[t>>8&255]+"-"+on[t>>16&255]+on[t>>24&255]+on[n&255]+on[n>>8&255]+on[n>>16&255]+on[n>>24&255]).toLowerCase()}function ot(i,e,t){return Math.max(e,Math.min(t,i))}function Y1(i,e){return(i%e+e)%e}function hh(i,e,t){return(1-t)*i+t*e}function Do(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Tn(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var xt=class i{constructor(e=0,t=0){i.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=ot(this.x,e.x,t.x),this.y=ot(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=ot(this.x,e,t),this.y=ot(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ot(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(ot(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*s+e.x,this.y=r*s+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},$e=class i{constructor(e,t,n,s,r,o,a,c,l){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,c,l)}set(e,t,n,s,r,o,a,c,l){let h=this.elements;return h[0]=e,h[1]=s,h[2]=a,h[3]=t,h[4]=r,h[5]=c,h[6]=n,h[7]=o,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],h=n[4],d=n[7],f=n[2],p=n[5],g=n[8],x=s[0],m=s[3],u=s[6],_=s[1],y=s[4],M=s[7],A=s[2],w=s[5],R=s[8];return r[0]=o*x+a*_+c*A,r[3]=o*m+a*y+c*w,r[6]=o*u+a*M+c*R,r[1]=l*x+h*_+d*A,r[4]=l*m+h*y+d*w,r[7]=l*u+h*M+d*R,r[2]=f*x+p*_+g*A,r[5]=f*m+p*y+g*w,r[8]=f*u+p*M+g*R,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8];return t*o*h-t*a*l-n*r*h+n*a*c+s*r*l-s*o*c}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8],d=h*o-a*l,f=a*c-h*r,p=l*r-o*c,g=t*d+n*f+s*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/g;return e[0]=d*x,e[1]=(s*l-h*n)*x,e[2]=(a*n-s*o)*x,e[3]=f*x,e[4]=(h*t-s*c)*x,e[5]=(s*r-a*t)*x,e[6]=p*x,e[7]=(n*c-l*t)*x,e[8]=(o*t-n*r)*x,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+e,-s*l,s*c,-s*(-l*o+c*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(fh.makeScale(e,t)),this}rotate(e){return this.premultiply(fh.makeRotation(-e)),this}translate(e,t){return this.premultiply(fh.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},fh=new $e;function tf(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Jr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Bd(){let i=Jr("canvas");return i.style.display="block",i}var Du={};function dr(i){i in Du||(Du[i]=!0,console.warn(i))}function zd(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}function kd(i){let e=i.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function Vd(i){let e=i.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}var Uu=new $e().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Nu=new $e().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Z1(){let i={enabled:!0,workingColorSpace:ar,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===wt&&(s.r=Wi(s.r),s.g=Wi(s.g),s.b=Wi(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===wt&&(s.r=Zr(s.r),s.g=Zr(s.g),s.b=Zr(s.b))),s},fromWorkingColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},toWorkingColorSpace:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Ki?zo:this.spaces[s].transfer},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[ar]:{primaries:e,whitePoint:n,transfer:zo,toXYZ:Uu,fromXYZ:Nu,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Bn},outputColorSpaceConfig:{drawingBufferColorSpace:Bn}},[Bn]:{primaries:e,whitePoint:n,transfer:wt,toXYZ:Uu,fromXYZ:Nu,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Bn}}}),i}var lt=Z1();function Wi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Zr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Fr,hc=class{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{Fr===void 0&&(Fr=Jr("canvas")),Fr.width=e.width,Fr.height=e.height;let n=Fr.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=Fr}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Jr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Wi(r[o]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Wi(t[n]/255)*255):t[n]=Wi(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},j1=0,Vo=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:j1++}),this.uuid=ca(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(uh(s[o].image)):r.push(uh(s[o]))}else r=uh(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function uh(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?hc.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var J1=0,hn=class i extends qi{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=Ss,s=Ss,r=yn,o=kn,a=ei,c=Ei,l=i.DEFAULT_ANISOTROPY,h=Ki){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:J1++}),this.uuid=ca(),this.name="",this.source=new Vo(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new xt(0,0),this.repeat=new xt(1,1),this.center=new xt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new $e,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Hh)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case jr:e.x=e.x-Math.floor(e.x);break;case Ss:e.x=e.x<0?0:1;break;case ac:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case jr:e.y=e.y-Math.floor(e.y);break;case Ss:e.y=e.y<0?0:1;break;case ac:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};hn.DEFAULT_IMAGE=null;hn.DEFAULT_MAPPING=Hh;hn.DEFAULT_ANISOTROPY=1;var Mt=class i{constructor(e=0,t=0,n=0,s=1){i.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,c=e.elements,l=c[0],h=c[4],d=c[8],f=c[1],p=c[5],g=c[9],x=c[2],m=c[6],u=c[10];if(Math.abs(h-f)<.01&&Math.abs(d-x)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(d+x)<.1&&Math.abs(g+m)<.1&&Math.abs(l+p+u-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let y=(l+1)/2,M=(p+1)/2,A=(u+1)/2,w=(h+f)/4,R=(d+x)/4,L=(g+m)/4;return y>M&&y>A?y<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(y),s=w/n,r=R/n):M>A?M<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),n=w/s,r=L/s):A<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(A),n=R/r,s=L/r),this.set(n,s,r,t),this}let _=Math.sqrt((m-g)*(m-g)+(d-x)*(d-x)+(f-h)*(f-h));return Math.abs(_)<.001&&(_=1),this.x=(m-g)/_,this.y=(d-x)/_,this.z=(f-h)/_,this.w=Math.acos((l+p+u-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=ot(this.x,e.x,t.x),this.y=ot(this.y,e.y,t.y),this.z=ot(this.z,e.z,t.z),this.w=ot(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=ot(this.x,e,t),this.y=ot(this.y,e,t),this.z=ot(this.z,e,t),this.w=ot(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ot(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},fc=class extends qi{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new Mt(0,0,e,t),this.scissorTest=!1,this.viewport=new Mt(0,0,e,t);let s={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:yn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let r=new hn(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let n=0,s=e.textures.length;n<s;n++)this.textures[n]=e.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0,this.textures[n].renderTarget=this;let t=Object.assign({},e.texture.image);return this.texture.source=new Vo(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},En=class extends fc{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Go=class extends hn{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=ln,this.minFilter=ln,this.wrapR=Ss,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var $r=class extends hn{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=ln,this.minFilter=ln,this.wrapR=Ss,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Jn=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,o,a){let c=n[s+0],l=n[s+1],h=n[s+2],d=n[s+3],f=r[o+0],p=r[o+1],g=r[o+2],x=r[o+3];if(a===0){e[t+0]=c,e[t+1]=l,e[t+2]=h,e[t+3]=d;return}if(a===1){e[t+0]=f,e[t+1]=p,e[t+2]=g,e[t+3]=x;return}if(d!==x||c!==f||l!==p||h!==g){let m=1-a,u=c*f+l*p+h*g+d*x,_=u>=0?1:-1,y=1-u*u;if(y>Number.EPSILON){let A=Math.sqrt(y),w=Math.atan2(A,u*_);m=Math.sin(m*w)/A,a=Math.sin(a*w)/A}let M=a*_;if(c=c*m+f*M,l=l*m+p*M,h=h*m+g*M,d=d*m+x*M,m===1-a){let A=1/Math.sqrt(c*c+l*l+h*h+d*d);c*=A,l*=A,h*=A,d*=A}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=d}static multiplyQuaternionsFlat(e,t,n,s,r,o){let a=n[s],c=n[s+1],l=n[s+2],h=n[s+3],d=r[o],f=r[o+1],p=r[o+2],g=r[o+3];return e[t]=a*g+h*d+c*p-l*f,e[t+1]=c*g+h*f+l*d-a*p,e[t+2]=l*g+h*p+a*f-c*d,e[t+3]=h*g-a*d-c*f-l*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(s/2),d=a(r/2),f=c(n/2),p=c(s/2),g=c(r/2);switch(o){case"XYZ":this._x=f*h*d+l*p*g,this._y=l*p*d-f*h*g,this._z=l*h*g+f*p*d,this._w=l*h*d-f*p*g;break;case"YXZ":this._x=f*h*d+l*p*g,this._y=l*p*d-f*h*g,this._z=l*h*g-f*p*d,this._w=l*h*d+f*p*g;break;case"ZXY":this._x=f*h*d-l*p*g,this._y=l*p*d+f*h*g,this._z=l*h*g+f*p*d,this._w=l*h*d-f*p*g;break;case"ZYX":this._x=f*h*d-l*p*g,this._y=l*p*d+f*h*g,this._z=l*h*g-f*p*d,this._w=l*h*d+f*p*g;break;case"YZX":this._x=f*h*d+l*p*g,this._y=l*p*d+f*h*g,this._z=l*h*g-f*p*d,this._w=l*h*d-f*p*g;break;case"XZY":this._x=f*h*d-l*p*g,this._y=l*p*d-f*h*g,this._z=l*h*g+f*p*d,this._w=l*h*d+f*p*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],o=t[1],a=t[5],c=t[9],l=t[2],h=t[6],d=t[10],f=n+a+d;if(f>0){let p=.5/Math.sqrt(f+1);this._w=.25/p,this._x=(h-c)*p,this._y=(r-l)*p,this._z=(o-s)*p}else if(n>a&&n>d){let p=2*Math.sqrt(1+n-a-d);this._w=(h-c)/p,this._x=.25*p,this._y=(s+o)/p,this._z=(r+l)/p}else if(a>d){let p=2*Math.sqrt(1+a-n-d);this._w=(r-l)/p,this._x=(s+o)/p,this._y=.25*p,this._z=(c+h)/p}else{let p=2*Math.sqrt(1+d-n-a);this._w=(o-s)/p,this._x=(r+l)/p,this._y=(c+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(ot(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+o*a+s*l-r*c,this._y=s*h+o*c+r*a-n*l,this._z=r*h+o*l+n*c-s*a,this._w=o*h-n*a-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,s=this._y,r=this._z,o=this._w,a=o*e._w+n*e._x+s*e._y+r*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;let c=1-a*a;if(c<=Number.EPSILON){let p=1-t;return this._w=p*o+t*this._w,this._x=p*n+t*this._x,this._y=p*s+t*this._y,this._z=p*r+t*this._z,this.normalize(),this}let l=Math.sqrt(c),h=Math.atan2(l,a),d=Math.sin((1-t)*h)/l,f=Math.sin(t*h)/l;return this._w=o*d+this._w*f,this._x=n*d+this._x*f,this._y=s*d+this._y*f,this._z=r*d+this._z*f,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},V=class i{constructor(e=0,t=0,n=0){i.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Fu.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Fu.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,o=e.y,a=e.z,c=e.w,l=2*(o*s-a*n),h=2*(a*t-r*s),d=2*(r*n-o*t);return this.x=t+c*l+o*d-a*h,this.y=n+c*h+a*l-r*d,this.z=s+c*d+r*h-o*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=ot(this.x,e.x,t.x),this.y=ot(this.y,e.y,t.y),this.z=ot(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=ot(this.x,e,t),this.y=ot(this.y,e,t),this.z=ot(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ot(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,o=t.x,a=t.y,c=t.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return dh.copy(this).projectOnVector(e),this.sub(dh)}reflect(e){return this.sub(dh.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(ot(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},dh=new V,Fu=new Jn,Ts=class{constructor(e=new V(1/0,1/0,1/0),t=new V(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(hi.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(hi.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=hi.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,hi):hi.fromBufferAttribute(r,o),hi.applyMatrix4(e.matrixWorld),this.expandByPoint(hi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),ka.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ka.copy(n.boundingBox)),ka.applyMatrix4(e.matrixWorld),this.union(ka)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,hi),hi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Uo),Va.subVectors(this.max,Uo),Or.subVectors(e.a,Uo),Br.subVectors(e.b,Uo),zr.subVectors(e.c,Uo),gs.subVectors(Br,Or),xs.subVectors(zr,Br),Ks.subVectors(Or,zr);let t=[0,-gs.z,gs.y,0,-xs.z,xs.y,0,-Ks.z,Ks.y,gs.z,0,-gs.x,xs.z,0,-xs.x,Ks.z,0,-Ks.x,-gs.y,gs.x,0,-xs.y,xs.x,0,-Ks.y,Ks.x,0];return!ph(t,Or,Br,zr,Va)||(t=[1,0,0,0,1,0,0,0,1],!ph(t,Or,Br,zr,Va))?!1:(Ga.crossVectors(gs,xs),t=[Ga.x,Ga.y,Ga.z],ph(t,Or,Br,zr,Va))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,hi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(hi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(zi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),zi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),zi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),zi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),zi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),zi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),zi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),zi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(zi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},zi=[new V,new V,new V,new V,new V,new V,new V,new V],hi=new V,ka=new Ts,Or=new V,Br=new V,zr=new V,gs=new V,xs=new V,Ks=new V,Uo=new V,Va=new V,Ga=new V,Qs=new V;function ph(i,e,t,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Qs.fromArray(i,r);let a=s.x*Math.abs(Qs.x)+s.y*Math.abs(Qs.y)+s.z*Math.abs(Qs.z),c=e.dot(Qs),l=t.dot(Qs),h=n.dot(Qs);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}var $1=new Ts,No=new V,mh=new V,Es=class{constructor(e=new V,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):$1.setFromPoints(e).getCenter(n);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;No.subVectors(e,this.center);let t=No.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(No,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(mh.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(No.copy(e.center).add(mh)),this.expandByPoint(No.copy(e.center).sub(mh))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},ki=new V,gh=new V,Ha=new V,vs=new V,xh=new V,Wa=new V,vh=new V,uc=class{constructor(e=new V,t=new V(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ki)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=ki.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ki.copy(this.origin).addScaledVector(this.direction,t),ki.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){gh.copy(e).add(t).multiplyScalar(.5),Ha.copy(t).sub(e).normalize(),vs.copy(this.origin).sub(gh);let r=e.distanceTo(t)*.5,o=-this.direction.dot(Ha),a=vs.dot(this.direction),c=-vs.dot(Ha),l=vs.lengthSq(),h=Math.abs(1-o*o),d,f,p,g;if(h>0)if(d=o*c-a,f=o*a-c,g=r*h,d>=0)if(f>=-g)if(f<=g){let x=1/h;d*=x,f*=x,p=d*(d+o*f+2*a)+f*(o*d+f+2*c)+l}else f=r,d=Math.max(0,-(o*f+a)),p=-d*d+f*(f+2*c)+l;else f=-r,d=Math.max(0,-(o*f+a)),p=-d*d+f*(f+2*c)+l;else f<=-g?(d=Math.max(0,-(-o*r+a)),f=d>0?-r:Math.min(Math.max(-r,-c),r),p=-d*d+f*(f+2*c)+l):f<=g?(d=0,f=Math.min(Math.max(-r,-c),r),p=f*(f+2*c)+l):(d=Math.max(0,-(o*r+a)),f=d>0?r:Math.min(Math.max(-r,-c),r),p=-d*d+f*(f+2*c)+l);else f=o>0?-r:r,d=Math.max(0,-(o*f+a)),p=-d*d+f*(f+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(gh).addScaledVector(Ha,f),p}intersectSphere(e,t){ki.subVectors(e.center,this.origin);let n=ki.dot(this.direction),s=ki.dot(ki)-n*n,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,t):this.at(a,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,o,a,c,l=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,f=this.origin;return l>=0?(n=(e.min.x-f.x)*l,s=(e.max.x-f.x)*l):(n=(e.max.x-f.x)*l,s=(e.min.x-f.x)*l),h>=0?(r=(e.min.y-f.y)*h,o=(e.max.y-f.y)*h):(r=(e.max.y-f.y)*h,o=(e.min.y-f.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),d>=0?(a=(e.min.z-f.z)*d,c=(e.max.z-f.z)*d):(a=(e.max.z-f.z)*d,c=(e.min.z-f.z)*d),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,ki)!==null}intersectTriangle(e,t,n,s,r){xh.subVectors(t,e),Wa.subVectors(n,e),vh.crossVectors(xh,Wa);let o=this.direction.dot(vh),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;vs.subVectors(this.origin,e);let c=a*this.direction.dot(Wa.crossVectors(vs,Wa));if(c<0)return null;let l=a*this.direction.dot(xh.cross(vs));if(l<0||c+l>o)return null;let h=-a*vs.dot(vh);return h<0?null:this.at(h/o,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Vt=class i{constructor(e,t,n,s,r,o,a,c,l,h,d,f,p,g,x,m){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,c,l,h,d,f,p,g,x,m)}set(e,t,n,s,r,o,a,c,l,h,d,f,p,g,x,m){let u=this.elements;return u[0]=e,u[4]=t,u[8]=n,u[12]=s,u[1]=r,u[5]=o,u[9]=a,u[13]=c,u[2]=l,u[6]=h,u[10]=d,u[14]=f,u[3]=p,u[7]=g,u[11]=x,u[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,s=1/kr.setFromMatrixColumn(e,0).length(),r=1/kr.setFromMatrixColumn(e,1).length(),o=1/kr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){let f=o*h,p=o*d,g=a*h,x=a*d;t[0]=c*h,t[4]=-c*d,t[8]=l,t[1]=p+g*l,t[5]=f-x*l,t[9]=-a*c,t[2]=x-f*l,t[6]=g+p*l,t[10]=o*c}else if(e.order==="YXZ"){let f=c*h,p=c*d,g=l*h,x=l*d;t[0]=f+x*a,t[4]=g*a-p,t[8]=o*l,t[1]=o*d,t[5]=o*h,t[9]=-a,t[2]=p*a-g,t[6]=x+f*a,t[10]=o*c}else if(e.order==="ZXY"){let f=c*h,p=c*d,g=l*h,x=l*d;t[0]=f-x*a,t[4]=-o*d,t[8]=g+p*a,t[1]=p+g*a,t[5]=o*h,t[9]=x-f*a,t[2]=-o*l,t[6]=a,t[10]=o*c}else if(e.order==="ZYX"){let f=o*h,p=o*d,g=a*h,x=a*d;t[0]=c*h,t[4]=g*l-p,t[8]=f*l+x,t[1]=c*d,t[5]=x*l+f,t[9]=p*l-g,t[2]=-l,t[6]=a*c,t[10]=o*c}else if(e.order==="YZX"){let f=o*c,p=o*l,g=a*c,x=a*l;t[0]=c*h,t[4]=x-f*d,t[8]=g*d+p,t[1]=d,t[5]=o*h,t[9]=-a*h,t[2]=-l*h,t[6]=p*d+g,t[10]=f-x*d}else if(e.order==="XZY"){let f=o*c,p=o*l,g=a*c,x=a*l;t[0]=c*h,t[4]=-d,t[8]=l*h,t[1]=f*d+x,t[5]=o*h,t[9]=p*d-g,t[2]=g*d-p,t[6]=a*h,t[10]=x*d+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(K1,e,Q1)}lookAt(e,t,n){let s=this.elements;return Fn.subVectors(e,t),Fn.lengthSq()===0&&(Fn.z=1),Fn.normalize(),_s.crossVectors(n,Fn),_s.lengthSq()===0&&(Math.abs(n.z)===1?Fn.x+=1e-4:Fn.z+=1e-4,Fn.normalize(),_s.crossVectors(n,Fn)),_s.normalize(),Xa.crossVectors(Fn,_s),s[0]=_s.x,s[4]=Xa.x,s[8]=Fn.x,s[1]=_s.y,s[5]=Xa.y,s[9]=Fn.y,s[2]=_s.z,s[6]=Xa.z,s[10]=Fn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],h=n[1],d=n[5],f=n[9],p=n[13],g=n[2],x=n[6],m=n[10],u=n[14],_=n[3],y=n[7],M=n[11],A=n[15],w=s[0],R=s[4],L=s[8],S=s[12],b=s[1],P=s[5],k=s[9],N=s[13],H=s[2],j=s[6],Y=s[10],K=s[14],X=s[3],se=s[7],fe=s[11],de=s[15];return r[0]=o*w+a*b+c*H+l*X,r[4]=o*R+a*P+c*j+l*se,r[8]=o*L+a*k+c*Y+l*fe,r[12]=o*S+a*N+c*K+l*de,r[1]=h*w+d*b+f*H+p*X,r[5]=h*R+d*P+f*j+p*se,r[9]=h*L+d*k+f*Y+p*fe,r[13]=h*S+d*N+f*K+p*de,r[2]=g*w+x*b+m*H+u*X,r[6]=g*R+x*P+m*j+u*se,r[10]=g*L+x*k+m*Y+u*fe,r[14]=g*S+x*N+m*K+u*de,r[3]=_*w+y*b+M*H+A*X,r[7]=_*R+y*P+M*j+A*se,r[11]=_*L+y*k+M*Y+A*fe,r[15]=_*S+y*N+M*K+A*de,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],o=e[1],a=e[5],c=e[9],l=e[13],h=e[2],d=e[6],f=e[10],p=e[14],g=e[3],x=e[7],m=e[11],u=e[15];return g*(+r*c*d-s*l*d-r*a*f+n*l*f+s*a*p-n*c*p)+x*(+t*c*p-t*l*f+r*o*f-s*o*p+s*l*h-r*c*h)+m*(+t*l*d-t*a*p-r*o*d+n*o*p+r*a*h-n*l*h)+u*(-s*a*h-t*c*d+t*a*f+s*o*d-n*o*f+n*c*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8],d=e[9],f=e[10],p=e[11],g=e[12],x=e[13],m=e[14],u=e[15],_=d*m*l-x*f*l+x*c*p-a*m*p-d*c*u+a*f*u,y=g*f*l-h*m*l-g*c*p+o*m*p+h*c*u-o*f*u,M=h*x*l-g*d*l+g*a*p-o*x*p-h*a*u+o*d*u,A=g*d*c-h*x*c-g*a*f+o*x*f+h*a*m-o*d*m,w=t*_+n*y+s*M+r*A;if(w===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let R=1/w;return e[0]=_*R,e[1]=(x*f*r-d*m*r-x*s*p+n*m*p+d*s*u-n*f*u)*R,e[2]=(a*m*r-x*c*r+x*s*l-n*m*l-a*s*u+n*c*u)*R,e[3]=(d*c*r-a*f*r-d*s*l+n*f*l+a*s*p-n*c*p)*R,e[4]=y*R,e[5]=(h*m*r-g*f*r+g*s*p-t*m*p-h*s*u+t*f*u)*R,e[6]=(g*c*r-o*m*r-g*s*l+t*m*l+o*s*u-t*c*u)*R,e[7]=(o*f*r-h*c*r+h*s*l-t*f*l-o*s*p+t*c*p)*R,e[8]=M*R,e[9]=(g*d*r-h*x*r-g*n*p+t*x*p+h*n*u-t*d*u)*R,e[10]=(o*x*r-g*a*r+g*n*l-t*x*l-o*n*u+t*a*u)*R,e[11]=(h*a*r-o*d*r-h*n*l+t*d*l+o*n*p-t*a*p)*R,e[12]=A*R,e[13]=(h*x*s-g*d*s+g*n*f-t*x*f-h*n*m+t*d*m)*R,e[14]=(g*a*s-o*x*s-g*n*c+t*x*c+o*n*m-t*a*m)*R,e[15]=(o*d*s-h*a*s+h*n*c-t*d*c-o*n*f+t*a*f)*R,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,o=e.x,a=e.y,c=e.z,l=r*o,h=r*a;return this.set(l*o+n,l*a-s*c,l*c+s*a,0,l*a+s*c,h*a+n,h*c-s*o,0,l*c-s*a,h*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,o){return this.set(1,n,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,o=t._y,a=t._z,c=t._w,l=r+r,h=o+o,d=a+a,f=r*l,p=r*h,g=r*d,x=o*h,m=o*d,u=a*d,_=c*l,y=c*h,M=c*d,A=n.x,w=n.y,R=n.z;return s[0]=(1-(x+u))*A,s[1]=(p+M)*A,s[2]=(g-y)*A,s[3]=0,s[4]=(p-M)*w,s[5]=(1-(f+u))*w,s[6]=(m+_)*w,s[7]=0,s[8]=(g+y)*R,s[9]=(m-_)*R,s[10]=(1-(f+x))*R,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements,r=kr.set(s[0],s[1],s[2]).length(),o=kr.set(s[4],s[5],s[6]).length(),a=kr.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],fi.copy(this);let l=1/r,h=1/o,d=1/a;return fi.elements[0]*=l,fi.elements[1]*=l,fi.elements[2]*=l,fi.elements[4]*=h,fi.elements[5]*=h,fi.elements[6]*=h,fi.elements[8]*=d,fi.elements[9]*=d,fi.elements[10]*=d,t.setFromRotationMatrix(fi),n.x=r,n.y=o,n.z=a,this}makePerspective(e,t,n,s,r,o,a=wi){let c=this.elements,l=2*r/(t-e),h=2*r/(n-s),d=(t+e)/(t-e),f=(n+s)/(n-s),p,g;if(a===wi)p=-(o+r)/(o-r),g=-2*o*r/(o-r);else if(a===ko)p=-o/(o-r),g=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=h,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,o,a=wi){let c=this.elements,l=1/(t-e),h=1/(n-s),d=1/(o-r),f=(t+e)*l,p=(n+s)*h,g,x;if(a===wi)g=(o+r)*d,x=-2*d;else if(a===ko)g=r*d,x=-1*d;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-f,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-p,c[2]=0,c[6]=0,c[10]=x,c[14]=-g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},kr=new V,fi=new Vt,K1=new V(0,0,0),Q1=new V(1,1,1),_s=new V,Xa=new V,Fn=new V,Ou=new Vt,Bu=new Jn,$n=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],h=s[9],d=s[2],f=s[6],p=s[10];switch(t){case"XYZ":this._y=Math.asin(ot(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-ot(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,p),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(ot(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-d,p),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-ot(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(f,p),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(ot(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(a,p));break;case"XZY":this._z=Math.asin(-ot(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Ou.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Ou,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Bu.setFromEuler(this),this.setFromQuaternion(Bu,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};$n.DEFAULT_ORDER="XYZ";var Ho=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},em=0,zu=new V,Vr=new Jn,Vi=new Vt,qa=new V,Fo=new V,tm=new V,nm=new Jn,ku=new V(1,0,0),Vu=new V(0,1,0),Gu=new V(0,0,1),Hu={type:"added"},im={type:"removed"},Gr={type:"childadded",child:null},_h={type:"childremoved",child:null},Kn=class i extends qi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:em++}),this.uuid=ca(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new V,t=new $n,n=new Jn,s=new V(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Vt},normalMatrix:{value:new $e}}),this.matrix=new Vt,this.matrixWorld=new Vt,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ho,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Vr.setFromAxisAngle(e,t),this.quaternion.multiply(Vr),this}rotateOnWorldAxis(e,t){return Vr.setFromAxisAngle(e,t),this.quaternion.premultiply(Vr),this}rotateX(e){return this.rotateOnAxis(ku,e)}rotateY(e){return this.rotateOnAxis(Vu,e)}rotateZ(e){return this.rotateOnAxis(Gu,e)}translateOnAxis(e,t){return zu.copy(e).applyQuaternion(this.quaternion),this.position.add(zu.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(ku,e)}translateY(e){return this.translateOnAxis(Vu,e)}translateZ(e){return this.translateOnAxis(Gu,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Vi.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?qa.copy(e):qa.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Fo.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Vi.lookAt(Fo,qa,this.up):Vi.lookAt(qa,Fo,this.up),this.quaternion.setFromRotationMatrix(Vi),s&&(Vi.extractRotation(s.matrixWorld),Vr.setFromRotationMatrix(Vi),this.quaternion.premultiply(Vr.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Hu),Gr.child=e,this.dispatchEvent(Gr),Gr.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(im),_h.child=e,this.dispatchEvent(_h),_h.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Vi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Vi.multiply(e.parent.matrixWorld)),e.applyMatrix4(Vi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Hu),Gr.child=e,this.dispatchEvent(Gr),Gr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Fo,e,tm),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Fo,nm,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let d=c[l];r(e.shapes,d)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(e.materials,this.material[c]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];s.animations.push(r(e.animations,c))}}if(t){let a=o(e.geometries),c=o(e.materials),l=o(e.textures),h=o(e.images),d=o(e.shapes),f=o(e.skeletons),p=o(e.animations),g=o(e.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),f.length>0&&(n.skeletons=f),p.length>0&&(n.animations=p),g.length>0&&(n.nodes=g)}return n.object=s,n;function o(a){let c=[];for(let l in a){let h=a[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}};Kn.DEFAULT_UP=new V(0,1,0);Kn.DEFAULT_MATRIX_AUTO_UPDATE=!0;Kn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ui=new V,Gi=new V,yh=new V,Hi=new V,Hr=new V,Wr=new V,Wu=new V,Mh=new V,bh=new V,Sh=new V,wh=new Mt,Th=new Mt,Eh=new Mt,bs=class i{constructor(e=new V,t=new V,n=new V){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),ui.subVectors(e,t),s.cross(ui);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){ui.subVectors(s,t),Gi.subVectors(n,t),yh.subVectors(e,t);let o=ui.dot(ui),a=ui.dot(Gi),c=ui.dot(yh),l=Gi.dot(Gi),h=Gi.dot(yh),d=o*l-a*a;if(d===0)return r.set(0,0,0),null;let f=1/d,p=(l*c-a*h)*f,g=(o*h-a*c)*f;return r.set(1-p-g,g,p)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Hi)===null?!1:Hi.x>=0&&Hi.y>=0&&Hi.x+Hi.y<=1}static getInterpolation(e,t,n,s,r,o,a,c){return this.getBarycoord(e,t,n,s,Hi)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Hi.x),c.addScaledVector(o,Hi.y),c.addScaledVector(a,Hi.z),c)}static getInterpolatedAttribute(e,t,n,s,r,o){return wh.setScalar(0),Th.setScalar(0),Eh.setScalar(0),wh.fromBufferAttribute(e,t),Th.fromBufferAttribute(e,n),Eh.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(wh,r.x),o.addScaledVector(Th,r.y),o.addScaledVector(Eh,r.z),o}static isFrontFacing(e,t,n,s){return ui.subVectors(n,t),Gi.subVectors(e,t),ui.cross(Gi).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return ui.subVectors(this.c,this.b),Gi.subVectors(this.a,this.b),ui.cross(Gi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,o,a;Hr.subVectors(s,n),Wr.subVectors(r,n),Mh.subVectors(e,n);let c=Hr.dot(Mh),l=Wr.dot(Mh);if(c<=0&&l<=0)return t.copy(n);bh.subVectors(e,s);let h=Hr.dot(bh),d=Wr.dot(bh);if(h>=0&&d<=h)return t.copy(s);let f=c*d-h*l;if(f<=0&&c>=0&&h<=0)return o=c/(c-h),t.copy(n).addScaledVector(Hr,o);Sh.subVectors(e,r);let p=Hr.dot(Sh),g=Wr.dot(Sh);if(g>=0&&p<=g)return t.copy(r);let x=p*l-c*g;if(x<=0&&l>=0&&g<=0)return a=l/(l-g),t.copy(n).addScaledVector(Wr,a);let m=h*g-p*d;if(m<=0&&d-h>=0&&p-g>=0)return Wu.subVectors(r,s),a=(d-h)/(d-h+(p-g)),t.copy(s).addScaledVector(Wu,a);let u=1/(m+x+f);return o=x*u,a=f*u,t.copy(n).addScaledVector(Hr,o).addScaledVector(Wr,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Gd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ys={h:0,s:0,l:0},Ya={h:0,s:0,l:0};function Ah(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var vt=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Bn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,lt.toWorkingColorSpace(this,t),this}setRGB(e,t,n,s=lt.workingColorSpace){return this.r=e,this.g=t,this.b=n,lt.toWorkingColorSpace(this,s),this}setHSL(e,t,n,s=lt.workingColorSpace){if(e=Y1(e,1),t=ot(t,0,1),n=ot(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=Ah(o,r,e+1/3),this.g=Ah(o,r,e),this.b=Ah(o,r,e-1/3)}return lt.toWorkingColorSpace(this,s),this}setStyle(e,t=Bn){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Bn){let n=Gd[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Wi(e.r),this.g=Wi(e.g),this.b=Wi(e.b),this}copyLinearToSRGB(e){return this.r=Zr(e.r),this.g=Zr(e.g),this.b=Zr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Bn){return lt.fromWorkingColorSpace(an.copy(this),e),Math.round(ot(an.r*255,0,255))*65536+Math.round(ot(an.g*255,0,255))*256+Math.round(ot(an.b*255,0,255))}getHexString(e=Bn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=lt.workingColorSpace){lt.fromWorkingColorSpace(an.copy(this),t);let n=an.r,s=an.g,r=an.b,o=Math.max(n,s,r),a=Math.min(n,s,r),c,l,h=(a+o)/2;if(a===o)c=0,l=0;else{let d=o-a;switch(l=h<=.5?d/(o+a):d/(2-o-a),o){case n:c=(s-r)/d+(s<r?6:0);break;case s:c=(r-n)/d+2;break;case r:c=(n-s)/d+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=lt.workingColorSpace){return lt.fromWorkingColorSpace(an.copy(this),t),e.r=an.r,e.g=an.g,e.b=an.b,e}getStyle(e=Bn){lt.fromWorkingColorSpace(an.copy(this),e);let t=an.r,n=an.g,s=an.b;return e!==Bn?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(ys),this.setHSL(ys.h+e,ys.s+t,ys.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(ys),e.getHSL(Ya);let n=hh(ys.h,Ya.h,t),s=hh(ys.s,Ya.s,t),r=hh(ys.l,Ya.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},an=new vt;vt.NAMES=Gd;var sm=0,cr=class extends qi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:sm++}),this.uuid=ca(),this.name="",this.type="Material",this.blending=sr,this.side=Xi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=rc,this.blendDst=oc,this.blendEquation=ws,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new vt(0,0,0),this.blendAlpha=0,this.depthFunc=rr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Uh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=nr,this.stencilZFail=nr,this.stencilZPass=nr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==sr&&(n.blending=this.blending),this.side!==Xi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==rc&&(n.blendSrc=this.blendSrc),this.blendDst!==oc&&(n.blendDst=this.blendDst),this.blendEquation!==ws&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==rr&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Uh&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==nr&&(n.stencilFail=this.stencilFail),this.stencilZFail!==nr&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==nr&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let c=r[a];delete c.metadata,o.push(c)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},Wo=class extends cr{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new vt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new $n,this.combine=Gh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var kt=new V,Za=new xt,zn=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Nh,this.updateRanges=[],this.gpuType=Ai,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Za.fromBufferAttribute(this,t),Za.applyMatrix3(e),this.setXY(t,Za.x,Za.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)kt.fromBufferAttribute(this,t),kt.applyMatrix3(e),this.setXYZ(t,kt.x,kt.y,kt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)kt.fromBufferAttribute(this,t),kt.applyMatrix4(e),this.setXYZ(t,kt.x,kt.y,kt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)kt.fromBufferAttribute(this,t),kt.applyNormalMatrix(e),this.setXYZ(t,kt.x,kt.y,kt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)kt.fromBufferAttribute(this,t),kt.transformDirection(e),this.setXYZ(t,kt.x,kt.y,kt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Do(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Tn(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Do(t,this.array)),t}setX(e,t){return this.normalized&&(t=Tn(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Do(t,this.array)),t}setY(e,t){return this.normalized&&(t=Tn(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Do(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Tn(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Do(t,this.array)),t}setW(e,t){return this.normalized&&(t=Tn(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Tn(t,this.array),n=Tn(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=Tn(t,this.array),n=Tn(n,this.array),s=Tn(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=Tn(t,this.array),n=Tn(n,this.array),s=Tn(s,this.array),r=Tn(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Nh&&(e.usage=this.usage),e}};var Xo=class extends zn{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var qo=class extends zn{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var dt=class extends zn{constructor(e,t,n){super(new Float32Array(e),t,n)}},rm=0,jn=new Vt,Ch=new Kn,Xr=new V,On=new Ts,Oo=new Ts,jt=new V,Rt=class i extends qi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:rm++}),this.uuid=ca(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(tf(e)?qo:Xo)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new $e().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return jn.makeRotationFromQuaternion(e),this.applyMatrix4(jn),this}rotateX(e){return jn.makeRotationX(e),this.applyMatrix4(jn),this}rotateY(e){return jn.makeRotationY(e),this.applyMatrix4(jn),this}rotateZ(e){return jn.makeRotationZ(e),this.applyMatrix4(jn),this}translate(e,t,n){return jn.makeTranslation(e,t,n),this.applyMatrix4(jn),this}scale(e,t,n){return jn.makeScale(e,t,n),this.applyMatrix4(jn),this}lookAt(e){return Ch.lookAt(e),Ch.updateMatrix(),this.applyMatrix4(Ch.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Xr).negate(),this.translate(Xr.x,Xr.y,Xr.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new dt(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ts);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new V(-1/0,-1/0,-1/0),new V(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];On.setFromBufferAttribute(r),this.morphTargetsRelative?(jt.addVectors(this.boundingBox.min,On.min),this.boundingBox.expandByPoint(jt),jt.addVectors(this.boundingBox.max,On.max),this.boundingBox.expandByPoint(jt)):(this.boundingBox.expandByPoint(On.min),this.boundingBox.expandByPoint(On.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Es);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new V,1/0);return}if(e){let n=this.boundingSphere.center;if(On.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];Oo.setFromBufferAttribute(a),this.morphTargetsRelative?(jt.addVectors(On.min,Oo.min),On.expandByPoint(jt),jt.addVectors(On.max,Oo.max),On.expandByPoint(jt)):(On.expandByPoint(Oo.min),On.expandByPoint(Oo.max))}On.getCenter(n);let s=0;for(let r=0,o=e.count;r<o;r++)jt.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(jt));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)jt.fromBufferAttribute(a,l),c&&(Xr.fromBufferAttribute(e,l),jt.add(Xr)),s=Math.max(s,n.distanceToSquared(jt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new zn(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],c=[];for(let L=0;L<n.count;L++)a[L]=new V,c[L]=new V;let l=new V,h=new V,d=new V,f=new xt,p=new xt,g=new xt,x=new V,m=new V;function u(L,S,b){l.fromBufferAttribute(n,L),h.fromBufferAttribute(n,S),d.fromBufferAttribute(n,b),f.fromBufferAttribute(r,L),p.fromBufferAttribute(r,S),g.fromBufferAttribute(r,b),h.sub(l),d.sub(l),p.sub(f),g.sub(f);let P=1/(p.x*g.y-g.x*p.y);isFinite(P)&&(x.copy(h).multiplyScalar(g.y).addScaledVector(d,-p.y).multiplyScalar(P),m.copy(d).multiplyScalar(p.x).addScaledVector(h,-g.x).multiplyScalar(P),a[L].add(x),a[S].add(x),a[b].add(x),c[L].add(m),c[S].add(m),c[b].add(m))}let _=this.groups;_.length===0&&(_=[{start:0,count:e.count}]);for(let L=0,S=_.length;L<S;++L){let b=_[L],P=b.start,k=b.count;for(let N=P,H=P+k;N<H;N+=3)u(e.getX(N+0),e.getX(N+1),e.getX(N+2))}let y=new V,M=new V,A=new V,w=new V;function R(L){A.fromBufferAttribute(s,L),w.copy(A);let S=a[L];y.copy(S),y.sub(A.multiplyScalar(A.dot(S))).normalize(),M.crossVectors(w,S);let P=M.dot(c[L])<0?-1:1;o.setXYZW(L,y.x,y.y,y.z,P)}for(let L=0,S=_.length;L<S;++L){let b=_[L],P=b.start,k=b.count;for(let N=P,H=P+k;N<H;N+=3)R(e.getX(N+0)),R(e.getX(N+1)),R(e.getX(N+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new zn(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,p=n.count;f<p;f++)n.setXYZ(f,0,0,0);let s=new V,r=new V,o=new V,a=new V,c=new V,l=new V,h=new V,d=new V;if(e)for(let f=0,p=e.count;f<p;f+=3){let g=e.getX(f+0),x=e.getX(f+1),m=e.getX(f+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,x),o.fromBufferAttribute(t,m),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),a.fromBufferAttribute(n,g),c.fromBufferAttribute(n,x),l.fromBufferAttribute(n,m),a.add(h),c.add(h),l.add(h),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(x,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let f=0,p=t.count;f<p;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),o.fromBufferAttribute(t,f+2),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)jt.fromBufferAttribute(e,t),jt.normalize(),e.setXYZ(t,jt.x,jt.y,jt.z)}toNonIndexed(){function e(a,c){let l=a.array,h=a.itemSize,d=a.normalized,f=new l.constructor(c.length*h),p=0,g=0;for(let x=0,m=c.length;x<m;x++){a.isInterleavedBufferAttribute?p=c[x]*a.data.stride+a.offset:p=c[x]*h;for(let u=0;u<h;u++)f[g++]=l[p++]}return new zn(f,h,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let a in s){let c=s[a],l=e(c,n);t.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let h=0,d=l.length;h<d;h++){let f=l[h],p=e(f,n);c.push(p)}t.morphAttributes[a]=c}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let d=0,f=l.length;d<f;d++){let p=l[d];h.push(p.toJSON(e.data))}h.length>0&&(s[c]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone(t));let s=e.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(t))}let r=e.morphAttributes;for(let l in r){let h=[],d=r[l];for(let f=0,p=d.length;f<p;f++)h.push(d[f].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let l=0,h=o.length;l<h;l++){let d=o[l];this.addGroup(d.start,d.count,d.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Xu=new Vt,er=new uc,ja=new Es,qu=new V,Ja=new V,$a=new V,Ka=new V,Rh=new V,Qa=new V,Yu=new V,ec=new V,pt=class extends Kn{constructor(e=new Rt,t=new Wo){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let a=this.morphTargetInfluences;if(r&&a){Qa.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let h=a[c],d=r[c];h!==0&&(Rh.fromBufferAttribute(d,e),o?Qa.addScaledVector(Rh,h):Qa.addScaledVector(Rh.sub(t),h))}t.add(Qa)}return t}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ja.copy(n.boundingSphere),ja.applyMatrix4(r),er.copy(e.ray).recast(e.near),!(ja.containsPoint(er.origin)===!1&&(er.intersectSphere(ja,qu)===null||er.origin.distanceToSquared(qu)>(e.far-e.near)**2))&&(Xu.copy(r).invert(),er.copy(e.ray).applyMatrix4(Xu),!(n.boundingBox!==null&&er.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,er)))}_computeIntersections(e,t,n){let s,r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,f=r.groups,p=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,x=f.length;g<x;g++){let m=f[g],u=o[m.materialIndex],_=Math.max(m.start,p.start),y=Math.min(a.count,Math.min(m.start+m.count,p.start+p.count));for(let M=_,A=y;M<A;M+=3){let w=a.getX(M),R=a.getX(M+1),L=a.getX(M+2);s=tc(this,u,e,n,l,h,d,w,R,L),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let g=Math.max(0,p.start),x=Math.min(a.count,p.start+p.count);for(let m=g,u=x;m<u;m+=3){let _=a.getX(m),y=a.getX(m+1),M=a.getX(m+2);s=tc(this,o,e,n,l,h,d,_,y,M),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let g=0,x=f.length;g<x;g++){let m=f[g],u=o[m.materialIndex],_=Math.max(m.start,p.start),y=Math.min(c.count,Math.min(m.start+m.count,p.start+p.count));for(let M=_,A=y;M<A;M+=3){let w=M,R=M+1,L=M+2;s=tc(this,u,e,n,l,h,d,w,R,L),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let g=Math.max(0,p.start),x=Math.min(c.count,p.start+p.count);for(let m=g,u=x;m<u;m+=3){let _=m,y=m+1,M=m+2;s=tc(this,o,e,n,l,h,d,_,y,M),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};function om(i,e,t,n,s,r,o,a){let c;if(e.side===Qt?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,e.side===Xi,a),c===null)return null;ec.copy(a),ec.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(ec);return l<t.near||l>t.far?null:{distance:l,point:ec.clone(),object:i}}function tc(i,e,t,n,s,r,o,a,c,l){i.getVertexPosition(a,Ja),i.getVertexPosition(c,$a),i.getVertexPosition(l,Ka);let h=om(i,e,t,n,Ja,$a,Ka,Yu);if(h){let d=new V;bs.getBarycoord(Yu,Ja,$a,Ka,d),s&&(h.uv=bs.getInterpolatedAttribute(s,a,c,l,d,new xt)),r&&(h.uv1=bs.getInterpolatedAttribute(r,a,c,l,d,new xt)),o&&(h.normal=bs.getInterpolatedAttribute(o,a,c,l,d,new V),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a,b:c,c:l,normal:new V,materialIndex:0};bs.getNormal(Ja,$a,Ka,f.normal),h.face=f,h.barycoord=d}return h}var Kr=class i extends Rt{constructor(e=1,t=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let c=[],l=[],h=[],d=[],f=0,p=0;g("z","y","x",-1,-1,n,t,e,o,r,0),g("z","y","x",1,-1,n,t,-e,o,r,1),g("x","z","y",1,1,e,n,t,s,o,2),g("x","z","y",1,-1,e,n,-t,s,o,3),g("x","y","z",1,-1,e,t,n,s,r,4),g("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new dt(l,3)),this.setAttribute("normal",new dt(h,3)),this.setAttribute("uv",new dt(d,2));function g(x,m,u,_,y,M,A,w,R,L,S){let b=M/R,P=A/L,k=M/2,N=A/2,H=w/2,j=R+1,Y=L+1,K=0,X=0,se=new V;for(let fe=0;fe<Y;fe++){let de=fe*P-N;for(let Be=0;Be<j;Be++){let Xe=Be*b-k;se[x]=Xe*_,se[m]=de*y,se[u]=H,l.push(se.x,se.y,se.z),se[x]=0,se[m]=0,se[u]=w>0?1:-1,h.push(se.x,se.y,se.z),d.push(Be/R),d.push(1-fe/L),K+=1}}for(let fe=0;fe<L;fe++)for(let de=0;de<R;de++){let Be=f+de+j*fe,Xe=f+de+j*(fe+1),J=f+(de+1)+j*(fe+1),oe=f+(de+1)+j*fe;c.push(Be,Xe,oe),c.push(Xe,J,oe),X+=6}a.addGroup(p,X,S),p+=X,f+=K}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function pr(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function fn(i){let e={};for(let t=0;t<i.length;t++){let n=pr(i[t]);for(let s in n)e[s]=n[s]}return e}function am(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function nf(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:lt.workingColorSpace}var Hd={clone:pr,merge:fn},cm=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,lm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Et=class extends cr{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=cm,this.fragmentShader=lm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=pr(e.uniforms),this.uniformsGroups=am(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},Yo=class extends Kn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Vt,this.projectionMatrix=new Vt,this.projectionMatrixInverse=new Vt,this.coordinateSystem=wi}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Ms=new V,Zu=new xt,ju=new xt,cn=class extends Yo{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=lc*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(lh*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return lc*2*Math.atan(Math.tan(lh*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Ms.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Ms.x,Ms.y).multiplyScalar(-e/Ms.z),Ms.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ms.x,Ms.y).multiplyScalar(-e/Ms.z)}getViewSize(e,t){return this.getViewBounds(e,Zu,ju),t.subVectors(ju,Zu)}setViewOffset(e,t,n,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(lh*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,t-=o.offsetY*n/l,s*=o.width/c,n*=o.height/l}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},qr=-90,Yr=1,dc=class extends Kn{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new cn(qr,Yr,e,t);s.layers=this.layers,this.add(s);let r=new cn(qr,Yr,e,t);r.layers=this.layers,this.add(r);let o=new cn(qr,Yr,e,t);o.layers=this.layers,this.add(o);let a=new cn(qr,Yr,e,t);a.layers=this.layers,this.add(a);let c=new cn(qr,Yr,e,t);c.layers=this.layers,this.add(c);let l=new cn(qr,Yr,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,o,a,c]=t;for(let l of t)this.remove(l);if(e===wi)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===ko)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,c,l,h]=this.children,d=e.getRenderTarget(),f=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;let x=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,o),e.setRenderTarget(n,2,s),e.render(t,a),e.setRenderTarget(n,3,s),e.render(t,c),e.setRenderTarget(n,4,s),e.render(t,l),n.texture.generateMipmaps=x,e.setRenderTarget(n,5,s),e.render(t,h),e.setRenderTarget(d,f,p),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},Zo=class extends hn{constructor(e,t,n,s,r,o,a,c,l,h){e=e!==void 0?e:[],t=t!==void 0?t:hr,super(e,t,n,s,r,o,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},pc=class extends En{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Zo(s,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:yn}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Kr(5,5,5),r=new Et({name:"CubemapFromEquirect",uniforms:pr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Qt,blending:ji});r.uniforms.tEquirect.value=t;let o=new pt(s,r),a=t.minFilter;return t.minFilter===kn&&(t.minFilter=yn),new dc(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t,n,s){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,s);e.setRenderTarget(r)}};var Qr=class extends Kn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new $n,this.environmentIntensity=1,this.environmentRotation=new $n,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}};var As=class extends hn{constructor(e=null,t=1,n=1,s,r,o,a,c,l=ln,h=ln,d,f){super(null,o,a,c,l,h,s,r,d,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Ih=new V,hm=new V,fm=new $e,Si=class{constructor(e=new V(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=Ih.subVectors(n,t).cross(hm.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(Ih),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||fm.getNormalMatrix(e),s=this.coplanarPoint(Ih).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},tr=new Es,nc=new V,jo=class{constructor(e=new Si,t=new Si,n=new Si,s=new Si,r=new Si,o=new Si){this.planes=[e,t,n,s,r,o]}set(e,t,n,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=wi){let n=this.planes,s=e.elements,r=s[0],o=s[1],a=s[2],c=s[3],l=s[4],h=s[5],d=s[6],f=s[7],p=s[8],g=s[9],x=s[10],m=s[11],u=s[12],_=s[13],y=s[14],M=s[15];if(n[0].setComponents(c-r,f-l,m-p,M-u).normalize(),n[1].setComponents(c+r,f+l,m+p,M+u).normalize(),n[2].setComponents(c+o,f+h,m+g,M+_).normalize(),n[3].setComponents(c-o,f-h,m-g,M-_).normalize(),n[4].setComponents(c-a,f-d,m-x,M-y).normalize(),t===wi)n[5].setComponents(c+a,f+d,m+x,M+y).normalize();else if(t===ko)n[5].setComponents(a,d,x,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),tr.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),tr.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(tr)}intersectsSprite(e){return tr.center.set(0,0,0),tr.radius=.7071067811865476,tr.applyMatrix4(e.matrixWorld),this.intersectsSphere(tr)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(nc.x=s.normal.x>0?e.max.x:e.min.x,nc.y=s.normal.y>0?e.max.y:e.min.y,nc.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(nc)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Oe=class extends Kn{constructor(){super(),this.isGroup=!0,this.type="Group"}};var Yi=class extends hn{constructor(e,t,n,s,r,o,a,c,l){super(e,t,n,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}},Jo=class extends hn{constructor(e,t,n,s,r,o,a,c,l,h=ir){if(h!==ir&&h!==or)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===ir&&(n=Is),n===void 0&&h===or&&(n=ur),super(null,s,r,o,a,c,h,n,l),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=a!==void 0?a:ln,this.minFilter=c!==void 0?c:ln,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}};var Zi=class i extends Rt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(n),c=Math.floor(s),l=a+1,h=c+1,d=e/a,f=t/c,p=[],g=[],x=[],m=[];for(let u=0;u<h;u++){let _=u*f-o;for(let y=0;y<l;y++){let M=y*d-r;g.push(M,-_,0),x.push(0,0,1),m.push(y/a),m.push(1-u/c)}}for(let u=0;u<c;u++)for(let _=0;_<a;_++){let y=_+l*u,M=_+l*(u+1),A=_+1+l*(u+1),w=_+1+l*u;p.push(y,M,w),p.push(M,A,w)}this.setIndex(p),this.setAttribute("position",new dt(g,3)),this.setAttribute("normal",new dt(x,3)),this.setAttribute("uv",new dt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var $o=class i extends Rt{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(o+a,Math.PI),l=0,h=[],d=new V,f=new V,p=[],g=[],x=[],m=[];for(let u=0;u<=n;u++){let _=[],y=u/n,M=0;u===0&&o===0?M=.5/t:u===n&&c===Math.PI&&(M=-.5/t);for(let A=0;A<=t;A++){let w=A/t;d.x=-e*Math.cos(s+w*r)*Math.sin(o+y*a),d.y=e*Math.cos(o+y*a),d.z=e*Math.sin(s+w*r)*Math.sin(o+y*a),g.push(d.x,d.y,d.z),f.copy(d).normalize(),x.push(f.x,f.y,f.z),m.push(w+M,1-y),_.push(l++)}h.push(_)}for(let u=0;u<n;u++)for(let _=0;_<t;_++){let y=h[u][_+1],M=h[u][_],A=h[u+1][_],w=h[u+1][_+1];(u!==0||o>0)&&p.push(y,M,w),(u!==n-1||c<Math.PI)&&p.push(M,A,w)}this.setIndex(p),this.setAttribute("position",new dt(g,3)),this.setAttribute("normal",new dt(x,3)),this.setAttribute("uv",new dt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var mc=class extends cr{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Ad,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},gc=class extends cr{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function ic(i,e,t){return!i||!t&&i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function um(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var lr=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=t[++n],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(n=2,r=a);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=t[--n-1],e>=r)break e}o=n,n=0;break t}break n}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},xc=class extends lr{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ph,endingEnd:Ph}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],c=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Lh:r=e,a=2*t-n;break;case Dh:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Lh:o=e,c=2*n-t;break;case Dh:o=1,c=n+s[1]-s[0];break;default:o=e-1,c=t}let l=(n-t)*.5,h=this.valueSize;this._weightPrev=l/(t-a),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,h=this._offsetPrev,d=this._offsetNext,f=this._weightPrev,p=this._weightNext,g=(n-t)/(s-t),x=g*g,m=x*g,u=-f*m+2*f*x-f*g,_=(1+f)*m+(-1.5-2*f)*x+(-.5+f)*g+1,y=(-1-p)*m+(1.5+p)*x+.5*g,M=p*m-p*x;for(let A=0;A!==a;++A)r[A]=u*o[h+A]+_*o[l+A]+y*o[c+A]+M*o[d+A];return r}},vc=class extends lr{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,h=(n-t)/(s-t),d=1-h;for(let f=0;f!==a;++f)r[f]=o[l+f]*d+o[c+f]*h;return r}},_c=class extends lr{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Qn=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=ic(t,this.TimeBufferType),this.values=ic(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:ic(e.times,Array),values:ic(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new _c(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new vc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new xc(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Bo:t=this.InterpolantFactoryMethodDiscrete;break;case cc:t=this.InterpolantFactoryMethodLinear;break;case sc:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Bo;case this.InterpolantFactoryMethodLinear:return cc;case this.InterpolantFactoryMethodSmooth:return sc}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e}return this}trim(e,t){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,c),e=!1;break}if(o!==null&&o>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,c,o),e=!1;break}o=c}if(s!==void 0&&um(s))for(let a=0,c=s.length;a!==c;++a){let l=s[a];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===sc,r=e.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=e[a],h=e[a+1];if(l!==h&&(a!==1||l!==e[0]))if(s)c=!0;else{let d=a*n,f=d-n,p=d+n;for(let g=0;g!==n;++g){let x=t[d+g];if(x!==t[f+g]||x!==t[p+g]){c=!0;break}}}if(c){if(a!==o){e[o]=e[a];let d=a*n,f=o*n;for(let p=0;p!==n;++p)t[f+p]=t[d+p]}++o}}if(r>0){e[o]=e[r];for(let a=r*n,c=o*n,l=0;l!==n;++l)t[c+l]=t[a+l];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};Qn.prototype.TimeBufferType=Float32Array;Qn.prototype.ValueBufferType=Float32Array;Qn.prototype.DefaultInterpolation=cc;var Cs=class extends Qn{constructor(e,t,n){super(e,t,n)}};Cs.prototype.ValueTypeName="bool";Cs.prototype.ValueBufferType=Array;Cs.prototype.DefaultInterpolation=Bo;Cs.prototype.InterpolantFactoryMethodLinear=void 0;Cs.prototype.InterpolantFactoryMethodSmooth=void 0;var yc=class extends Qn{};yc.prototype.ValueTypeName="color";var Mc=class extends Qn{};Mc.prototype.ValueTypeName="number";var bc=class extends lr{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-t)/(s-t),l=e*a;for(let h=l+a;l!==h;l+=4)Jn.slerpFlat(r,0,o,l-a,o,l,c);return r}},Ko=class extends Qn{InterpolantFactoryMethodLinear(e){return new bc(this.times,this.values,this.getValueSize(),e)}};Ko.prototype.ValueTypeName="quaternion";Ko.prototype.InterpolantFactoryMethodSmooth=void 0;var Rs=class extends Qn{constructor(e,t,n){super(e,t,n)}};Rs.prototype.ValueTypeName="string";Rs.prototype.ValueBufferType=Array;Rs.prototype.DefaultInterpolation=Bo;Rs.prototype.InterpolantFactoryMethodLinear=void 0;Rs.prototype.InterpolantFactoryMethodSmooth=void 0;var Sc=class extends Qn{};Sc.prototype.ValueTypeName="vector";var Fh={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(this.files[i]=e)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}},wc=class{constructor(e,t,n){let s=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,d){return l.push(h,d),this},this.removeHandler=function(h){let d=l.indexOf(h);return d!==-1&&l.splice(d,2),this},this.getHandler=function(h){for(let d=0,f=l.length;d<f;d+=2){let p=l[d],g=l[d+1];if(p.global&&(p.lastIndex=0),p.test(h))return g}return null}}},Wd=new wc,eo=class{constructor(e){this.manager=e!==void 0?e:Wd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}};eo.DEFAULT_MATERIAL_NAME="__DEFAULT";var Tc=class extends eo{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=Fh.get(e);if(o!==void 0)return r.manager.itemStart(e),setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0),o;let a=Jr("img");function c(){h(),Fh.add(e,this),t&&t(this),r.manager.itemEnd(e)}function l(d){h(),s&&s(d),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){a.removeEventListener("load",c,!1),a.removeEventListener("error",l,!1)}return a.addEventListener("load",c,!1),a.addEventListener("error",l,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),r.manager.itemStart(e),a.src=e,a}};var Qo=class extends eo{constructor(e){super(e)}load(e,t,n,s){let r=new hn,o=new Tc(this.manager);return o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(e,function(a){r.image=a,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}};var to=class extends Yo{constructor(e=-1,t=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,o=n+e,a=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}};var Ec=class extends cn{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}};var sf="\\[\\]\\.:\\/",dm=new RegExp("["+sf+"]","g"),rf="[^"+sf+"]",pm="[^"+sf.replace("\\.","")+"]",mm=/((?:WC+[\/:])*)/.source.replace("WC",rf),gm=/(WCOD+)?/.source.replace("WCOD",pm),xm=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",rf),vm=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",rf),_m=new RegExp("^"+mm+gm+xm+vm+"$"),ym=["material","materials","bones","map"],Oh=class{constructor(e,t,n){let s=n||At.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},At=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(dm,"")}static parseTrackName(e){let t=_m.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);ym.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let c=n(a.children);if(c)return c}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===l){l=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let o=e[s];if(o===void 0){let l=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};At.Composite=Oh;At.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};At.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};At.prototype.GetterByBindingType=[At.prototype._getValue_direct,At.prototype._getValue_array,At.prototype._getValue_arrayElement,At.prototype._getValue_toArray];At.prototype.SetterByBindingTypeAndVersioning=[[At.prototype._setValue_direct,At.prototype._setValue_direct_setNeedsUpdate,At.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[At.prototype._setValue_array,At.prototype._setValue_array_setNeedsUpdate,At.prototype._setValue_array_setMatrixWorldNeedsUpdate],[At.prototype._setValue_arrayElement,At.prototype._setValue_arrayElement_setNeedsUpdate,At.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[At.prototype._setValue_fromArray,At.prototype._setValue_fromArray_setNeedsUpdate,At.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Y_=new Float32Array(1);function of(i,e,t,n){let s=Mm(n);switch(t){case Yh:return i*e;case jh:return i*e;case Jh:return i*e*2;case na:return i*e/s.components*s.byteLength;case Vc:return i*e/s.components*s.byteLength;case $h:return i*e*2/s.components*s.byteLength;case Gc:return i*e*2/s.components*s.byteLength;case Zh:return i*e*3/s.components*s.byteLength;case ei:return i*e*4/s.components*s.byteLength;case Hc:return i*e*4/s.components*s.byteLength;case ia:case sa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case ra:case oa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Xc:case Yc:return Math.max(i,16)*Math.max(e,8)/4;case Wc:case qc:return Math.max(i,8)*Math.max(e,8)/2;case Zc:case jc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Jc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case $c:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Kc:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Qc:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case el:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case tl:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case nl:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case il:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case sl:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case rl:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case ol:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case al:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case cl:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case ll:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case hl:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case aa:case fl:case ul:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Kh:case dl:return Math.ceil(i/4)*Math.ceil(e/4)*8;case pl:case ml:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Mm(i){switch(i){case Ei:case Wh:return{byteLength:1,components:1};case no:case Xh:case io:return{byteLength:2,components:1};case zc:case kc:return{byteLength:2,components:4};case Is:case Bc:case Ai:return{byteLength:4,components:1};case qh:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Ac}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Ac);function p0(){let i=null,e=!1,t=null,n=null;function s(r,o){t(r,o),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function bm(i){let e=new WeakMap;function t(a,c){let l=a.array,h=a.usage,d=l.byteLength,f=i.createBuffer();i.bindBuffer(c,f),i.bufferData(c,l,h),a.onUploadCallback();let p;if(l instanceof Float32Array)p=i.FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?p=i.HALF_FLOAT:p=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)p=i.SHORT;else if(l instanceof Uint32Array)p=i.UNSIGNED_INT;else if(l instanceof Int32Array)p=i.INT;else if(l instanceof Int8Array)p=i.BYTE;else if(l instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:f,type:p,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:d}}function n(a,c,l){let h=c.array,d=c.updateRanges;if(i.bindBuffer(l,a),d.length===0)i.bufferSubData(l,0,h);else{d.sort((p,g)=>p.start-g.start);let f=0;for(let p=1;p<d.length;p++){let g=d[f],x=d[p];x.start<=g.start+g.count+1?g.count=Math.max(g.count,x.start+x.count-g.start):(++f,d[f]=x)}d.length=f+1;for(let p=0,g=d.length;p<g;p++){let x=d[p];i.bufferSubData(l,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let c=e.get(a);c&&(i.deleteBuffer(c.buffer),e.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let l=e.get(a);if(l===void 0)e.set(a,t(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:s,remove:r,update:o}}var Sm=`#ifdef USE_ALPHAHASH
if (diffuseColor.a<getAlphaHashThreshold(vPosition)) discard;
#endif`,wm=`#ifdef USE_ALPHAHASH
const float ALPHA_HASH_SCALE=0.05;
float hash2D(vec2 value){
return fract(1.0e4*sin(17.0*value.x+0.1*value.y)*(0.1+abs(sin(13.0*value.y+value.x))));
}
float hash3D(vec3 value){
return hash2D(vec2(hash2D(value.xy),value.z));
}
float getAlphaHashThreshold(vec3 position){
float maxDeriv=max(
length(dFdx(position.xyz)),
length(dFdy(position.xyz))
);
float pixScale=1.0/(ALPHA_HASH_SCALE*maxDeriv);
vec2 pixScales=vec2(
exp2(floor(log2(pixScale))),
exp2(ceil(log2(pixScale)))
);
vec2 alpha=vec2(
hash3D(floor(pixScales.x*position.xyz)),
hash3D(floor(pixScales.y*position.xyz))
);
float lerpFactor=fract(log2(pixScale));
float x=(1.0-lerpFactor)*alpha.x+lerpFactor*alpha.y;
float a=min(lerpFactor,1.0-lerpFactor);
vec3 cases=vec3(
x*x/(2.0*a*(1.0-a)),
(x-0.5*a)/(1.0-a),
1.0-((1.0-x)*(1.0-x)/(2.0*a*(1.0-a)))
);
float threshold=(x<(1.0-a))
? ((x<a)?cases.x:cases.y)
: cases.z;
return clamp(threshold ,1.0e-6,1.0);
}
#endif`,Tm=`#ifdef USE_ALPHAMAP
diffuseColor.a*=texture2D(alphaMap,vAlphaMapUv).g;
#endif`,Em=`#ifdef USE_ALPHAMAP
uniform sampler2D alphaMap;
#endif`,Am=`#ifdef USE_ALPHATEST
#ifdef ALPHA_TO_COVERAGE
diffuseColor.a=smoothstep(alphaTest,alphaTest+fwidth(diffuseColor.a),diffuseColor.a);
if (diffuseColor.a==0.0) discard;
#else
if (diffuseColor.a<alphaTest) discard;
#endif
#endif`,Cm=`#ifdef USE_ALPHATEST
uniform float alphaTest;
#endif`,Rm=`#ifdef USE_AOMAP
float ambientOcclusion=(texture2D(aoMap,vAoMapUv).r-1.0)*aoMapIntensity+1.0;
reflectedLight.indirectDiffuse*=ambientOcclusion;
#if defined(USE_CLEARCOAT) 
clearcoatSpecularIndirect*=ambientOcclusion;
#endif
#if defined(USE_SHEEN) 
sheenSpecularIndirect*=ambientOcclusion;
#endif
#if defined(USE_ENVMAP)&&defined(STANDARD)
float dotNV=saturate(dot(geometryNormal,geometryViewDir));
reflectedLight.indirectSpecular*=computeSpecularOcclusion(dotNV,ambientOcclusion,material.roughness);
#endif
#endif`,Im=`#ifdef USE_AOMAP
uniform sampler2D aoMap;
uniform float aoMapIntensity;
#endif`,Pm=`#ifdef USE_BATCHING
#if!defined(GL_ANGLE_multi_draw)
#define gl_DrawID _gl_DrawID
uniform int _gl_DrawID;
#endif
uniform highp sampler2D batchingTexture;
uniform highp usampler2D batchingIdTexture;
mat4 getBatchingMatrix(const in float i){
int size=textureSize(batchingTexture,0).x;
int j=int(i)*4;
int x=j%size;
int y=j/size;
vec4 v1=texelFetch(batchingTexture,ivec2(x,y),0);
vec4 v2=texelFetch(batchingTexture,ivec2(x+1,y),0);
vec4 v3=texelFetch(batchingTexture,ivec2(x+2,y),0);
vec4 v4=texelFetch(batchingTexture,ivec2(x+3,y),0);
return mat4(v1,v2,v3,v4);
}
float getIndirectIndex(const in int i){
int size=textureSize(batchingIdTexture,0).x;
int x=i%size;
int y=i/size;
return float(texelFetch(batchingIdTexture,ivec2(x,y),0).r);
}
#endif
#ifdef USE_BATCHING_COLOR
uniform sampler2D batchingColorTexture;
vec3 getBatchingColor(const in float i){
int size=textureSize(batchingColorTexture,0).x;
int j=int(i);
int x=j%size;
int y=j/size;
return texelFetch(batchingColorTexture,ivec2(x,y),0).rgb;
}
#endif`,Lm=`#ifdef USE_BATCHING
mat4 batchingMatrix=getBatchingMatrix(getIndirectIndex(gl_DrawID));
#endif`,Dm=`vec3 transformed=vec3(position);
#ifdef USE_ALPHAHASH
vPosition=vec3(position);
#endif`,Um=`vec3 objectNormal=vec3(normal);
#ifdef USE_TANGENT
vec3 objectTangent=vec3(tangent.xyz);
#endif`,Nm=`float G_BlinnPhong_Implicit(){
return 0.25;
}
float D_BlinnPhong(const in float shininess,const in float dotNH){
return RECIPROCAL_PI*(shininess*0.5+1.0)*pow(dotNH,shininess);
}
vec3 BRDF_BlinnPhong(const in vec3 lightDir,const in vec3 viewDir,const in vec3 normal,const in vec3 specularColor,const in float shininess){
vec3 halfDir=normalize(lightDir+viewDir);
float dotNH=saturate(dot(normal,halfDir));
float dotVH=saturate(dot(viewDir,halfDir));
vec3 F=F_Schlick(specularColor,1.0,dotVH);
float G=G_BlinnPhong_Implicit();
float D=D_BlinnPhong(shininess,dotNH);
return F*(G*D);
} // validated`,Fm=`#ifdef USE_IRIDESCENCE
const mat3 XYZ_TO_REC709=mat3(
 3.2404542,-0.9692660, 0.0556434,
-1.5371385, 1.8760108,-0.2040259,
-0.4985314, 0.0415560, 1.0572252
);
vec3 Fresnel0ToIor(vec3 fresnel0){
vec3 sqrtF0=sqrt(fresnel0);
return (vec3(1.0)+sqrtF0)/(vec3(1.0)-sqrtF0);
}
vec3 IorToFresnel0(vec3 transmittedIor,float incidentIor){
return pow2((transmittedIor-vec3(incidentIor))/(transmittedIor+vec3(incidentIor)));
}
float IorToFresnel0(float transmittedIor,float incidentIor){
return pow2((transmittedIor-incidentIor)/(transmittedIor+incidentIor));
}
vec3 evalSensitivity(float OPD,vec3 shift){
float phase=2.0*PI*OPD*1.0e-9;
vec3 val=vec3(5.4856e-13,4.4201e-13,5.2481e-13);
vec3 pos=vec3(1.6810e+06,1.7953e+06,2.2084e+06);
vec3 var=vec3(4.3278e+09,9.3046e+09,6.6121e+09);
vec3 xyz=val*sqrt(2.0*PI*var)*cos(pos*phase+shift)*exp(- pow2(phase)*var);
xyz.x+=9.7470e-14*sqrt(2.0*PI*4.5282e+09)*cos(2.2399e+06*phase+shift[ 0 ])*exp(- 4.5282e+09*pow2(phase));
xyz/=1.0685e-7;
vec3 rgb=XYZ_TO_REC709*xyz;
return rgb;
}
vec3 evalIridescence(float outsideIOR,float eta2,float cosTheta1,float thinFilmThickness,vec3 baseF0){
vec3 I;
float iridescenceIOR=mix(outsideIOR,eta2,smoothstep(0.0,0.03,thinFilmThickness));
float sinTheta2Sq=pow2(outsideIOR/iridescenceIOR)*(1.0-pow2(cosTheta1));
float cosTheta2Sq=1.0-sinTheta2Sq;
if (cosTheta2Sq<0.0){
return vec3(1.0);
}
float cosTheta2=sqrt(cosTheta2Sq);
float R0=IorToFresnel0(iridescenceIOR,outsideIOR);
float R12=F_Schlick(R0,1.0,cosTheta1);
float T121=1.0-R12;
float phi12=0.0;
if (iridescenceIOR<outsideIOR) phi12=PI;
float phi21=PI-phi12;
vec3 baseIOR=Fresnel0ToIor(clamp(baseF0,0.0,0.9999));		vec3 R1=IorToFresnel0(baseIOR,iridescenceIOR);
vec3 R23=F_Schlick(R1,1.0,cosTheta2);
vec3 phi23=vec3(0.0);
if (baseIOR[ 0 ]<iridescenceIOR) phi23[ 0 ]=PI;
if (baseIOR[ 1 ]<iridescenceIOR) phi23[ 1 ]=PI;
if (baseIOR[ 2 ]<iridescenceIOR) phi23[ 2 ]=PI;
float OPD=2.0*iridescenceIOR*thinFilmThickness*cosTheta2;
vec3 phi=vec3(phi21)+phi23;
vec3 R123=clamp(R12*R23,1e-5,0.9999);
vec3 r123=sqrt(R123);
vec3 Rs=pow2(T121)*R23/(vec3(1.0)-R123);
vec3 C0=R12+Rs;
I=C0;
vec3 Cm=Rs-T121;
for (int m=1;m<=2;++ m){
Cm*=r123;
vec3 Sm=2.0*evalSensitivity(float(m)*OPD,float(m)*phi);
I+=Cm*Sm;
}
return max(I,vec3(0.0));
}
#endif`,Om=`#ifdef USE_BUMPMAP
uniform sampler2D bumpMap;
uniform float bumpScale;
vec2 dHdxy_fwd(){
vec2 dSTdx=dFdx(vBumpMapUv);
vec2 dSTdy=dFdy(vBumpMapUv);
float Hll=bumpScale*texture2D(bumpMap,vBumpMapUv).x;
float dBx=bumpScale*texture2D(bumpMap,vBumpMapUv+dSTdx).x-Hll;
float dBy=bumpScale*texture2D(bumpMap,vBumpMapUv+dSTdy).x-Hll;
return vec2(dBx,dBy);
}
vec3 perturbNormalArb(vec3 surf_pos,vec3 surf_norm,vec2 dHdxy,float faceDirection){
vec3 vSigmaX=normalize(dFdx(surf_pos.xyz));
vec3 vSigmaY=normalize(dFdy(surf_pos.xyz));
vec3 vN=surf_norm;
vec3 R1=cross(vSigmaY,vN);
vec3 R2=cross(vN,vSigmaX);
float fDet=dot(vSigmaX,R1)*faceDirection;
vec3 vGrad=sign(fDet)*(dHdxy.x*R1+dHdxy.y*R2);
return normalize(abs(fDet)*surf_norm-vGrad);
}
#endif`,Bm=`#if NUM_CLIPPING_PLANES>0
vec4 plane;
#ifdef ALPHA_TO_COVERAGE
float distanceToPlane,distanceGradient;
float clipOpacity=1.0;
#pragma unroll_loop_start
for (int i=0;i<UNION_CLIPPING_PLANES;i ++){
plane=clippingPlanes[ i ];
distanceToPlane=- dot(vClipPosition,plane.xyz)+plane.w;
distanceGradient=fwidth(distanceToPlane)/2.0;
clipOpacity*=smoothstep(- distanceGradient,distanceGradient,distanceToPlane);
if (clipOpacity==0.0) discard;
}
#pragma unroll_loop_end
#if UNION_CLIPPING_PLANES<NUM_CLIPPING_PLANES
float unionClipOpacity=1.0;
#pragma unroll_loop_start
for (int i=UNION_CLIPPING_PLANES;i<NUM_CLIPPING_PLANES;i ++){
plane=clippingPlanes[ i ];
distanceToPlane=- dot(vClipPosition,plane.xyz)+plane.w;
distanceGradient=fwidth(distanceToPlane)/2.0;
unionClipOpacity*=1.0-smoothstep(- distanceGradient,distanceGradient,distanceToPlane);
}
#pragma unroll_loop_end
clipOpacity*=1.0-unionClipOpacity;
#endif
diffuseColor.a*=clipOpacity;
if (diffuseColor.a==0.0) discard;
#else
#pragma unroll_loop_start
for (int i=0;i<UNION_CLIPPING_PLANES;i ++){
plane=clippingPlanes[ i ];
if (dot(vClipPosition,plane.xyz)>plane.w) discard;
}
#pragma unroll_loop_end
#if UNION_CLIPPING_PLANES<NUM_CLIPPING_PLANES
bool clipped=true;
#pragma unroll_loop_start
for (int i=UNION_CLIPPING_PLANES;i<NUM_CLIPPING_PLANES;i ++){
plane=clippingPlanes[ i ];
clipped=(dot(vClipPosition,plane.xyz)>plane.w)&&clipped;
}
#pragma unroll_loop_end
if (clipped) discard;
#endif
#endif
#endif`,zm=`#if NUM_CLIPPING_PLANES>0
varying vec3 vClipPosition;
uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,km=`#if NUM_CLIPPING_PLANES>0
varying vec3 vClipPosition;
#endif`,Vm=`#if NUM_CLIPPING_PLANES>0
vClipPosition=- mvPosition.xyz;
#endif`,Gm=`#if defined(USE_COLOR_ALPHA)
diffuseColor*=vColor;
#elif defined(USE_COLOR)
diffuseColor.rgb*=vColor;
#endif`,Hm=`#if defined(USE_COLOR_ALPHA)
varying vec4 vColor;
#elif defined(USE_COLOR)
varying vec3 vColor;
#endif`,Wm=`#if defined(USE_COLOR_ALPHA)
varying vec4 vColor;
#elif defined(USE_COLOR)||defined(USE_INSTANCING_COLOR)||defined(USE_BATCHING_COLOR)
varying vec3 vColor;
#endif`,Xm=`#if defined(USE_COLOR_ALPHA)
vColor=vec4(1.0);
#elif defined(USE_COLOR)||defined(USE_INSTANCING_COLOR)||defined(USE_BATCHING_COLOR)
vColor=vec3(1.0);
#endif
#ifdef USE_COLOR
vColor*=color;
#endif
#ifdef USE_INSTANCING_COLOR
vColor.xyz*=instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
vec3 batchingColor=getBatchingColor(getIndirectIndex(gl_DrawID));
vColor.xyz*=batchingColor.xyz;
#endif`,qm=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate(a) clamp(a,0.0,1.0)
#endif
#define whiteComplement(a) (1.0-saturate(a))
float pow2(const in float x){ return x*x;}
vec3 pow2(const in vec3 x){ return x*x;}
float pow3(const in float x){ return x*x*x;}
float pow4(const in float x){ float x2=x*x;return x2*x2;}
float max3(const in vec3 v){ return max(max(v.x,v.y),v.z);}
float average(const in vec3 v){ return dot(v,vec3(0.3333333));}
highp float rand(const in vec2 uv){
const highp float a=12.9898,b=78.233,c=43758.5453;
highp float dt=dot(uv.xy,vec2(a,b)),sn=mod(dt,PI);
return fract(sin(sn)*c);
}
#ifdef HIGH_PRECISION
float precisionSafeLength(vec3 v){ return length(v);}
#else
float precisionSafeLength(vec3 v){
float maxComponent=max3(abs(v));
return length(v/maxComponent)*maxComponent;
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
return normalize((matrix*vec4(dir,0.0)).xyz);
}
vec3 inverseTransformDirection(in vec3 dir,in mat4 matrix){
return normalize((vec4(dir,0.0)*matrix).xyz);
}
mat3 transposeMat3(const in mat3 m){
mat3 tmp;
tmp[ 0 ]=vec3(m[ 0 ].x,m[ 1 ].x,m[ 2 ].x);
tmp[ 1 ]=vec3(m[ 0 ].y,m[ 1 ].y,m[ 2 ].y);
tmp[ 2 ]=vec3(m[ 0 ].z,m[ 1 ].z,m[ 2 ].z);
return tmp;
}
bool isPerspectiveMatrix(mat4 m){
return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv(in vec3 dir){
float u=atan(dir.z,dir.x)*RECIPROCAL_PI2+0.5;
float v=asin(clamp(dir.y,- 1.0,1.0))*RECIPROCAL_PI+0.5;
return vec2(u,v);
}
vec3 BRDF_Lambert(const in vec3 diffuseColor){
return RECIPROCAL_PI*diffuseColor;
}
vec3 F_Schlick(const in vec3 f0,const in float f90,const in float dotVH){
float fresnel=exp2((- 5.55473*dotVH-6.98316)*dotVH);
return f0*(1.0-fresnel)+(f90*fresnel);
}
float F_Schlick(const in float f0,const in float f90,const in float dotVH){
float fresnel=exp2((- 5.55473*dotVH-6.98316)*dotVH);
return f0*(1.0-fresnel)+(f90*fresnel);
} // validated`,Ym=`#ifdef ENVMAP_TYPE_CUBE_UV
#define cubeUV_minMipLevel 4.0
#define cubeUV_minTileSize 16.0
float getFace(vec3 direction){
vec3 absDirection=abs(direction);
float face=- 1.0;
if (absDirection.x>absDirection.z){
if (absDirection.x>absDirection.y)
face=direction.x>0.0?0.0:3.0;
else
face=direction.y>0.0?1.0:4.0;
} else{
if (absDirection.z>absDirection.y)
face=direction.z>0.0?2.0:5.0;
else
face=direction.y>0.0?1.0:4.0;
}
return face;
}
vec2 getUV(vec3 direction,float face){
vec2 uv;
if (face==0.0){
uv=vec2(direction.z,direction.y)/abs(direction.x);
} else if (face==1.0){
uv=vec2(- direction.x,- direction.z)/abs(direction.y);
} else if (face==2.0){
uv=vec2(- direction.x,direction.y)/abs(direction.z);
} else if (face==3.0){
uv=vec2(- direction.z,direction.y)/abs(direction.x);
} else if (face==4.0){
uv=vec2(- direction.x,direction.z)/abs(direction.y);
} else{
uv=vec2(direction.x,direction.y)/abs(direction.z);
}
return 0.5*(uv+1.0);
}
vec3 bilinearCubeUV(sampler2D envMap,vec3 direction,float mipInt){
float face=getFace(direction);
float filterInt=max(cubeUV_minMipLevel-mipInt,0.0);
mipInt=max(mipInt,cubeUV_minMipLevel);
float faceSize=exp2(mipInt);
highp vec2 uv=getUV(direction,face)*(faceSize-2.0)+1.0;
if (face>2.0){
uv.y+=faceSize;
face-=3.0;
}
uv.x+=face*faceSize;
uv.x+=filterInt*3.0*cubeUV_minTileSize;
uv.y+=4.0*(exp2(CUBEUV_MAX_MIP)-faceSize);
uv.x*=CUBEUV_TEXEL_WIDTH;
uv.y*=CUBEUV_TEXEL_HEIGHT;
#ifdef texture2DGradEXT
return texture2DGradEXT(envMap,uv,vec2(0.0),vec2(0.0)).rgb;
#else
return texture2D(envMap,uv).rgb;
#endif
}
#define cubeUV_r0 1.0
#define cubeUV_m0-2.0
#define cubeUV_r1 0.8
#define cubeUV_m1-1.0
#define cubeUV_r4 0.4
#define cubeUV_m4 2.0
#define cubeUV_r5 0.305
#define cubeUV_m5 3.0
#define cubeUV_r6 0.21
#define cubeUV_m6 4.0
float roughnessToMip(float roughness){
float mip=0.0;
if (roughness>=cubeUV_r1){
mip=(cubeUV_r0-roughness)*(cubeUV_m1-cubeUV_m0)/(cubeUV_r0-cubeUV_r1)+cubeUV_m0;
} else if (roughness>=cubeUV_r4){
mip=(cubeUV_r1-roughness)*(cubeUV_m4-cubeUV_m1)/(cubeUV_r1-cubeUV_r4)+cubeUV_m1;
} else if (roughness>=cubeUV_r5){
mip=(cubeUV_r4-roughness)*(cubeUV_m5-cubeUV_m4)/(cubeUV_r4-cubeUV_r5)+cubeUV_m4;
} else if (roughness>=cubeUV_r6){
mip=(cubeUV_r5-roughness)*(cubeUV_m6-cubeUV_m5)/(cubeUV_r5-cubeUV_r6)+cubeUV_m5;
} else{
mip=- 2.0*log2(1.16*roughness);		}
return mip;
}
vec4 textureCubeUV(sampler2D envMap,vec3 sampleDir,float roughness){
float mip=clamp(roughnessToMip(roughness),cubeUV_m0,CUBEUV_MAX_MIP);
float mipF=fract(mip);
float mipInt=floor(mip);
vec3 color0=bilinearCubeUV(envMap,sampleDir,mipInt);
if (mipF==0.0){
return vec4(color0,1.0);
} else{
vec3 color1=bilinearCubeUV(envMap,sampleDir,mipInt+1.0);
return vec4(mix(color0,color1,mipF),1.0);
}
}
#endif`,Zm=`vec3 transformedNormal=objectNormal;
#ifdef USE_TANGENT
vec3 transformedTangent=objectTangent;
#endif
#ifdef USE_BATCHING
mat3 bm=mat3(batchingMatrix);
transformedNormal/=vec3(dot(bm[ 0 ],bm[ 0 ]),dot(bm[ 1 ],bm[ 1 ]),dot(bm[ 2 ],bm[ 2 ]));
transformedNormal=bm*transformedNormal;
#ifdef USE_TANGENT
transformedTangent=bm*transformedTangent;
#endif
#endif
#ifdef USE_INSTANCING
mat3 im=mat3(instanceMatrix);
transformedNormal/=vec3(dot(im[ 0 ],im[ 0 ]),dot(im[ 1 ],im[ 1 ]),dot(im[ 2 ],im[ 2 ]));
transformedNormal=im*transformedNormal;
#ifdef USE_TANGENT
transformedTangent=im*transformedTangent;
#endif
#endif
transformedNormal=normalMatrix*transformedNormal;
#ifdef FLIP_SIDED
transformedNormal=- transformedNormal;
#endif
#ifdef USE_TANGENT
transformedTangent=(modelViewMatrix*vec4(transformedTangent,0.0)).xyz;
#ifdef FLIP_SIDED
transformedTangent=- transformedTangent;
#endif
#endif`,jm=`#ifdef USE_DISPLACEMENTMAP
uniform sampler2D displacementMap;
uniform float displacementScale;
uniform float displacementBias;
#endif`,Jm=`#ifdef USE_DISPLACEMENTMAP
transformed+=normalize(objectNormal)*(texture2D(displacementMap,vDisplacementMapUv).x*displacementScale+displacementBias);
#endif`,$m=`#ifdef USE_EMISSIVEMAP
vec4 emissiveColor=texture2D(emissiveMap,vEmissiveMapUv);
#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
emissiveColor=sRGBTransferEOTF(emissiveColor);
#endif
totalEmissiveRadiance*=emissiveColor.rgb;
#endif`,Km=`#ifdef USE_EMISSIVEMAP
uniform sampler2D emissiveMap;
#endif`,Qm="gl_FragColor = linearToOutputTexel( gl_FragColor );",e2=`vec4 LinearTransferOETF(in vec4 value){
return value;
}
vec4 sRGBTransferEOTF(in vec4 value){
return vec4(mix(pow(value.rgb*0.9478672986+vec3(0.0521327014),vec3(2.4)),value.rgb*0.0773993808,vec3(lessThanEqual(value.rgb,vec3(0.04045)))),value.a);
}
vec4 sRGBTransferOETF(in vec4 value){
return vec4(mix(pow(value.rgb,vec3(0.41666))*1.055-vec3(0.055),value.rgb*12.92,vec3(lessThanEqual(value.rgb,vec3(0.0031308)))),value.a);
}`,t2=`#ifdef USE_ENVMAP
#ifdef ENV_WORLDPOS
vec3 cameraToFrag;
if (isOrthographic){
cameraToFrag=normalize(vec3(- viewMatrix[ 0 ][ 2 ],- viewMatrix[ 1 ][ 2 ],- viewMatrix[ 2 ][ 2 ]));
} else{
cameraToFrag=normalize(vWorldPosition-cameraPosition);
}
vec3 worldNormal=inverseTransformDirection(normal,viewMatrix);
#ifdef ENVMAP_MODE_REFLECTION
vec3 reflectVec=reflect(cameraToFrag,worldNormal);
#else
vec3 reflectVec=refract(cameraToFrag,worldNormal,refractionRatio);
#endif
#else
vec3 reflectVec=vReflect;
#endif
#ifdef ENVMAP_TYPE_CUBE
vec4 envColor=textureCube(envMap,envMapRotation*vec3(flipEnvMap*reflectVec.x,reflectVec.yz));
#else
vec4 envColor=vec4(0.0);
#endif
#ifdef ENVMAP_BLENDING_MULTIPLY
outgoingLight=mix(outgoingLight,outgoingLight*envColor.xyz,specularStrength*reflectivity);
#elif defined(ENVMAP_BLENDING_MIX)
outgoingLight=mix(outgoingLight,envColor.xyz,specularStrength*reflectivity);
#elif defined(ENVMAP_BLENDING_ADD)
outgoingLight+=envColor.xyz*specularStrength*reflectivity;
#endif
#endif`,n2=`#ifdef USE_ENVMAP
uniform float envMapIntensity;
uniform float flipEnvMap;
uniform mat3 envMapRotation;
#ifdef ENVMAP_TYPE_CUBE
uniform samplerCube envMap;
#else
uniform sampler2D envMap;
#endif

#endif`,i2=`#ifdef USE_ENVMAP
uniform float reflectivity;
#if defined(USE_BUMPMAP)||defined(USE_NORMALMAP)||defined(PHONG)||defined(LAMBERT)
#define ENV_WORLDPOS
#endif
#ifdef ENV_WORLDPOS
varying vec3 vWorldPosition;
uniform float refractionRatio;
#else
varying vec3 vReflect;
#endif
#endif`,s2=`#ifdef USE_ENVMAP
#if defined(USE_BUMPMAP)||defined(USE_NORMALMAP)||defined(PHONG)||defined(LAMBERT)
#define ENV_WORLDPOS
#endif
#ifdef ENV_WORLDPOS

varying vec3 vWorldPosition;
#else
varying vec3 vReflect;
uniform float refractionRatio;
#endif
#endif`,r2=`#ifdef USE_ENVMAP
#ifdef ENV_WORLDPOS
vWorldPosition=worldPosition.xyz;
#else
vec3 cameraToVertex;
if (isOrthographic){
cameraToVertex=normalize(vec3(- viewMatrix[ 0 ][ 2 ],- viewMatrix[ 1 ][ 2 ],- viewMatrix[ 2 ][ 2 ]));
} else{
cameraToVertex=normalize(worldPosition.xyz-cameraPosition);
}
vec3 worldNormal=inverseTransformDirection(transformedNormal,viewMatrix);
#ifdef ENVMAP_MODE_REFLECTION
vReflect=reflect(cameraToVertex,worldNormal);
#else
vReflect=refract(cameraToVertex,worldNormal,refractionRatio);
#endif
#endif
#endif`,o2=`#ifdef USE_FOG
vFogDepth=- mvPosition.z;
#endif`,a2=`#ifdef USE_FOG
varying float vFogDepth;
#endif`,c2=`#ifdef USE_FOG
#ifdef FOG_EXP2
float fogFactor=1.0-exp(- fogDensity*fogDensity*vFogDepth*vFogDepth);
#else
float fogFactor=smoothstep(fogNear,fogFar,vFogDepth);
#endif
gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,fogFactor);
#endif`,l2=`#ifdef USE_FOG
uniform vec3 fogColor;
varying float vFogDepth;
#ifdef FOG_EXP2
uniform float fogDensity;
#else
uniform float fogNear;
uniform float fogFar;
#endif
#endif`,h2=`#ifdef USE_GRADIENTMAP
uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance(vec3 normal,vec3 lightDirection){
float dotNL=dot(normal,lightDirection);
vec2 coord=vec2(dotNL*0.5+0.5,0.0);
#ifdef USE_GRADIENTMAP
return vec3(texture2D(gradientMap,coord).r);
#else
vec2 fw=fwidth(coord)*0.5;
return mix(vec3(0.7),vec3(1.0),smoothstep(0.7-fw.x,0.7+fw.x,coord.x));
#endif
}`,f2=`#ifdef USE_LIGHTMAP
uniform sampler2D lightMap;
uniform float lightMapIntensity;
#endif`,u2=`LambertMaterial material;
material.diffuseColor=diffuseColor.rgb;
material.specularStrength=specularStrength;`,d2=`varying vec3 vViewPosition;
struct LambertMaterial{
vec3 diffuseColor;
float specularStrength;
};
void RE_Direct_Lambert(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in LambertMaterial material,inout ReflectedLight reflectedLight){
float dotNL=saturate(dot(geometryNormal,directLight.direction));
vec3 irradiance=dotNL*directLight.color;
reflectedLight.directDiffuse+=irradiance*BRDF_Lambert(material.diffuseColor);
}
void RE_IndirectDiffuse_Lambert(const in vec3 irradiance,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in LambertMaterial material,inout ReflectedLight reflectedLight){
reflectedLight.indirectDiffuse+=irradiance*BRDF_Lambert(material.diffuseColor);
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,p2=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined(USE_LIGHT_PROBES)
uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt(in vec3 normal,in vec3 shCoefficients[ 9 ]){
float x=normal.x,y=normal.y,z=normal.z;
vec3 result=shCoefficients[ 0 ]*0.886227;
result+=shCoefficients[ 1 ]*2.0*0.511664*y;
result+=shCoefficients[ 2 ]*2.0*0.511664*z;
result+=shCoefficients[ 3 ]*2.0*0.511664*x;
result+=shCoefficients[ 4 ]*2.0*0.429043*x*y;
result+=shCoefficients[ 5 ]*2.0*0.429043*y*z;
result+=shCoefficients[ 6 ]*(0.743125*z*z-0.247708);
result+=shCoefficients[ 7 ]*2.0*0.429043*x*z;
result+=shCoefficients[ 8 ]*0.429043*(x*x-y*y);
return result;
}
vec3 getLightProbeIrradiance(const in vec3 lightProbe[ 9 ],const in vec3 normal){
vec3 worldNormal=inverseTransformDirection(normal,viewMatrix);
vec3 irradiance=shGetIrradianceAt(worldNormal,lightProbe);
return irradiance;
}
vec3 getAmbientLightIrradiance(const in vec3 ambientLightColor){
vec3 irradiance=ambientLightColor;
return irradiance;
}
float getDistanceAttenuation(const in float lightDistance,const in float cutoffDistance,const in float decayExponent){
float distanceFalloff=1.0/max(pow(lightDistance,decayExponent),0.01);
if (cutoffDistance>0.0){
distanceFalloff*=pow2(saturate(1.0-pow4(lightDistance/cutoffDistance)));
}
return distanceFalloff;
}
float getSpotAttenuation(const in float coneCosine,const in float penumbraCosine,const in float angleCosine){
return smoothstep(coneCosine,penumbraCosine,angleCosine);
}
#if NUM_DIR_LIGHTS>0
struct DirectionalLight{
vec3 direction;
vec3 color;
};
uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
void getDirectionalLightInfo(const in DirectionalLight directionalLight,out IncidentLight light){
light.color=directionalLight.color;
light.direction=directionalLight.direction;
light.visible=true;
}
#endif
#if NUM_POINT_LIGHTS>0
struct PointLight{
vec3 position;
vec3 color;
float distance;
float decay;
};
uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
void getPointLightInfo(const in PointLight pointLight,const in vec3 geometryPosition,out IncidentLight light){
vec3 lVector=pointLight.position-geometryPosition;
light.direction=normalize(lVector);
float lightDistance=length(lVector);
light.color=pointLight.color;
light.color*=getDistanceAttenuation(lightDistance,pointLight.distance,pointLight.decay);
light.visible=(light.color!=vec3(0.0));
}
#endif
#if NUM_SPOT_LIGHTS>0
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
vec3 lVector=spotLight.position-geometryPosition;
light.direction=normalize(lVector);
float angleCos=dot(light.direction,spotLight.direction);
float spotAttenuation=getSpotAttenuation(spotLight.coneCos,spotLight.penumbraCos,angleCos);
if (spotAttenuation>0.0){
float lightDistance=length(lVector);
light.color=spotLight.color*spotAttenuation;
light.color*=getDistanceAttenuation(lightDistance,spotLight.distance,spotLight.decay);
light.visible=(light.color!=vec3(0.0));
} else{
light.color=vec3(0.0);
light.visible=false;
}
}
#endif
#if NUM_RECT_AREA_LIGHTS>0
struct RectAreaLight{
vec3 color;
vec3 position;
vec3 halfWidth;
vec3 halfHeight;
};
uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS>0
struct HemisphereLight{
vec3 direction;
vec3 skyColor;
vec3 groundColor;
};
uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
vec3 getHemisphereLightIrradiance(const in HemisphereLight hemiLight,const in vec3 normal){
float dotNL=dot(normal,hemiLight.direction);
float hemiDiffuseWeight=0.5*dotNL+0.5;
vec3 irradiance=mix(hemiLight.groundColor,hemiLight.skyColor,hemiDiffuseWeight);
return irradiance;
}
#endif`,m2=`#ifdef USE_ENVMAP
vec3 getIBLIrradiance(const in vec3 normal){
#ifdef ENVMAP_TYPE_CUBE_UV
vec3 worldNormal=inverseTransformDirection(normal,viewMatrix);
vec4 envMapColor=textureCubeUV(envMap,envMapRotation*worldNormal,1.0);
return PI*envMapColor.rgb*envMapIntensity;
#else
return vec3(0.0);
#endif
}
vec3 getIBLRadiance(const in vec3 viewDir,const in vec3 normal,const in float roughness){
#ifdef ENVMAP_TYPE_CUBE_UV
vec3 reflectVec=reflect(- viewDir,normal);
reflectVec=normalize(mix(reflectVec,normal,roughness*roughness));
reflectVec=inverseTransformDirection(reflectVec,viewMatrix);
vec4 envMapColor=textureCubeUV(envMap,envMapRotation*reflectVec,roughness);
return envMapColor.rgb*envMapIntensity;
#else
return vec3(0.0);
#endif
}
#ifdef USE_ANISOTROPY
vec3 getIBLAnisotropyRadiance(const in vec3 viewDir,const in vec3 normal,const in float roughness,const in vec3 bitangent,const in float anisotropy){
#ifdef ENVMAP_TYPE_CUBE_UV
vec3 bentNormal=cross(bitangent,viewDir);
bentNormal=normalize(cross(bentNormal,bitangent));
bentNormal=normalize(mix(bentNormal,normal,pow2(pow2(1.0-anisotropy*(1.0-roughness)))));
return getIBLRadiance(viewDir,bentNormal,roughness);
#else
return vec3(0.0);
#endif
}
#endif
#endif`,g2=`ToonMaterial material;
material.diffuseColor=diffuseColor.rgb;`,x2=`varying vec3 vViewPosition;
struct ToonMaterial{
vec3 diffuseColor;
};
void RE_Direct_Toon(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in ToonMaterial material,inout ReflectedLight reflectedLight){
vec3 irradiance=getGradientIrradiance(geometryNormal,directLight.direction)*directLight.color;
reflectedLight.directDiffuse+=irradiance*BRDF_Lambert(material.diffuseColor);
}
void RE_IndirectDiffuse_Toon(const in vec3 irradiance,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in ToonMaterial material,inout ReflectedLight reflectedLight){
reflectedLight.indirectDiffuse+=irradiance*BRDF_Lambert(material.diffuseColor);
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,v2=`BlinnPhongMaterial material;
material.diffuseColor=diffuseColor.rgb;
material.specularColor=specular;
material.specularShininess=shininess;
material.specularStrength=specularStrength;`,_2=`varying vec3 vViewPosition;
struct BlinnPhongMaterial{
vec3 diffuseColor;
vec3 specularColor;
float specularShininess;
float specularStrength;
};
void RE_Direct_BlinnPhong(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in BlinnPhongMaterial material,inout ReflectedLight reflectedLight){
float dotNL=saturate(dot(geometryNormal,directLight.direction));
vec3 irradiance=dotNL*directLight.color;
reflectedLight.directDiffuse+=irradiance*BRDF_Lambert(material.diffuseColor);
reflectedLight.directSpecular+=irradiance*BRDF_BlinnPhong(directLight.direction,geometryViewDir,geometryNormal,material.specularColor,material.specularShininess)*material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong(const in vec3 irradiance,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in BlinnPhongMaterial material,inout ReflectedLight reflectedLight){
reflectedLight.indirectDiffuse+=irradiance*BRDF_Lambert(material.diffuseColor);
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,y2=`PhysicalMaterial material;
material.diffuseColor=diffuseColor.rgb*(1.0-metalnessFactor);
vec3 dxy=max(abs(dFdx(nonPerturbedNormal)),abs(dFdy(nonPerturbedNormal)));
float geometryRoughness=max(max(dxy.x,dxy.y),dxy.z);
material.roughness=max(roughnessFactor,0.0525);material.roughness+=geometryRoughness;
material.roughness=min(material.roughness,1.0);
#ifdef IOR
material.ior=ior;
#ifdef USE_SPECULAR
float specularIntensityFactor=specularIntensity;
vec3 specularColorFactor=specularColor;
#ifdef USE_SPECULAR_COLORMAP
specularColorFactor*=texture2D(specularColorMap,vSpecularColorMapUv).rgb;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
specularIntensityFactor*=texture2D(specularIntensityMap,vSpecularIntensityMapUv).a;
#endif
material.specularF90=mix(specularIntensityFactor,1.0,metalnessFactor);
#else
float specularIntensityFactor=1.0;
vec3 specularColorFactor=vec3(1.0);
material.specularF90=1.0;
#endif
material.specularColor=mix(min(pow2((material.ior-1.0)/(material.ior+1.0))*specularColorFactor,vec3(1.0))*specularIntensityFactor,diffuseColor.rgb,metalnessFactor);
#else
material.specularColor=mix(vec3(0.04),diffuseColor.rgb,metalnessFactor);
material.specularF90=1.0;
#endif
#ifdef USE_CLEARCOAT
material.clearcoat=clearcoat;
material.clearcoatRoughness=clearcoatRoughness;
material.clearcoatF0=vec3(0.04);
material.clearcoatF90=1.0;
#ifdef USE_CLEARCOATMAP
material.clearcoat*=texture2D(clearcoatMap,vClearcoatMapUv).x;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
material.clearcoatRoughness*=texture2D(clearcoatRoughnessMap,vClearcoatRoughnessMapUv).y;
#endif
material.clearcoat=saturate(material.clearcoat);	material.clearcoatRoughness=max(material.clearcoatRoughness,0.0525);
material.clearcoatRoughness+=geometryRoughness;
material.clearcoatRoughness=min(material.clearcoatRoughness,1.0);
#endif
#ifdef USE_DISPERSION
material.dispersion=dispersion;
#endif
#ifdef USE_IRIDESCENCE
material.iridescence=iridescence;
material.iridescenceIOR=iridescenceIOR;
#ifdef USE_IRIDESCENCEMAP
material.iridescence*=texture2D(iridescenceMap,vIridescenceMapUv).r;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
material.iridescenceThickness=(iridescenceThicknessMaximum-iridescenceThicknessMinimum)*texture2D(iridescenceThicknessMap,vIridescenceThicknessMapUv).g+iridescenceThicknessMinimum;
#else
material.iridescenceThickness=iridescenceThicknessMaximum;
#endif
#endif
#ifdef USE_SHEEN
material.sheenColor=sheenColor;
#ifdef USE_SHEEN_COLORMAP
material.sheenColor*=texture2D(sheenColorMap,vSheenColorMapUv).rgb;
#endif
material.sheenRoughness=clamp(sheenRoughness,0.07,1.0);
#ifdef USE_SHEEN_ROUGHNESSMAP
material.sheenRoughness*=texture2D(sheenRoughnessMap,vSheenRoughnessMapUv).a;
#endif
#endif
#ifdef USE_ANISOTROPY
#ifdef USE_ANISOTROPYMAP
mat2 anisotropyMat=mat2(anisotropyVector.x,anisotropyVector.y,- anisotropyVector.y,anisotropyVector.x);
vec3 anisotropyPolar=texture2D(anisotropyMap,vAnisotropyMapUv).rgb;
vec2 anisotropyV=anisotropyMat*normalize(2.0*anisotropyPolar.rg-vec2(1.0))*anisotropyPolar.b;
#else
vec2 anisotropyV=anisotropyVector;
#endif
material.anisotropy=length(anisotropyV);
if(material.anisotropy==0.0){
anisotropyV=vec2(1.0,0.0);
} else{
anisotropyV/=material.anisotropy;
material.anisotropy=saturate(material.anisotropy);
}
material.alphaT=mix(pow2(material.roughness),1.0,pow2(material.anisotropy));
material.anisotropyT=tbn[ 0 ]*anisotropyV.x+tbn[ 1 ]*anisotropyV.y;
material.anisotropyB=tbn[ 1 ]*anisotropyV.x-tbn[ 0 ]*anisotropyV.y;
#endif`,M2=`struct PhysicalMaterial{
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
vec3 clearcoatSpecularDirect=vec3(0.0);
vec3 clearcoatSpecularIndirect=vec3(0.0);
vec3 sheenSpecularDirect=vec3(0.0);
vec3 sheenSpecularIndirect=vec3(0.0);
vec3 Schlick_to_F0(const in vec3 f,const in float f90,const in float dotVH){
    float x=clamp(1.0-dotVH,0.0,1.0);
    float x2=x*x;
    float x5=clamp(x*x2*x2,0.0,0.9999);
    return (f-vec3(f90)*x5)/(1.0-x5);
}
float V_GGX_SmithCorrelated(const in float alpha,const in float dotNL,const in float dotNV){
float a2=pow2(alpha);
float gv=dotNL*sqrt(a2+(1.0-a2)*pow2(dotNV));
float gl=dotNV*sqrt(a2+(1.0-a2)*pow2(dotNL));
return 0.5/max(gv+gl,EPSILON);
}
float D_GGX(const in float alpha,const in float dotNH){
float a2=pow2(alpha);
float denom=pow2(dotNH)*(a2-1.0)+1.0;
return RECIPROCAL_PI*a2/pow2(denom);
}
#ifdef USE_ANISOTROPY
float V_GGX_SmithCorrelated_Anisotropic(const in float alphaT,const in float alphaB,const in float dotTV,const in float dotBV,const in float dotTL,const in float dotBL,const in float dotNV,const in float dotNL){
float gv=dotNL*length(vec3(alphaT*dotTV,alphaB*dotBV,dotNV));
float gl=dotNV*length(vec3(alphaT*dotTL,alphaB*dotBL,dotNL));
float v=0.5/(gv+gl);
return saturate(v);
}
float D_GGX_Anisotropic(const in float alphaT,const in float alphaB,const in float dotNH,const in float dotTH,const in float dotBH){
float a2=alphaT*alphaB;
highp vec3 v=vec3(alphaB*dotTH,alphaT*dotBH,a2*dotNH);
highp float v2=dot(v,v);
float w2=a2/v2;
return RECIPROCAL_PI*a2*pow2 (w2);
}
#endif
#ifdef USE_CLEARCOAT
vec3 BRDF_GGX_Clearcoat(const in vec3 lightDir,const in vec3 viewDir,const in vec3 normal,const in PhysicalMaterial material){
vec3 f0=material.clearcoatF0;
float f90=material.clearcoatF90;
float roughness=material.clearcoatRoughness;
float alpha=pow2(roughness);
vec3 halfDir=normalize(lightDir+viewDir);
float dotNL=saturate(dot(normal,lightDir));
float dotNV=saturate(dot(normal,viewDir));
float dotNH=saturate(dot(normal,halfDir));
float dotVH=saturate(dot(viewDir,halfDir));
vec3 F=F_Schlick(f0,f90,dotVH);
float V=V_GGX_SmithCorrelated(alpha,dotNL,dotNV);
float D=D_GGX(alpha,dotNH);
return F*(V*D);
}
#endif
vec3 BRDF_GGX(const in vec3 lightDir,const in vec3 viewDir,const in vec3 normal,const in PhysicalMaterial material){
vec3 f0=material.specularColor;
float f90=material.specularF90;
float roughness=material.roughness;
float alpha=pow2(roughness);
vec3 halfDir=normalize(lightDir+viewDir);
float dotNL=saturate(dot(normal,lightDir));
float dotNV=saturate(dot(normal,viewDir));
float dotNH=saturate(dot(normal,halfDir));
float dotVH=saturate(dot(viewDir,halfDir));
vec3 F=F_Schlick(f0,f90,dotVH);
#ifdef USE_IRIDESCENCE
F=mix(F,material.iridescenceFresnel,material.iridescence);
#endif
#ifdef USE_ANISOTROPY
float dotTL=dot(material.anisotropyT,lightDir);
float dotTV=dot(material.anisotropyT,viewDir);
float dotTH=dot(material.anisotropyT,halfDir);
float dotBL=dot(material.anisotropyB,lightDir);
float dotBV=dot(material.anisotropyB,viewDir);
float dotBH=dot(material.anisotropyB,halfDir);
float V=V_GGX_SmithCorrelated_Anisotropic(material.alphaT,alpha,dotTV,dotBV,dotTL,dotBL,dotNV,dotNL);
float D=D_GGX_Anisotropic(material.alphaT,alpha,dotNH,dotTH,dotBH);
#else
float V=V_GGX_SmithCorrelated(alpha,dotNL,dotNV);
float D=D_GGX(alpha,dotNH);
#endif
return F*(V*D);
}
vec2 LTC_Uv(const in vec3 N,const in vec3 V,const in float roughness){
const float LUT_SIZE=64.0;
const float LUT_SCALE=(LUT_SIZE-1.0)/LUT_SIZE;
const float LUT_BIAS=0.5/LUT_SIZE;
float dotNV=saturate(dot(N,V));
vec2 uv=vec2(roughness,sqrt(1.0-dotNV));
uv=uv*LUT_SCALE+LUT_BIAS;
return uv;
}
float LTC_ClippedSphereFormFactor(const in vec3 f){
float l=length(f);
return max((l*l+f.z)/(l+1.0),0.0);
}
vec3 LTC_EdgeVectorFormFactor(const in vec3 v1,const in vec3 v2){
float x=dot(v1,v2);
float y=abs(x);
float a=0.8543985+(0.4965155+0.0145206*y)*y;
float b=3.4175940+(4.1616724+y)*y;
float v=a/b;
float theta_sintheta=(x>0.0)?v:0.5*inversesqrt(max(1.0-x*x,1e-7))-v;
return cross(v1,v2)*theta_sintheta;
}
vec3 LTC_Evaluate(const in vec3 N,const in vec3 V,const in vec3 P,const in mat3 mInv,const in vec3 rectCoords[ 4 ]){
vec3 v1=rectCoords[ 1 ]-rectCoords[ 0 ];
vec3 v2=rectCoords[ 3 ]-rectCoords[ 0 ];
vec3 lightNormal=cross(v1,v2);
if(dot(lightNormal,P-rectCoords[ 0 ])<0.0) return vec3(0.0);
vec3 T1,T2;
T1=normalize(V-N*dot(V,N));
T2=- cross(N,T1);
mat3 mat=mInv*transposeMat3(mat3(T1,T2,N));
vec3 coords[ 4 ];
coords[ 0 ]=mat*(rectCoords[ 0 ]-P);
coords[ 1 ]=mat*(rectCoords[ 1 ]-P);
coords[ 2 ]=mat*(rectCoords[ 2 ]-P);
coords[ 3 ]=mat*(rectCoords[ 3 ]-P);
coords[ 0 ]=normalize(coords[ 0 ]);
coords[ 1 ]=normalize(coords[ 1 ]);
coords[ 2 ]=normalize(coords[ 2 ]);
coords[ 3 ]=normalize(coords[ 3 ]);
vec3 vectorFormFactor=vec3(0.0);
vectorFormFactor+=LTC_EdgeVectorFormFactor(coords[ 0 ],coords[ 1 ]);
vectorFormFactor+=LTC_EdgeVectorFormFactor(coords[ 1 ],coords[ 2 ]);
vectorFormFactor+=LTC_EdgeVectorFormFactor(coords[ 2 ],coords[ 3 ]);
vectorFormFactor+=LTC_EdgeVectorFormFactor(coords[ 3 ],coords[ 0 ]);
float result=LTC_ClippedSphereFormFactor(vectorFormFactor);
return vec3(result);
}
#if defined(USE_SHEEN)
float D_Charlie(float roughness,float dotNH){
float alpha=pow2(roughness);
float invAlpha=1.0/alpha;
float cos2h=dotNH*dotNH;
float sin2h=max(1.0-cos2h,0.0078125);
return (2.0+invAlpha)*pow(sin2h,invAlpha*0.5)/(2.0*PI);
}
float V_Neubelt(float dotNV,float dotNL){
return saturate(1.0/(4.0*(dotNL+dotNV-dotNL*dotNV)));
}
vec3 BRDF_Sheen(const in vec3 lightDir,const in vec3 viewDir,const in vec3 normal,vec3 sheenColor,const in float sheenRoughness){
vec3 halfDir=normalize(lightDir+viewDir);
float dotNL=saturate(dot(normal,lightDir));
float dotNV=saturate(dot(normal,viewDir));
float dotNH=saturate(dot(normal,halfDir));
float D=D_Charlie(sheenRoughness,dotNH);
float V=V_Neubelt(dotNV,dotNL);
return sheenColor*(D*V);
}
#endif
float IBLSheenBRDF(const in vec3 normal,const in vec3 viewDir,const in float roughness){
float dotNV=saturate(dot(normal,viewDir));
float r2=roughness*roughness;
float a=roughness<0.25 ? -339.2*r2+161.4*roughness-25.9 : -8.48*r2+14.3*roughness-9.95;
float b=roughness<0.25?44.0*r2-23.7*roughness+3.26:1.97*r2-3.27*roughness+0.72;
float DG=exp(a*dotNV+b)+(roughness<0.25?0.0:0.1*(roughness-0.25));
return saturate(DG*RECIPROCAL_PI);
}
vec2 DFGApprox(const in vec3 normal,const in vec3 viewDir,const in float roughness){
float dotNV=saturate(dot(normal,viewDir));
const vec4 c0=vec4(- 1,- 0.0275,- 0.572,0.022);
const vec4 c1=vec4(1,0.0425,1.04,- 0.04);
vec4 r=roughness*c0+c1;
float a004=min(r.x*r.x,exp2(- 9.28*dotNV))*r.x+r.y;
vec2 fab=vec2(- 1.04,1.04)*a004+r.zw;
return fab;
}
vec3 EnvironmentBRDF(const in vec3 normal,const in vec3 viewDir,const in vec3 specularColor,const in float specularF90,const in float roughness){
vec2 fab=DFGApprox(normal,viewDir,roughness);
return specularColor*fab.x+specularF90*fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence(const in vec3 normal,const in vec3 viewDir,const in vec3 specularColor,const in float specularF90,const in float iridescence,const in vec3 iridescenceF0,const in float roughness,inout vec3 singleScatter,inout vec3 multiScatter){
#else
void computeMultiscattering(const in vec3 normal,const in vec3 viewDir,const in vec3 specularColor,const in float specularF90,const in float roughness,inout vec3 singleScatter,inout vec3 multiScatter){
#endif
vec2 fab=DFGApprox(normal,viewDir,roughness);
#ifdef USE_IRIDESCENCE
vec3 Fr=mix(specularColor,iridescenceF0,iridescence);
#else
vec3 Fr=specularColor;
#endif
vec3 FssEss=Fr*fab.x+specularF90*fab.y;
float Ess=fab.x+fab.y;
float Ems=1.0-Ess;
vec3 Favg=Fr+(1.0-Fr)*0.047619;	vec3 Fms=FssEss*Favg/(1.0-Ems*Favg);
singleScatter+=FssEss;
multiScatter+=Fms*Ems;
}
#if NUM_RECT_AREA_LIGHTS>0
void RE_Direct_RectArea_Physical(const in RectAreaLight rectAreaLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){
vec3 normal=geometryNormal;
vec3 viewDir=geometryViewDir;
vec3 position=geometryPosition;
vec3 lightPos=rectAreaLight.position;
vec3 halfWidth=rectAreaLight.halfWidth;
vec3 halfHeight=rectAreaLight.halfHeight;
vec3 lightColor=rectAreaLight.color;
float roughness=material.roughness;
vec3 rectCoords[ 4 ];
rectCoords[ 0 ]=lightPos+halfWidth-halfHeight;		rectCoords[ 1 ]=lightPos-halfWidth-halfHeight;
rectCoords[ 2 ]=lightPos-halfWidth+halfHeight;
rectCoords[ 3 ]=lightPos+halfWidth+halfHeight;
vec2 uv=LTC_Uv(normal,viewDir,roughness);
vec4 t1=texture2D(ltc_1,uv);
vec4 t2=texture2D(ltc_2,uv);
mat3 mInv=mat3(
vec3(t1.x,0,t1.y),
vec3(   0,1,   0),
vec3(t1.z,0,t1.w)
);
vec3 fresnel=(material.specularColor*t2.x+(vec3(1.0)-material.specularColor)*t2.y);
reflectedLight.directSpecular+=lightColor*fresnel*LTC_Evaluate(normal,viewDir,position,mInv,rectCoords);
reflectedLight.directDiffuse+=lightColor*material.diffuseColor*LTC_Evaluate(normal,viewDir,position,mat3(1.0),rectCoords);
}
#endif
void RE_Direct_Physical(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){
float dotNL=saturate(dot(geometryNormal,directLight.direction));
vec3 irradiance=dotNL*directLight.color;
#ifdef USE_CLEARCOAT
float dotNLcc=saturate(dot(geometryClearcoatNormal,directLight.direction));
vec3 ccIrradiance=dotNLcc*directLight.color;
clearcoatSpecularDirect+=ccIrradiance*BRDF_GGX_Clearcoat(directLight.direction,geometryViewDir,geometryClearcoatNormal,material);
#endif
#ifdef USE_SHEEN
sheenSpecularDirect+=irradiance*BRDF_Sheen(directLight.direction,geometryViewDir,geometryNormal,material.sheenColor,material.sheenRoughness);
#endif
reflectedLight.directSpecular+=irradiance*BRDF_GGX(directLight.direction,geometryViewDir,geometryNormal,material);
reflectedLight.directDiffuse+=irradiance*BRDF_Lambert(material.diffuseColor);
}
void RE_IndirectDiffuse_Physical(const in vec3 irradiance,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){
reflectedLight.indirectDiffuse+=irradiance*BRDF_Lambert(material.diffuseColor);
}
void RE_IndirectSpecular_Physical(const in vec3 radiance,const in vec3 irradiance,const in vec3 clearcoatRadiance,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){
#ifdef USE_CLEARCOAT
clearcoatSpecularIndirect+=clearcoatRadiance*EnvironmentBRDF(geometryClearcoatNormal,geometryViewDir,material.clearcoatF0,material.clearcoatF90,material.clearcoatRoughness);
#endif
#ifdef USE_SHEEN
sheenSpecularIndirect+=irradiance*material.sheenColor*IBLSheenBRDF(geometryNormal,geometryViewDir,material.sheenRoughness);
#endif
vec3 singleScattering=vec3(0.0);
vec3 multiScattering=vec3(0.0);
vec3 cosineWeightedIrradiance=irradiance*RECIPROCAL_PI;
#ifdef USE_IRIDESCENCE
computeMultiscatteringIridescence(geometryNormal,geometryViewDir,material.specularColor,material.specularF90,material.iridescence,material.iridescenceFresnel,material.roughness,singleScattering,multiScattering);
#else
computeMultiscattering(geometryNormal,geometryViewDir,material.specularColor,material.specularF90,material.roughness,singleScattering,multiScattering);
#endif
vec3 totalScattering=singleScattering+multiScattering;
vec3 diffuse=material.diffuseColor*(1.0-max(max(totalScattering.r,totalScattering.g),totalScattering.b));
reflectedLight.indirectSpecular+=radiance*singleScattering;
reflectedLight.indirectSpecular+=multiScattering*cosineWeightedIrradiance;
reflectedLight.indirectDiffuse+=diffuse*cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion(const in float dotNV,const in float ambientOcclusion,const in float roughness){
return saturate(pow(dotNV+ambientOcclusion,exp2(- 16.0*roughness-1.0))-1.0+ambientOcclusion);
}`,b2=`
vec3 geometryPosition=- vViewPosition;
vec3 geometryNormal=normal;
vec3 geometryViewDir=(isOrthographic)?vec3(0,0,1):normalize(vViewPosition);
vec3 geometryClearcoatNormal=vec3(0.0);
#ifdef USE_CLEARCOAT
geometryClearcoatNormal=clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
float dotNVi=saturate(dot(normal,geometryViewDir));
if (material.iridescenceThickness==0.0){
material.iridescence=0.0;
} else{
material.iridescence=saturate(material.iridescence);
}
if (material.iridescence>0.0){
material.iridescenceFresnel=evalIridescence(1.0,material.iridescenceIOR,dotNVi,material.iridescenceThickness,material.specularColor);
material.iridescenceF0=Schlick_to_F0(material.iridescenceFresnel,1.0,dotNVi);
}
#endif
IncidentLight directLight;
#if (NUM_POINT_LIGHTS>0)&&defined(RE_Direct)
PointLight pointLight;
#if defined(USE_SHADOWMAP)&&NUM_POINT_LIGHT_SHADOWS>0
PointLightShadow pointLightShadow;
#endif
#pragma unroll_loop_start
for (int i=0;i<NUM_POINT_LIGHTS;i ++){
pointLight=pointLights[ i ];
getPointLightInfo(pointLight,geometryPosition,directLight);
#if defined(USE_SHADOWMAP)&&(UNROLLED_LOOP_INDEX<NUM_POINT_LIGHT_SHADOWS)
pointLightShadow=pointLightShadows[ i ];
directLight.color*=(directLight.visible&&receiveShadow)?getPointShadow(pointShadowMap[ i ],pointLightShadow.shadowMapSize,pointLightShadow.shadowIntensity,pointLightShadow.shadowBias,pointLightShadow.shadowRadius,vPointShadowCoord[ i ],pointLightShadow.shadowCameraNear,pointLightShadow.shadowCameraFar):1.0;
#endif
RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
}
#pragma unroll_loop_end
#endif
#if (NUM_SPOT_LIGHTS>0)&&defined(RE_Direct)
SpotLight spotLight;
vec4 spotColor;
vec3 spotLightCoord;
bool inSpotLightMap;
#if defined(USE_SHADOWMAP)&&NUM_SPOT_LIGHT_SHADOWS>0
SpotLightShadow spotLightShadow;
#endif
#pragma unroll_loop_start
for (int i=0;i<NUM_SPOT_LIGHTS;i ++){
spotLight=spotLights[ i ];
getSpotLightInfo(spotLight,geometryPosition,directLight);
#if (UNROLLED_LOOP_INDEX<NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS)
#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
#elif (UNROLLED_LOOP_INDEX<NUM_SPOT_LIGHT_SHADOWS)
#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
#else
#define SPOT_LIGHT_MAP_INDEX (UNROLLED_LOOP_INDEX-NUM_SPOT_LIGHT_SHADOWS+NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS)
#endif
#if (SPOT_LIGHT_MAP_INDEX<NUM_SPOT_LIGHT_MAPS)
spotLightCoord=vSpotLightCoord[ i ].xyz/vSpotLightCoord[ i ].w;
inSpotLightMap=all(lessThan(abs(spotLightCoord*2.-1.),vec3(1.0)));
spotColor=texture2D(spotLightMap[ SPOT_LIGHT_MAP_INDEX ],spotLightCoord.xy);
directLight.color=inSpotLightMap?directLight.color*spotColor.rgb:directLight.color;
#endif
#undef SPOT_LIGHT_MAP_INDEX
#if defined(USE_SHADOWMAP)&&(UNROLLED_LOOP_INDEX<NUM_SPOT_LIGHT_SHADOWS)
spotLightShadow=spotLightShadows[ i ];
directLight.color*=(directLight.visible&&receiveShadow)?getShadow(spotShadowMap[ i ],spotLightShadow.shadowMapSize,spotLightShadow.shadowIntensity,spotLightShadow.shadowBias,spotLightShadow.shadowRadius,vSpotLightCoord[ i ]):1.0;
#endif
RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
}
#pragma unroll_loop_end
#endif
#if (NUM_DIR_LIGHTS>0)&&defined(RE_Direct)
DirectionalLight directionalLight;
#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
DirectionalLightShadow directionalLightShadow;
#endif
#pragma unroll_loop_start
for (int i=0;i<NUM_DIR_LIGHTS;i ++){
directionalLight=directionalLights[ i ];
getDirectionalLightInfo(directionalLight,directLight);
#if defined(USE_SHADOWMAP)&&(UNROLLED_LOOP_INDEX<NUM_DIR_LIGHT_SHADOWS)
directionalLightShadow=directionalLightShadows[ i ];
directLight.color*=(directLight.visible&&receiveShadow)?getShadow(directionalShadowMap[ i ],directionalLightShadow.shadowMapSize,directionalLightShadow.shadowIntensity,directionalLightShadow.shadowBias,directionalLightShadow.shadowRadius,vDirectionalShadowCoord[ i ]):1.0;
#endif
RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
}
#pragma unroll_loop_end
#endif
#if (NUM_RECT_AREA_LIGHTS>0)&&defined(RE_Direct_RectArea)
RectAreaLight rectAreaLight;
#pragma unroll_loop_start
for (int i=0;i<NUM_RECT_AREA_LIGHTS;i ++){
rectAreaLight=rectAreaLights[ i ];
RE_Direct_RectArea(rectAreaLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
}
#pragma unroll_loop_end
#endif
#if defined(RE_IndirectDiffuse)
vec3 iblIrradiance=vec3(0.0);
vec3 irradiance=getAmbientLightIrradiance(ambientLightColor);
#if defined(USE_LIGHT_PROBES)
irradiance+=getLightProbeIrradiance(lightProbe,geometryNormal);
#endif
#if (NUM_HEMI_LIGHTS>0)
#pragma unroll_loop_start
for (int i=0;i<NUM_HEMI_LIGHTS;i ++){
irradiance+=getHemisphereLightIrradiance(hemisphereLights[ i ],geometryNormal);
}
#pragma unroll_loop_end
#endif
#endif
#if defined(RE_IndirectSpecular)
vec3 radiance=vec3(0.0);
vec3 clearcoatRadiance=vec3(0.0);
#endif`,S2=`#if defined(RE_IndirectDiffuse)
#ifdef USE_LIGHTMAP
vec4 lightMapTexel=texture2D(lightMap,vLightMapUv);
vec3 lightMapIrradiance=lightMapTexel.rgb*lightMapIntensity;
irradiance+=lightMapIrradiance;
#endif
#if defined(USE_ENVMAP)&&defined(STANDARD)&&defined(ENVMAP_TYPE_CUBE_UV)
iblIrradiance+=getIBLIrradiance(geometryNormal);
#endif
#endif
#if defined(USE_ENVMAP)&&defined(RE_IndirectSpecular)
#ifdef USE_ANISOTROPY
radiance+=getIBLAnisotropyRadiance(geometryViewDir,geometryNormal,material.roughness,material.anisotropyB,material.anisotropy);
#else
radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness);
#endif
#ifdef USE_CLEARCOAT
clearcoatRadiance+=getIBLRadiance(geometryViewDir,geometryClearcoatNormal,material.clearcoatRoughness);
#endif
#endif`,w2=`#if defined(RE_IndirectDiffuse)
RE_IndirectDiffuse(irradiance,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
#endif
#if defined(RE_IndirectSpecular)
RE_IndirectSpecular(radiance,iblIrradiance,clearcoatRadiance,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
#endif`,T2=`#if defined(USE_LOGDEPTHBUF)
gl_FragDepth=vIsPerspective==0.0?gl_FragCoord.z:log2(vFragDepth)*logDepthBufFC*0.5;
#endif`,E2=`#if defined(USE_LOGDEPTHBUF)
uniform float logDepthBufFC;
varying float vFragDepth;
varying float vIsPerspective;
#endif`,A2=`#ifdef USE_LOGDEPTHBUF
varying float vFragDepth;
varying float vIsPerspective;
#endif`,C2=`#ifdef USE_LOGDEPTHBUF
vFragDepth=1.0+gl_Position.w;
vIsPerspective=float(isPerspectiveMatrix(projectionMatrix));
#endif`,R2=`#ifdef USE_MAP
vec4 sampledDiffuseColor=texture2D(map,vMapUv);
#ifdef DECODE_VIDEO_TEXTURE
sampledDiffuseColor=sRGBTransferEOTF(sampledDiffuseColor);
#endif
diffuseColor*=sampledDiffuseColor;
#endif`,I2=`#ifdef USE_MAP
uniform sampler2D map;
#endif`,P2=`#if defined(USE_MAP)||defined(USE_ALPHAMAP)
#if defined(USE_POINTS_UV)
vec2 uv=vUv;
#else
vec2 uv=(uvTransform*vec3(gl_PointCoord.x,1.0-gl_PointCoord.y,1)).xy;
#endif
#endif
#ifdef USE_MAP
diffuseColor*=texture2D(map,uv);
#endif
#ifdef USE_ALPHAMAP
diffuseColor.a*=texture2D(alphaMap,uv).g;
#endif`,L2=`#if defined(USE_POINTS_UV)
varying vec2 vUv;
#else
#if defined(USE_MAP)||defined(USE_ALPHAMAP)
uniform mat3 uvTransform;
#endif
#endif
#ifdef USE_MAP
uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
uniform sampler2D alphaMap;
#endif`,D2=`float metalnessFactor=metalness;
#ifdef USE_METALNESSMAP
vec4 texelMetalness=texture2D(metalnessMap,vMetalnessMapUv);
metalnessFactor*=texelMetalness.b;
#endif`,U2=`#ifdef USE_METALNESSMAP
uniform sampler2D metalnessMap;
#endif`,N2=`#ifdef USE_INSTANCING_MORPH
float morphTargetInfluences[ MORPHTARGETS_COUNT ];
float morphTargetBaseInfluence=texelFetch(morphTexture,ivec2(0,gl_InstanceID),0).r;
for (int i=0;i<MORPHTARGETS_COUNT;i ++){
morphTargetInfluences[i]= texelFetch(morphTexture,ivec2(i+1,gl_InstanceID),0).r;
}
#endif`,F2=`#if defined(USE_MORPHCOLORS)
vColor*=morphTargetBaseInfluence;
for (int i=0;i<MORPHTARGETS_COUNT;i ++){
#if defined(USE_COLOR_ALPHA)
if (morphTargetInfluences[ i ]!=0.0) vColor+=getMorph(gl_VertexID,i,2)*morphTargetInfluences[ i ];
#elif defined(USE_COLOR)
if (morphTargetInfluences[ i ]!=0.0) vColor+=getMorph(gl_VertexID,i,2).rgb*morphTargetInfluences[ i ];
#endif
}
#endif`,O2=`#ifdef USE_MORPHNORMALS
objectNormal*=morphTargetBaseInfluence;
for (int i=0;i<MORPHTARGETS_COUNT;i ++){
if (morphTargetInfluences[ i ]!=0.0) objectNormal+=getMorph(gl_VertexID,i,1).xyz*morphTargetInfluences[ i ];
}
#endif`,B2=`#ifdef USE_MORPHTARGETS
#ifndef USE_INSTANCING_MORPH
uniform float morphTargetBaseInfluence;
uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
#endif
uniform sampler2DArray morphTargetsTexture;
uniform ivec2 morphTargetsTextureSize;
vec4 getMorph(const in int vertexIndex,const in int morphTargetIndex,const in int offset){
int texelIndex=vertexIndex*MORPHTARGETS_TEXTURE_STRIDE+offset;
int y=texelIndex/morphTargetsTextureSize.x;
int x=texelIndex-y*morphTargetsTextureSize.x;
ivec3 morphUV=ivec3(x,y,morphTargetIndex);
return texelFetch(morphTargetsTexture,morphUV,0);
}
#endif`,z2=`#ifdef USE_MORPHTARGETS
transformed*=morphTargetBaseInfluence;
for (int i=0;i<MORPHTARGETS_COUNT;i ++){
if (morphTargetInfluences[ i ]!=0.0) transformed+=getMorph(gl_VertexID,i,0).xyz*morphTargetInfluences[ i ];
}
#endif`,k2=`float faceDirection=gl_FrontFacing?1.0 : - 1.0;
#ifdef FLAT_SHADED
vec3 fdx=dFdx(vViewPosition);
vec3 fdy=dFdy(vViewPosition);
vec3 normal=normalize(cross(fdx,fdy));
#else
vec3 normal=normalize(vNormal);
#ifdef DOUBLE_SIDED
normal*=faceDirection;
#endif
#endif
#if defined(USE_NORMALMAP_TANGENTSPACE)||defined(USE_CLEARCOAT_NORMALMAP)||defined(USE_ANISOTROPY)
#ifdef USE_TANGENT
mat3 tbn=mat3(normalize(vTangent),normalize(vBitangent),normal);
#else
mat3 tbn=getTangentFrame(- vViewPosition,normal,
#if defined(USE_NORMALMAP)
vNormalMapUv
#elif defined(USE_CLEARCOAT_NORMALMAP)
vClearcoatNormalMapUv
#else
vUv
#endif
);
#endif
#if defined(DOUBLE_SIDED) && ! defined(FLAT_SHADED)
tbn[0]*=faceDirection;
tbn[1]*=faceDirection;
#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
#ifdef USE_TANGENT
mat3 tbn2=mat3(normalize(vTangent),normalize(vBitangent),normal);
#else
mat3 tbn2=getTangentFrame(- vViewPosition,normal,vClearcoatNormalMapUv);
#endif
#if defined(DOUBLE_SIDED) && ! defined(FLAT_SHADED)
tbn2[0]*=faceDirection;
tbn2[1]*=faceDirection;
#endif
#endif
vec3 nonPerturbedNormal=normal;`,V2=`#ifdef USE_NORMALMAP_OBJECTSPACE
normal=texture2D(normalMap,vNormalMapUv).xyz*2.0-1.0;
#ifdef FLIP_SIDED
normal=- normal;
#endif
#ifdef DOUBLE_SIDED
normal=normal*faceDirection;
#endif
normal=normalize(normalMatrix*normal);
#elif defined(USE_NORMALMAP_TANGENTSPACE)
vec3 mapN=texture2D(normalMap,vNormalMapUv).xyz*2.0-1.0;
mapN.xy*=normalScale;
normal=normalize(tbn*mapN);
#elif defined(USE_BUMPMAP)
normal=perturbNormalArb(- vViewPosition,normal,dHdxy_fwd(),faceDirection);
#endif`,G2=`#ifndef FLAT_SHADED
varying vec3 vNormal;
#ifdef USE_TANGENT
varying vec3 vTangent;
varying vec3 vBitangent;
#endif
#endif`,H2=`#ifndef FLAT_SHADED
varying vec3 vNormal;
#ifdef USE_TANGENT
varying vec3 vTangent;
varying vec3 vBitangent;
#endif
#endif`,W2=`#ifndef FLAT_SHADED
vNormal=normalize(transformedNormal);
#ifdef USE_TANGENT
vTangent=normalize(transformedTangent);
vBitangent=normalize(cross(vNormal,vTangent)*tangent.w);
#endif
#endif`,X2=`#ifdef USE_NORMALMAP
uniform sampler2D normalMap;
uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
uniform mat3 normalMatrix;
#endif
#if!defined (USE_TANGENT)&&(defined (USE_NORMALMAP_TANGENTSPACE)||defined (USE_CLEARCOAT_NORMALMAP)||defined(USE_ANISOTROPY))
mat3 getTangentFrame(vec3 eye_pos,vec3 surf_norm,vec2 uv){
vec3 q0=dFdx(eye_pos.xyz);
vec3 q1=dFdy(eye_pos.xyz);
vec2 st0=dFdx(uv.st);
vec2 st1=dFdy(uv.st);
vec3 N=surf_norm;
vec3 q1perp=cross(q1,N);
vec3 q0perp=cross(N,q0);
vec3 T=q1perp*st0.x+q0perp*st1.x;
vec3 B=q1perp*st0.y+q0perp*st1.y;
float det=max(dot(T,T),dot(B,B));
float scale=(det==0.0)?0.0:inversesqrt(det);
return mat3(T*scale,B*scale,N);
}
#endif`,q2=`#ifdef USE_CLEARCOAT
vec3 clearcoatNormal=nonPerturbedNormal;
#endif`,Y2=`#ifdef USE_CLEARCOAT_NORMALMAP
vec3 clearcoatMapN=texture2D(clearcoatNormalMap,vClearcoatNormalMapUv).xyz*2.0-1.0;
clearcoatMapN.xy*=clearcoatNormalScale;
clearcoatNormal=normalize(tbn2*clearcoatMapN);
#endif`,Z2=`#ifdef USE_CLEARCOATMAP
uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
uniform sampler2D clearcoatNormalMap;
uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
uniform sampler2D clearcoatRoughnessMap;
#endif`,j2=`#ifdef USE_IRIDESCENCEMAP
uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
uniform sampler2D iridescenceThicknessMap;
#endif`,J2=`#ifdef OPAQUE
diffuseColor.a=1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a*=material.transmissionAlpha;
#endif
gl_FragColor=vec4(outgoingLight,diffuseColor.a);`,$2=`vec3 packNormalToRGB(const in vec3 normal){
return normalize(normal)*0.5+0.5;
}
vec3 unpackRGBToNormal(const in vec3 rgb){
return 2.0*rgb.xyz-1.0;
}
const float PackUpscale=256./255.;const float UnpackDownscale=255./256.;const float ShiftRight8=1./256.;
const float Inv255=1./255.;
const vec4 PackFactors=vec4(1.0,256.0,256.0*256.0,256.0*256.0*256.0);
const vec2 UnpackFactors2=vec2(UnpackDownscale,1.0/PackFactors.g);
const vec3 UnpackFactors3=vec3(UnpackDownscale/PackFactors.rg,1.0/PackFactors.b);
const vec4 UnpackFactors4=vec4(UnpackDownscale/PackFactors.rgb,1.0/PackFactors.a);
vec4 packDepthToRGBA(const in float v){
if(v<=0.0)
return vec4(0.,0.,0.,0.);
if(v>=1.0)
return vec4(1.,1.,1.,1.);
float vuf;
float af=modf(v*PackFactors.a,vuf);
float bf=modf(vuf*ShiftRight8,vuf);
float gf=modf(vuf*ShiftRight8,vuf);
return vec4(vuf*Inv255,gf*PackUpscale,bf*PackUpscale,af);
}
vec3 packDepthToRGB(const in float v){
if(v<=0.0)
return vec3(0.,0.,0.);
if(v>=1.0)
return vec3(1.,1.,1.);
float vuf;
float bf=modf(v*PackFactors.b,vuf);
float gf=modf(vuf*ShiftRight8,vuf);
return vec3(vuf*Inv255,gf*PackUpscale,bf);
}
vec2 packDepthToRG(const in float v){
if(v<=0.0)
return vec2(0.,0.);
if(v>=1.0)
return vec2(1.,1.);
float vuf;
float gf=modf(v*256.,vuf);
return vec2(vuf*Inv255,gf);
}
float unpackRGBAToDepth(const in vec4 v){
return dot(v,UnpackFactors4);
}
float unpackRGBToDepth(const in vec3 v){
return dot(v,UnpackFactors3);
}
float unpackRGToDepth(const in vec2 v){
return v.r*UnpackFactors2.r+v.g*UnpackFactors2.g;
}
vec4 pack2HalfToRGBA(const in vec2 v){
vec4 r=vec4(v.x,fract(v.x*255.0),v.y,fract(v.y*255.0));
return vec4(r.x-r.y/255.0,r.y,r.z-r.w/255.0,r.w);
}
vec2 unpackRGBATo2Half(const in vec4 v){
return vec2(v.x+(v.y/255.0),v.z+(v.w/255.0));
}
float viewZToOrthographicDepth(const in float viewZ,const in float near,const in float far){
return (viewZ+near)/(near-far);
}
float orthographicDepthToViewZ(const in float depth,const in float near,const in float far){
return depth*(near-far)-near;
}
float viewZToPerspectiveDepth(const in float viewZ,const in float near,const in float far){
return ((near+viewZ)*far)/((far-near)*viewZ);
}
float perspectiveDepthToViewZ(const in float depth,const in float near,const in float far){
return (near*far)/((far-near)*depth-far);
}`,K2=`#ifdef PREMULTIPLIED_ALPHA
gl_FragColor.rgb*=gl_FragColor.a;
#endif`,Q2=`vec4 mvPosition=vec4(transformed,1.0);
#ifdef USE_BATCHING
mvPosition=batchingMatrix*mvPosition;
#endif
#ifdef USE_INSTANCING
mvPosition=instanceMatrix*mvPosition;
#endif
mvPosition=modelViewMatrix*mvPosition;
gl_Position=projectionMatrix*mvPosition;`,eg=`#ifdef DITHERING
gl_FragColor.rgb=dithering(gl_FragColor.rgb);
#endif`,tg=`#ifdef DITHERING
vec3 dithering(vec3 color){
float grid_position=rand(gl_FragCoord.xy);
vec3 dither_shift_RGB=vec3(0.25/255.0,-0.25/255.0,0.25/255.0);
dither_shift_RGB=mix(2.0*dither_shift_RGB,-2.0*dither_shift_RGB,grid_position);
return color+dither_shift_RGB;
}
#endif`,ng=`float roughnessFactor=roughness;
#ifdef USE_ROUGHNESSMAP
vec4 texelRoughness=texture2D(roughnessMap,vRoughnessMapUv);
roughnessFactor*=texelRoughness.g;
#endif`,ig=`#ifdef USE_ROUGHNESSMAP
uniform sampler2D roughnessMap;
#endif`,sg=`#if NUM_SPOT_LIGHT_COORDS>0
varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS>0
uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
#if NUM_DIR_LIGHT_SHADOWS>0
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
#if NUM_SPOT_LIGHT_SHADOWS>0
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
#if NUM_POINT_LIGHT_SHADOWS>0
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
return step(compare,unpackRGBAToDepth(texture2D(depths,uv)));
}
vec2 texture2DDistribution(sampler2D shadow,vec2 uv){
return unpackRGBATo2Half(texture2D(shadow,uv));
}
float VSMShadow (sampler2D shadow,vec2 uv,float compare){
float occlusion=1.0;
vec2 distribution=texture2DDistribution(shadow,uv);
float hard_shadow=step(compare ,distribution.x);
if (hard_shadow!=1.0){
float distance=compare-distribution.x;
float variance=max(0.00000,distribution.y*distribution.y);
float softness_probability=variance/(variance+distance*distance);			softness_probability=clamp((softness_probability-0.3)/(0.95-0.3),0.0,1.0);			occlusion=clamp(max(hard_shadow,softness_probability),0.0,1.0);
}
return occlusion;
}
float getShadow(sampler2D shadowMap,vec2 shadowMapSize,float shadowIntensity,float shadowBias,float shadowRadius,vec4 shadowCoord){
float shadow=1.0;
shadowCoord.xyz/=shadowCoord.w;
shadowCoord.z+=shadowBias;
bool inFrustum=shadowCoord.x>=0.0&&shadowCoord.x<=1.0&&shadowCoord.y>=0.0&&shadowCoord.y<=1.0;
bool frustumTest=inFrustum&&shadowCoord.z<=1.0;
if (frustumTest){
#if defined(SHADOWMAP_TYPE_PCF)
vec2 texelSize=vec2(1.0)/shadowMapSize;
float dx0=- texelSize.x*shadowRadius;
float dy0=- texelSize.y*shadowRadius;
float dx1=+ texelSize.x*shadowRadius;
float dy1=+ texelSize.y*shadowRadius;
float dx2=dx0/2.0;
float dy2=dy0/2.0;
float dx3=dx1/2.0;
float dy3=dy1/2.0;
shadow=(
texture2DCompare(shadowMap,shadowCoord.xy+vec2(dx0,dy0),shadowCoord.z) +
texture2DCompare(shadowMap,shadowCoord.xy+vec2(0.0,dy0),shadowCoord.z) +
texture2DCompare(shadowMap,shadowCoord.xy+vec2(dx1,dy0),shadowCoord.z) +
texture2DCompare(shadowMap,shadowCoord.xy+vec2(dx2,dy2),shadowCoord.z) +
texture2DCompare(shadowMap,shadowCoord.xy+vec2(0.0,dy2),shadowCoord.z) +
texture2DCompare(shadowMap,shadowCoord.xy+vec2(dx3,dy2),shadowCoord.z) +
texture2DCompare(shadowMap,shadowCoord.xy+vec2(dx0,0.0),shadowCoord.z) +
texture2DCompare(shadowMap,shadowCoord.xy+vec2(dx2,0.0),shadowCoord.z) +
texture2DCompare(shadowMap,shadowCoord.xy,shadowCoord.z) +
texture2DCompare(shadowMap,shadowCoord.xy+vec2(dx3,0.0),shadowCoord.z) +
texture2DCompare(shadowMap,shadowCoord.xy+vec2(dx1,0.0),shadowCoord.z) +
texture2DCompare(shadowMap,shadowCoord.xy+vec2(dx2,dy3),shadowCoord.z) +
texture2DCompare(shadowMap,shadowCoord.xy+vec2(0.0,dy3),shadowCoord.z) +
texture2DCompare(shadowMap,shadowCoord.xy+vec2(dx3,dy3),shadowCoord.z) +
texture2DCompare(shadowMap,shadowCoord.xy+vec2(dx0,dy1),shadowCoord.z) +
texture2DCompare(shadowMap,shadowCoord.xy+vec2(0.0,dy1),shadowCoord.z) +
texture2DCompare(shadowMap,shadowCoord.xy+vec2(dx1,dy1),shadowCoord.z)
)*(1.0/17.0);
#elif defined(SHADOWMAP_TYPE_PCF_SOFT)
vec2 texelSize=vec2(1.0)/shadowMapSize;
float dx=texelSize.x;
float dy=texelSize.y;
vec2 uv=shadowCoord.xy;
vec2 f=fract(uv*shadowMapSize+0.5);
uv-=f*texelSize;
shadow=(
texture2DCompare(shadowMap,uv,shadowCoord.z) +
texture2DCompare(shadowMap,uv+vec2(dx,0.0),shadowCoord.z) +
texture2DCompare(shadowMap,uv+vec2(0.0,dy),shadowCoord.z) +
texture2DCompare(shadowMap,uv+texelSize,shadowCoord.z) +
mix(texture2DCompare(shadowMap,uv+vec2(-dx,0.0),shadowCoord.z),
 texture2DCompare(shadowMap,uv+vec2(2.0*dx,0.0),shadowCoord.z),
 f.x) +
mix(texture2DCompare(shadowMap,uv+vec2(-dx,dy),shadowCoord.z),
 texture2DCompare(shadowMap,uv+vec2(2.0*dx,dy),shadowCoord.z),
 f.x) +
mix(texture2DCompare(shadowMap,uv+vec2(0.0,-dy),shadowCoord.z),
 texture2DCompare(shadowMap,uv+vec2(0.0,2.0*dy),shadowCoord.z),
 f.y) +
mix(texture2DCompare(shadowMap,uv+vec2(dx,-dy),shadowCoord.z),
 texture2DCompare(shadowMap,uv+vec2(dx,2.0*dy),shadowCoord.z),
 f.y) +
mix(mix(texture2DCompare(shadowMap,uv+vec2(-dx,-dy),shadowCoord.z),
  texture2DCompare(shadowMap,uv+vec2(2.0*dx,-dy),shadowCoord.z),
  f.x),
 mix(texture2DCompare(shadowMap,uv+vec2(-dx,2.0*dy),shadowCoord.z),
  texture2DCompare(shadowMap,uv+vec2(2.0*dx,2.0*dy),shadowCoord.z),
  f.x),
 f.y)
)*(1.0/9.0);
#elif defined(SHADOWMAP_TYPE_VSM)
shadow=VSMShadow(shadowMap,shadowCoord.xy,shadowCoord.z);
#else
shadow=texture2DCompare(shadowMap,shadowCoord.xy,shadowCoord.z);
#endif
}
return mix(1.0,shadow,shadowIntensity);
}
vec2 cubeToUV(vec3 v,float texelSizeY){
vec3 absV=abs(v);
float scaleToCube=1.0/max(absV.x,max(absV.y,absV.z));
absV*=scaleToCube;
v*=scaleToCube*(1.0-2.0*texelSizeY);
vec2 planar=v.xy;
float almostATexel=1.5*texelSizeY;
float almostOne=1.0-almostATexel;
if (absV.z>=almostOne){
if (v.z>0.0)
planar.x=4.0-v.x;
} else if (absV.x>=almostOne){
float signX=sign(v.x);
planar.x=v.z*signX+2.0*signX;
} else if (absV.y>=almostOne){
float signY=sign(v.y);
planar.x=v.x+2.0*signY+2.0;
planar.y=v.z*signY-2.0;
}
return vec2(0.125,0.25)*planar+vec2(0.375,0.75);
}
float getPointShadow(sampler2D shadowMap,vec2 shadowMapSize,float shadowIntensity,float shadowBias,float shadowRadius,vec4 shadowCoord,float shadowCameraNear,float shadowCameraFar){
float shadow=1.0;
vec3 lightToPosition=shadowCoord.xyz;

float lightToPositionLength=length(lightToPosition);
if (lightToPositionLength-shadowCameraFar<=0.0&&lightToPositionLength-shadowCameraNear>=0.0){
float dp=(lightToPositionLength-shadowCameraNear)/(shadowCameraFar-shadowCameraNear);			dp+=shadowBias;
vec3 bd3D=normalize(lightToPosition);
vec2 texelSize=vec2(1.0)/(shadowMapSize*vec2(4.0,2.0));
#if defined(SHADOWMAP_TYPE_PCF)||defined(SHADOWMAP_TYPE_PCF_SOFT)||defined(SHADOWMAP_TYPE_VSM)
vec2 offset=vec2(- 1,1)*shadowRadius*texelSize.y;
shadow=(
texture2DCompare(shadowMap,cubeToUV(bd3D+offset.xyy,texelSize.y),dp) +
texture2DCompare(shadowMap,cubeToUV(bd3D+offset.yyy,texelSize.y),dp) +
texture2DCompare(shadowMap,cubeToUV(bd3D+offset.xyx,texelSize.y),dp) +
texture2DCompare(shadowMap,cubeToUV(bd3D+offset.yyx,texelSize.y),dp) +
texture2DCompare(shadowMap,cubeToUV(bd3D,texelSize.y),dp) +
texture2DCompare(shadowMap,cubeToUV(bd3D+offset.xxy,texelSize.y),dp) +
texture2DCompare(shadowMap,cubeToUV(bd3D+offset.yxy,texelSize.y),dp) +
texture2DCompare(shadowMap,cubeToUV(bd3D+offset.xxx,texelSize.y),dp) +
texture2DCompare(shadowMap,cubeToUV(bd3D+offset.yxx,texelSize.y),dp)
)*(1.0/9.0);
#else
shadow=texture2DCompare(shadowMap,cubeToUV(bd3D,texelSize.y),dp);
#endif
}
return mix(1.0,shadow,shadowIntensity);
}
#endif`,rg=`#if NUM_SPOT_LIGHT_COORDS>0
uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
#if NUM_DIR_LIGHT_SHADOWS>0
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
#if NUM_SPOT_LIGHT_SHADOWS>0
struct SpotLightShadow{
float shadowIntensity;
float shadowBias;
float shadowNormalBias;
float shadowRadius;
vec2 shadowMapSize;
};
uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
#endif
#if NUM_POINT_LIGHT_SHADOWS>0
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
#endif`,og=`#if (defined(USE_SHADOWMAP)&&(NUM_DIR_LIGHT_SHADOWS>0||NUM_POINT_LIGHT_SHADOWS>0))||(NUM_SPOT_LIGHT_COORDS>0)
vec3 shadowWorldNormal=inverseTransformDirection(transformedNormal,viewMatrix);
vec4 shadowWorldPosition;
#endif
#if defined(USE_SHADOWMAP)
#if NUM_DIR_LIGHT_SHADOWS>0
#pragma unroll_loop_start
for (int i=0;i<NUM_DIR_LIGHT_SHADOWS;i ++){
shadowWorldPosition=worldPosition+vec4(shadowWorldNormal*directionalLightShadows[ i ].shadowNormalBias,0);
vDirectionalShadowCoord[ i ]=directionalShadowMatrix[ i ]*shadowWorldPosition;
}
#pragma unroll_loop_end
#endif
#if NUM_POINT_LIGHT_SHADOWS>0
#pragma unroll_loop_start
for (int i=0;i<NUM_POINT_LIGHT_SHADOWS;i ++){
shadowWorldPosition=worldPosition+vec4(shadowWorldNormal*pointLightShadows[ i ].shadowNormalBias,0);
vPointShadowCoord[ i ]=pointShadowMatrix[ i ]*shadowWorldPosition;
}
#pragma unroll_loop_end
#endif
#endif
#if NUM_SPOT_LIGHT_COORDS>0
#pragma unroll_loop_start
for (int i=0;i<NUM_SPOT_LIGHT_COORDS;i ++){
shadowWorldPosition=worldPosition;
#if (defined(USE_SHADOWMAP)&&UNROLLED_LOOP_INDEX<NUM_SPOT_LIGHT_SHADOWS)
shadowWorldPosition.xyz+=shadowWorldNormal*spotLightShadows[ i ].shadowNormalBias;
#endif
vSpotLightCoord[ i ]=spotLightMatrix[ i ]*shadowWorldPosition;
}
#pragma unroll_loop_end
#endif`,ag=`float getShadowMask(){
float shadow=1.0;
#ifdef USE_SHADOWMAP
#if NUM_DIR_LIGHT_SHADOWS>0
DirectionalLightShadow directionalLight;
#pragma unroll_loop_start
for (int i=0;i<NUM_DIR_LIGHT_SHADOWS;i ++){
directionalLight=directionalLightShadows[ i ];
shadow*=receiveShadow?getShadow(directionalShadowMap[ i ],directionalLight.shadowMapSize,directionalLight.shadowIntensity,directionalLight.shadowBias,directionalLight.shadowRadius,vDirectionalShadowCoord[ i ]):1.0;
}
#pragma unroll_loop_end
#endif
#if NUM_SPOT_LIGHT_SHADOWS>0
SpotLightShadow spotLight;
#pragma unroll_loop_start
for (int i=0;i<NUM_SPOT_LIGHT_SHADOWS;i ++){
spotLight=spotLightShadows[ i ];
shadow*=receiveShadow?getShadow(spotShadowMap[ i ],spotLight.shadowMapSize,spotLight.shadowIntensity,spotLight.shadowBias,spotLight.shadowRadius,vSpotLightCoord[ i ]):1.0;
}
#pragma unroll_loop_end
#endif
#if NUM_POINT_LIGHT_SHADOWS>0
PointLightShadow pointLight;
#pragma unroll_loop_start
for (int i=0;i<NUM_POINT_LIGHT_SHADOWS;i ++){
pointLight=pointLightShadows[ i ];
shadow*=receiveShadow?getPointShadow(pointShadowMap[ i ],pointLight.shadowMapSize,pointLight.shadowIntensity,pointLight.shadowBias,pointLight.shadowRadius,vPointShadowCoord[ i ],pointLight.shadowCameraNear,pointLight.shadowCameraFar):1.0;
}
#pragma unroll_loop_end
#endif
#endif
return shadow;
}`,cg=`#ifdef USE_SKINNING
mat4 boneMatX=getBoneMatrix(skinIndex.x);
mat4 boneMatY=getBoneMatrix(skinIndex.y);
mat4 boneMatZ=getBoneMatrix(skinIndex.z);
mat4 boneMatW=getBoneMatrix(skinIndex.w);
#endif`,lg=`#ifdef USE_SKINNING
uniform mat4 bindMatrix;
uniform mat4 bindMatrixInverse;
uniform highp sampler2D boneTexture;
mat4 getBoneMatrix(const in float i){
int size=textureSize(boneTexture,0).x;
int j=int(i)*4;
int x=j%size;
int y=j/size;
vec4 v1=texelFetch(boneTexture,ivec2(x,y),0);
vec4 v2=texelFetch(boneTexture,ivec2(x+1,y),0);
vec4 v3=texelFetch(boneTexture,ivec2(x+2,y),0);
vec4 v4=texelFetch(boneTexture,ivec2(x+3,y),0);
return mat4(v1,v2,v3,v4);
}
#endif`,hg=`#ifdef USE_SKINNING
vec4 skinVertex=bindMatrix*vec4(transformed,1.0);
vec4 skinned=vec4(0.0);
skinned+=boneMatX*skinVertex*skinWeight.x;
skinned+=boneMatY*skinVertex*skinWeight.y;
skinned+=boneMatZ*skinVertex*skinWeight.z;
skinned+=boneMatW*skinVertex*skinWeight.w;
transformed=(bindMatrixInverse*skinned).xyz;
#endif`,fg=`#ifdef USE_SKINNING
mat4 skinMatrix=mat4(0.0);
skinMatrix+=skinWeight.x*boneMatX;
skinMatrix+=skinWeight.y*boneMatY;
skinMatrix+=skinWeight.z*boneMatZ;
skinMatrix+=skinWeight.w*boneMatW;
skinMatrix=bindMatrixInverse*skinMatrix*bindMatrix;
objectNormal=vec4(skinMatrix*vec4(objectNormal,0.0)).xyz;
#ifdef USE_TANGENT
objectTangent=vec4(skinMatrix*vec4(objectTangent,0.0)).xyz;
#endif
#endif`,ug=`float specularStrength;
#ifdef USE_SPECULARMAP
vec4 texelSpecular=texture2D(specularMap,vSpecularMapUv);
specularStrength=texelSpecular.r;
#else
specularStrength=1.0;
#endif`,dg=`#ifdef USE_SPECULARMAP
uniform sampler2D specularMap;
#endif`,pg=`#if defined(TONE_MAPPING)
gl_FragColor.rgb=toneMapping(gl_FragColor.rgb);
#endif`,mg=`#ifndef saturate
#define saturate(a) clamp(a,0.0,1.0)
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping(vec3 color){
return saturate(toneMappingExposure*color);
}
vec3 ReinhardToneMapping(vec3 color){
color*=toneMappingExposure;
return saturate(color/(vec3(1.0)+color));
}
vec3 CineonToneMapping(vec3 color){
color*=toneMappingExposure;
color=max(vec3(0.0),color-0.004);
return pow((color*(6.2*color+0.5))/(color*(6.2*color+1.7)+0.06),vec3(2.2));
}
vec3 RRTAndODTFit(vec3 v){
vec3 a=v*(v+0.0245786)-0.000090537;
vec3 b=v*(0.983729*v+0.4329510)+0.238081;
return a/b;
}
vec3 ACESFilmicToneMapping(vec3 color){
const mat3 ACESInputMat=mat3(
vec3(0.59719,0.07600,0.02840),		vec3(0.35458,0.90834,0.13383),
vec3(0.04823,0.01566,0.83777)
);
const mat3 ACESOutputMat=mat3(
vec3( 1.60475,-0.10208,-0.00327),		vec3(-0.53108, 1.10813,-0.07276),
vec3(-0.07367,-0.00605, 1.07602)
);
color*=toneMappingExposure/0.6;
color=ACESInputMat*color;
color=RRTAndODTFit(color);
color=ACESOutputMat*color;
return saturate(color);
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB=mat3(
vec3(1.6605,- 0.1246,- 0.0182),
vec3(- 0.5876,1.1329,- 0.1006),
vec3(- 0.0728,- 0.0083,1.1187)
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020=mat3(
vec3(0.6274,0.0691,0.0164),
vec3(0.3293,0.9195,0.0880),
vec3(0.0433,0.0113,0.8956)
);
vec3 agxDefaultContrastApprox(vec3 x){
vec3 x2=x*x;
vec3 x4=x2*x2;
return+15.5*x4*x2
- 40.14*x4*x
+ 31.96*x4
- 6.868*x2*x
+ 0.4298*x2
+ 0.1191*x
- 0.00232;
}
vec3 AgXToneMapping(vec3 color){
const mat3 AgXInsetMatrix=mat3(
vec3(0.856627153315983,0.137318972929847,0.11189821299995),
vec3(0.0951212405381588,0.761241990602591,0.0767994186031903),
vec3(0.0482516061458583,0.101439036467562,0.811302368396859)
);
const mat3 AgXOutsetMatrix=mat3(
vec3(1.1271005818144368,- 0.1413297634984383,- 0.14132976349843826),
vec3(- 0.11060664309660323,1.157823702216272,- 0.11060664309660294),
vec3(- 0.016493938717834573,- 0.016493938717834257,1.2519364065950405)
);
const float AgxMinEv=- 12.47393;	const float AgxMaxEv=4.026069;
color*=toneMappingExposure;
color=LINEAR_SRGB_TO_LINEAR_REC2020*color;
color=AgXInsetMatrix*color;
color=max(color,1e-10);	color=log2(color);
color=(color-AgxMinEv)/(AgxMaxEv-AgxMinEv);
color=clamp(color,0.0,1.0);
color=agxDefaultContrastApprox(color);
color=AgXOutsetMatrix*color;
color=pow(max(vec3(0.0),color),vec3(2.2));
color=LINEAR_REC2020_TO_LINEAR_SRGB*color;
color=clamp(color,0.0,1.0);
return color;
}
vec3 NeutralToneMapping(vec3 color){
const float StartCompression=0.8-0.04;
const float Desaturation=0.15;
color*=toneMappingExposure;
float x=min(color.r,min(color.g,color.b));
float offset=x<0.08?x-6.25*x*x:0.04;
color-=offset;
float peak=max(color.r,max(color.g,color.b));
if (peak<StartCompression) return color;
float d=1.-StartCompression;
float newPeak=1.-d*d/(peak+d-StartCompression);
color*=newPeak/peak;
float g=1.-1./(Desaturation*(peak-newPeak)+1.);
return mix(color,vec3(newPeak),g);
}
vec3 CustomToneMapping(vec3 color){ return color;}`,gg=`#ifdef USE_TRANSMISSION
material.transmission=transmission;
material.transmissionAlpha=1.0;
material.thickness=thickness;
material.attenuationDistance=attenuationDistance;
material.attenuationColor=attenuationColor;
#ifdef USE_TRANSMISSIONMAP
material.transmission*=texture2D(transmissionMap,vTransmissionMapUv).r;
#endif
#ifdef USE_THICKNESSMAP
material.thickness*=texture2D(thicknessMap,vThicknessMapUv).g;
#endif
vec3 pos=vWorldPosition;
vec3 v=normalize(cameraPosition-pos);
vec3 n=inverseTransformDirection(normal,viewMatrix);
vec4 transmitted=getIBLVolumeRefraction(
n,v,material.roughness,material.diffuseColor,material.specularColor,material.specularF90,
pos,modelMatrix,viewMatrix,projectionMatrix,material.dispersion,material.ior,material.thickness,
material.attenuationColor,material.attenuationDistance);
material.transmissionAlpha=mix(material.transmissionAlpha,transmitted.a,material.transmission);
totalDiffuse=mix(totalDiffuse,transmitted.rgb,material.transmission);
#endif`,xg=`#ifdef USE_TRANSMISSION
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
return (1.0/6.0)*(a*(a*(- a+3.0)-3.0)+1.0);
}
float w1(float a){
return (1.0/6.0)*(a *  a*(3.0*a-6.0)+4.0);
}
float w2(float a){
return (1.0/6.0)*(a*(a*(- 3.0*a+3.0)+3.0)+1.0);
}
float w3(float a){
return (1.0/6.0)*(a*a*a);
}
float g0(float a){
return w0(a)+w1(a);
}
float g1(float a){
return w2(a)+w3(a);
}
float h0(float a){
return-1.0+w1(a)/(w0(a)+w1(a));
}
float h1(float a){
return 1.0+w3(a)/(w2(a)+w3(a));
}
vec4 bicubic(sampler2D tex,vec2 uv,vec4 texelSize,float lod){
uv=uv*texelSize.zw+0.5;
vec2 iuv=floor(uv);
vec2 fuv=fract(uv);
float g0x=g0(fuv.x);
float g1x=g1(fuv.x);
float h0x=h0(fuv.x);
float h1x=h1(fuv.x);
float h0y=h0(fuv.y);
float h1y=h1(fuv.y);
vec2 p0=(vec2(iuv.x+h0x,iuv.y+h0y)-0.5)*texelSize.xy;
vec2 p1=(vec2(iuv.x+h1x,iuv.y+h0y)-0.5)*texelSize.xy;
vec2 p2=(vec2(iuv.x+h0x,iuv.y+h1y)-0.5)*texelSize.xy;
vec2 p3=(vec2(iuv.x+h1x,iuv.y+h1y)-0.5)*texelSize.xy;
return g0(fuv.y)*(g0x*textureLod(tex,p0,lod)+g1x*textureLod(tex,p1,lod)) +
g1(fuv.y)*(g0x*textureLod(tex,p2,lod)+g1x*textureLod(tex,p3,lod));
}
vec4 textureBicubic(sampler2D sampler,vec2 uv,float lod){
vec2 fLodSize=vec2(textureSize(sampler,int(lod)));
vec2 cLodSize=vec2(textureSize(sampler,int(lod+1.0)));
vec2 fLodSizeInv=1.0/fLodSize;
vec2 cLodSizeInv=1.0/cLodSize;
vec4 fSample=bicubic(sampler,uv,vec4(fLodSizeInv,fLodSize),floor(lod));
vec4 cSample=bicubic(sampler,uv,vec4(cLodSizeInv,cLodSize),ceil(lod));
return mix(fSample,cSample,fract(lod));
}
vec3 getVolumeTransmissionRay(const in vec3 n,const in vec3 v,const in float thickness,const in float ior,const in mat4 modelMatrix){
vec3 refractionVector=refract(- v,normalize(n),1.0/ior);
vec3 modelScale;
modelScale.x=length(vec3(modelMatrix[ 0 ].xyz));
modelScale.y=length(vec3(modelMatrix[ 1 ].xyz));
modelScale.z=length(vec3(modelMatrix[ 2 ].xyz));
return normalize(refractionVector)*thickness*modelScale;
}
float applyIorToRoughness(const in float roughness,const in float ior){
return roughness*clamp(ior*2.0-2.0,0.0,1.0);
}
vec4 getTransmissionSample(const in vec2 fragCoord,const in float roughness,const in float ior){
float lod=log2(transmissionSamplerSize.x)*applyIorToRoughness(roughness,ior);
return textureBicubic(transmissionSamplerMap,fragCoord.xy,lod);
}
vec3 volumeAttenuation(const in float transmissionDistance,const in vec3 attenuationColor,const in float attenuationDistance){
if (isinf(attenuationDistance)){
return vec3(1.0);
} else{
vec3 attenuationCoefficient=-log(attenuationColor)/attenuationDistance;
vec3 transmittance=exp(- attenuationCoefficient*transmissionDistance);			return transmittance;
}
}
vec4 getIBLVolumeRefraction(const in vec3 n,const in vec3 v,const in float roughness,const in vec3 diffuseColor,
const in vec3 specularColor,const in float specularF90,const in vec3 position,const in mat4 modelMatrix,
const in mat4 viewMatrix,const in mat4 projMatrix,const in float dispersion,const in float ior,const in float thickness,
const in vec3 attenuationColor,const in float attenuationDistance){
vec4 transmittedLight;
vec3 transmittance;
#ifdef USE_DISPERSION
float halfSpread=(ior-1.0)*0.025*dispersion;
vec3 iors=vec3(ior-halfSpread,ior,ior+halfSpread);
for (int i=0;i<3;i ++){
vec3 transmissionRay=getVolumeTransmissionRay(n,v,thickness,iors[ i ],modelMatrix);
vec3 refractedRayExit=position+transmissionRay;
vec4 ndcPos=projMatrix*viewMatrix*vec4(refractedRayExit,1.0);
vec2 refractionCoords=ndcPos.xy/ndcPos.w;
refractionCoords+=1.0;
refractionCoords/=2.0;
vec4 transmissionSample=getTransmissionSample(refractionCoords,roughness,iors[ i ]);
transmittedLight[ i ]=transmissionSample[ i ];
transmittedLight.a+=transmissionSample.a;
transmittance[ i ]=diffuseColor[ i ]*volumeAttenuation(length(transmissionRay),attenuationColor,attenuationDistance)[ i ];
}
transmittedLight.a/=3.0;
#else
vec3 transmissionRay=getVolumeTransmissionRay(n,v,thickness,ior,modelMatrix);
vec3 refractedRayExit=position+transmissionRay;
vec4 ndcPos=projMatrix*viewMatrix*vec4(refractedRayExit,1.0);
vec2 refractionCoords=ndcPos.xy/ndcPos.w;
refractionCoords+=1.0;
refractionCoords/=2.0;
transmittedLight=getTransmissionSample(refractionCoords,roughness,ior);
transmittance=diffuseColor*volumeAttenuation(length(transmissionRay),attenuationColor,attenuationDistance);
#endif
vec3 attenuatedColor=transmittance*transmittedLight.rgb;
vec3 F=EnvironmentBRDF(n,v,specularColor,specularF90,roughness);
float transmittanceFactor=(transmittance.r+transmittance.g+transmittance.b)/3.0;
return vec4((1.0-F)*attenuatedColor,1.0-(1.0-transmittedLight.a)*transmittanceFactor);
}
#endif`,vg=`#if defined(USE_UV)||defined(USE_ANISOTROPY)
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
#endif`,_g=`#if defined(USE_UV)||defined(USE_ANISOTROPY)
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
#endif`,yg=`#if defined(USE_UV)||defined(USE_ANISOTROPY)
vUv=vec3(uv,1).xy;
#endif
#ifdef USE_MAP
vMapUv=(mapTransform*vec3(MAP_UV,1)).xy;
#endif
#ifdef USE_ALPHAMAP
vAlphaMapUv=(alphaMapTransform*vec3(ALPHAMAP_UV,1)).xy;
#endif
#ifdef USE_LIGHTMAP
vLightMapUv=(lightMapTransform*vec3(LIGHTMAP_UV,1)).xy;
#endif
#ifdef USE_AOMAP
vAoMapUv=(aoMapTransform*vec3(AOMAP_UV,1)).xy;
#endif
#ifdef USE_BUMPMAP
vBumpMapUv=(bumpMapTransform*vec3(BUMPMAP_UV,1)).xy;
#endif
#ifdef USE_NORMALMAP
vNormalMapUv=(normalMapTransform*vec3(NORMALMAP_UV,1)).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
vDisplacementMapUv=(displacementMapTransform*vec3(DISPLACEMENTMAP_UV,1)).xy;
#endif
#ifdef USE_EMISSIVEMAP
vEmissiveMapUv=(emissiveMapTransform*vec3(EMISSIVEMAP_UV,1)).xy;
#endif
#ifdef USE_METALNESSMAP
vMetalnessMapUv=(metalnessMapTransform*vec3(METALNESSMAP_UV,1)).xy;
#endif
#ifdef USE_ROUGHNESSMAP
vRoughnessMapUv=(roughnessMapTransform*vec3(ROUGHNESSMAP_UV,1)).xy;
#endif
#ifdef USE_ANISOTROPYMAP
vAnisotropyMapUv=(anisotropyMapTransform*vec3(ANISOTROPYMAP_UV,1)).xy;
#endif
#ifdef USE_CLEARCOATMAP
vClearcoatMapUv=(clearcoatMapTransform*vec3(CLEARCOATMAP_UV,1)).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
vClearcoatNormalMapUv=(clearcoatNormalMapTransform*vec3(CLEARCOAT_NORMALMAP_UV,1)).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
vClearcoatRoughnessMapUv=(clearcoatRoughnessMapTransform*vec3(CLEARCOAT_ROUGHNESSMAP_UV,1)).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
vIridescenceMapUv=(iridescenceMapTransform*vec3(IRIDESCENCEMAP_UV,1)).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
vIridescenceThicknessMapUv=(iridescenceThicknessMapTransform*vec3(IRIDESCENCE_THICKNESSMAP_UV,1)).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
vSheenColorMapUv=(sheenColorMapTransform*vec3(SHEEN_COLORMAP_UV,1)).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
vSheenRoughnessMapUv=(sheenRoughnessMapTransform*vec3(SHEEN_ROUGHNESSMAP_UV,1)).xy;
#endif
#ifdef USE_SPECULARMAP
vSpecularMapUv=(specularMapTransform*vec3(SPECULARMAP_UV,1)).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
vSpecularColorMapUv=(specularColorMapTransform*vec3(SPECULAR_COLORMAP_UV,1)).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
vSpecularIntensityMapUv=(specularIntensityMapTransform*vec3(SPECULAR_INTENSITYMAP_UV,1)).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
vTransmissionMapUv=(transmissionMapTransform*vec3(TRANSMISSIONMAP_UV,1)).xy;
#endif
#ifdef USE_THICKNESSMAP
vThicknessMapUv=(thicknessMapTransform*vec3(THICKNESSMAP_UV,1)).xy;
#endif`,Mg=`#if defined(USE_ENVMAP)||defined(DISTANCE)||defined (USE_SHADOWMAP)||defined (USE_TRANSMISSION)||NUM_SPOT_LIGHT_COORDS>0
vec4 worldPosition=vec4(transformed,1.0);
#ifdef USE_BATCHING
worldPosition=batchingMatrix*worldPosition;
#endif
#ifdef USE_INSTANCING
worldPosition=instanceMatrix*worldPosition;
#endif
worldPosition=modelMatrix*worldPosition;
#endif`,bg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main(){
vUv=(uvTransform*vec3(uv,1)).xy;
gl_Position=vec4(position.xy,1.0,1.0);
}`,Sg=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main(){
vec4 texColor=texture2D(t2D,vUv);
#ifdef DECODE_VIDEO_TEXTURE
texColor=vec4(mix(pow(texColor.rgb*0.9478672986+vec3(0.0521327014),vec3(2.4)),texColor.rgb*0.0773993808,vec3(lessThanEqual(texColor.rgb,vec3(0.04045)))),texColor.w);
#endif
texColor.rgb*=backgroundIntensity;
gl_FragColor=texColor;
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,wg=`varying vec3 vWorldDirection;
#include <common>
void main(){
vWorldDirection=transformDirection(position,modelMatrix);
#include <begin_vertex>
#include <project_vertex>
gl_Position.z=gl_Position.w;
}`,Tg=`#ifdef ENVMAP_TYPE_CUBE
uniform samplerCube envMap;
#elif defined(ENVMAP_TYPE_CUBE_UV)
uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main(){
#ifdef ENVMAP_TYPE_CUBE
vec4 texColor=textureCube(envMap,backgroundRotation*vec3(flipEnvMap*vWorldDirection.x,vWorldDirection.yz));
#elif defined(ENVMAP_TYPE_CUBE_UV)
vec4 texColor=textureCubeUV(envMap,backgroundRotation*vWorldDirection,backgroundBlurriness);
#else
vec4 texColor=vec4(0.0,0.0,0.0,1.0);
#endif
texColor.rgb*=backgroundIntensity;
gl_FragColor=texColor;
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,Eg=`varying vec3 vWorldDirection;
#include <common>
void main(){
vWorldDirection=transformDirection(position,modelMatrix);
#include <begin_vertex>
#include <project_vertex>
gl_Position.z=gl_Position.w;
}`,Ag=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main(){
vec4 texColor=textureCube(tCube,vec3(tFlip*vWorldDirection.x,vWorldDirection.yz));
gl_FragColor=texColor;
gl_FragColor.a*=opacity;
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,Cg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main(){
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
vHighPrecisionZW=gl_Position.zw;
}`,Rg=`#if DEPTH_PACKING==3200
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
void main(){
vec4 diffuseColor=vec4(1.0);
#include <clipping_planes_fragment>
#if DEPTH_PACKING==3200
diffuseColor.a=opacity;
#endif
#include <map_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
#include <logdepthbuf_fragment>
float fragCoordZ=0.5*vHighPrecisionZW[0]/vHighPrecisionZW[1]+0.5;
#if DEPTH_PACKING==3200
gl_FragColor=vec4(vec3(1.0-fragCoordZ),opacity);
#elif DEPTH_PACKING==3201
gl_FragColor=packDepthToRGBA(fragCoordZ);
#elif DEPTH_PACKING==3202
gl_FragColor=vec4(packDepthToRGB(fragCoordZ),1.0);
#elif DEPTH_PACKING==3203
gl_FragColor=vec4(packDepthToRG(fragCoordZ),0.0,1.0);
#endif
}`,Ig=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main(){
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
vWorldPosition=worldPosition.xyz;
}`,Pg=`#define DISTANCE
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
void main (){
vec4 diffuseColor=vec4(1.0);
#include <clipping_planes_fragment>
#include <map_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
float dist=length(vWorldPosition-referencePosition);
dist=(dist-nearDistance)/(farDistance-nearDistance);
dist=saturate(dist);
gl_FragColor=packDepthToRGBA(dist);
}`,Lg=`varying vec3 vWorldDirection;
#include <common>
void main(){
vWorldDirection=transformDirection(position,modelMatrix);
#include <begin_vertex>
#include <project_vertex>
}`,Dg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main(){
vec3 direction=normalize(vWorldDirection);
vec2 sampleUV=equirectUv(direction);
gl_FragColor=texture2D(tEquirect,sampleUV);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,Ug=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main(){
vLineDistance=scale*lineDistance;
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
}`,Ng=`uniform vec3 diffuse;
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
void main(){
vec4 diffuseColor=vec4(diffuse,opacity);
#include <clipping_planes_fragment>
if (mod(vLineDistance,totalSize)>dashSize){
discard;
}
vec3 outgoingLight=vec3(0.0);
#include <logdepthbuf_fragment>
#include <map_fragment>
#include <color_fragment>
outgoingLight=diffuseColor.rgb;
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
}`,Fg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main(){
#include <uv_vertex>
#include <color_vertex>
#include <morphinstance_vertex>
#include <morphcolor_vertex>
#include <batching_vertex>
#if defined (USE_ENVMAP)||defined (USE_SKINNING)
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
}`,Og=`uniform vec3 diffuse;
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
void main(){
vec4 diffuseColor=vec4(diffuse,opacity);
#include <clipping_planes_fragment>
#include <logdepthbuf_fragment>
#include <map_fragment>
#include <color_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
#include <specularmap_fragment>
ReflectedLight reflectedLight=ReflectedLight(vec3(0.0),vec3(0.0),vec3(0.0),vec3(0.0));
#ifdef USE_LIGHTMAP
vec4 lightMapTexel=texture2D(lightMap,vLightMapUv);
reflectedLight.indirectDiffuse+=lightMapTexel.rgb*lightMapIntensity*RECIPROCAL_PI;
#else
reflectedLight.indirectDiffuse+=vec3(1.0);
#endif
#include <aomap_fragment>
reflectedLight.indirectDiffuse*=diffuseColor.rgb;
vec3 outgoingLight=reflectedLight.indirectDiffuse;
#include <envmap_fragment>
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
#include <dithering_fragment>
}`,Bg=`#define LAMBERT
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
void main(){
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
vViewPosition=- mvPosition.xyz;
#include <worldpos_vertex>
#include <envmap_vertex>
#include <shadowmap_vertex>
#include <fog_vertex>
}`,zg=`#define LAMBERT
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
void main(){
vec4 diffuseColor=vec4(diffuse,opacity);
#include <clipping_planes_fragment>
ReflectedLight reflectedLight=ReflectedLight(vec3(0.0),vec3(0.0),vec3(0.0),vec3(0.0));
vec3 totalEmissiveRadiance=emissive;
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
vec3 outgoingLight=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse+totalEmissiveRadiance;
#include <envmap_fragment>
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
#include <dithering_fragment>
}`,kg=`#define MATCAP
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
void main(){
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
vViewPosition=- mvPosition.xyz;
}`,Vg=`#define MATCAP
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
void main(){
vec4 diffuseColor=vec4(diffuse,opacity);
#include <clipping_planes_fragment>
#include <logdepthbuf_fragment>
#include <map_fragment>
#include <color_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
#include <normal_fragment_begin>
#include <normal_fragment_maps>
vec3 viewDir=normalize(vViewPosition);
vec3 x=normalize(vec3(viewDir.z,0.0,- viewDir.x));
vec3 y=cross(viewDir,x);
vec2 uv=vec2(dot(x,normal),dot(y,normal))*0.495+0.5;
#ifdef USE_MATCAP
vec4 matcapColor=texture2D(matcap,uv);
#else
vec4 matcapColor=vec4(vec3(mix(0.2,0.8,uv.y)),1.0);
#endif
vec3 outgoingLight=diffuseColor.rgb*matcapColor.rgb;
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
#include <dithering_fragment>
}`,Gg=`#define NORMAL
#if defined(FLAT_SHADED)||defined(USE_BUMPMAP)||defined(USE_NORMALMAP_TANGENTSPACE)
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
void main(){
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
#if defined(FLAT_SHADED)||defined(USE_BUMPMAP)||defined(USE_NORMALMAP_TANGENTSPACE)
vViewPosition=- mvPosition.xyz;
#endif
}`,Hg=`#define NORMAL
uniform float opacity;
#if defined(FLAT_SHADED)||defined(USE_BUMPMAP)||defined(USE_NORMALMAP_TANGENTSPACE)
varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main(){
vec4 diffuseColor=vec4(0.0,0.0,0.0,opacity);
#include <clipping_planes_fragment>
#include <logdepthbuf_fragment>
#include <normal_fragment_begin>
#include <normal_fragment_maps>
gl_FragColor=vec4(packNormalToRGB(normal),diffuseColor.a);
#ifdef OPAQUE
gl_FragColor.a=1.0;
#endif
}`,Wg=`#define PHONG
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
void main(){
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
vViewPosition=- mvPosition.xyz;
#include <worldpos_vertex>
#include <envmap_vertex>
#include <shadowmap_vertex>
#include <fog_vertex>
}`,Xg=`#define PHONG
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
void main(){
vec4 diffuseColor=vec4(diffuse,opacity);
#include <clipping_planes_fragment>
ReflectedLight reflectedLight=ReflectedLight(vec3(0.0),vec3(0.0),vec3(0.0),vec3(0.0));
vec3 totalEmissiveRadiance=emissive;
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
vec3 outgoingLight=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse+reflectedLight.directSpecular+reflectedLight.indirectSpecular+totalEmissiveRadiance;
#include <envmap_fragment>
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
#include <dithering_fragment>
}`,qg=`#define STANDARD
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
void main(){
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
vViewPosition=- mvPosition.xyz;
#include <worldpos_vertex>
#include <shadowmap_vertex>
#include <fog_vertex>
#ifdef USE_TRANSMISSION
vWorldPosition=worldPosition.xyz;
#endif
}`,Yg=`#define STANDARD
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
void main(){
vec4 diffuseColor=vec4(diffuse,opacity);
#include <clipping_planes_fragment>
ReflectedLight reflectedLight=ReflectedLight(vec3(0.0),vec3(0.0),vec3(0.0),vec3(0.0));
vec3 totalEmissiveRadiance=emissive;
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
vec3 totalDiffuse=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse;
vec3 totalSpecular=reflectedLight.directSpecular+reflectedLight.indirectSpecular;
#include <transmission_fragment>
vec3 outgoingLight=totalDiffuse+totalSpecular+totalEmissiveRadiance;
#ifdef USE_SHEEN
float sheenEnergyComp=1.0-0.157*max3(material.sheenColor);
outgoingLight=outgoingLight*sheenEnergyComp+sheenSpecularDirect+sheenSpecularIndirect;
#endif
#ifdef USE_CLEARCOAT
float dotNVcc=saturate(dot(geometryClearcoatNormal,geometryViewDir));
vec3 Fcc=F_Schlick(material.clearcoatF0,material.clearcoatF90,dotNVcc);
outgoingLight=outgoingLight*(1.0-material.clearcoat*Fcc)+(clearcoatSpecularDirect+clearcoatSpecularIndirect)*material.clearcoat;
#endif
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
#include <dithering_fragment>
}`,Zg=`#define TOON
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
void main(){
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
vViewPosition=- mvPosition.xyz;
#include <worldpos_vertex>
#include <shadowmap_vertex>
#include <fog_vertex>
}`,jg=`#define TOON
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
void main(){
vec4 diffuseColor=vec4(diffuse,opacity);
#include <clipping_planes_fragment>
ReflectedLight reflectedLight=ReflectedLight(vec3(0.0),vec3(0.0),vec3(0.0),vec3(0.0));
vec3 totalEmissiveRadiance=emissive;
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
vec3 outgoingLight=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse+totalEmissiveRadiance;
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
#include <dithering_fragment>
}`,Jg=`uniform float size;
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
void main(){
#ifdef USE_POINTS_UV
vUv=(uvTransform*vec3(uv,1)).xy;
#endif
#include <color_vertex>
#include <morphinstance_vertex>
#include <morphcolor_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <project_vertex>
gl_PointSize=size;
#ifdef USE_SIZEATTENUATION
bool isPerspective=isPerspectiveMatrix(projectionMatrix);
if (isPerspective) gl_PointSize*=(scale / - mvPosition.z);
#endif
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
#include <worldpos_vertex>
#include <fog_vertex>
}`,$g=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main(){
vec4 diffuseColor=vec4(diffuse,opacity);
#include <clipping_planes_fragment>
vec3 outgoingLight=vec3(0.0);
#include <logdepthbuf_fragment>
#include <map_particle_fragment>
#include <color_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
outgoingLight=diffuseColor.rgb;
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
#include <premultiplied_alpha_fragment>
}`,Kg=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main(){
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
}`,Qg=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main(){
#include <logdepthbuf_fragment>
gl_FragColor=vec4(color,opacity*(1.0-getShadowMask()));
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`,e3=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main(){
#include <uv_vertex>
vec4 mvPosition=modelViewMatrix[ 3 ];
vec2 scale=vec2(length(modelMatrix[ 0 ].xyz),length(modelMatrix[ 1 ].xyz));
#ifndef USE_SIZEATTENUATION
bool isPerspective=isPerspectiveMatrix(projectionMatrix);
if (isPerspective) scale *= - mvPosition.z;
#endif
vec2 alignedPosition=(position.xy-(center-vec2(0.5)))*scale;
vec2 rotatedPosition;
rotatedPosition.x=cos(rotation)*alignedPosition.x-sin(rotation)*alignedPosition.y;
rotatedPosition.y=sin(rotation)*alignedPosition.x+cos(rotation)*alignedPosition.y;
mvPosition.xy+=rotatedPosition;
gl_Position=projectionMatrix*mvPosition;
#include <logdepthbuf_vertex>
#include <clipping_planes_vertex>
#include <fog_vertex>
}`,t3=`uniform vec3 diffuse;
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
void main(){
vec4 diffuseColor=vec4(diffuse,opacity);
#include <clipping_planes_fragment>
vec3 outgoingLight=vec3(0.0);
#include <logdepthbuf_fragment>
#include <map_fragment>
#include <alphamap_fragment>
#include <alphatest_fragment>
#include <alphahash_fragment>
outgoingLight=diffuseColor.rgb;
#include <opaque_fragment>
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`,it={alphahash_fragment:Sm,alphahash_pars_fragment:wm,alphamap_fragment:Tm,alphamap_pars_fragment:Em,alphatest_fragment:Am,alphatest_pars_fragment:Cm,aomap_fragment:Rm,aomap_pars_fragment:Im,batching_pars_vertex:Pm,batching_vertex:Lm,begin_vertex:Dm,beginnormal_vertex:Um,bsdfs:Nm,iridescence_fragment:Fm,bumpmap_pars_fragment:Om,clipping_planes_fragment:Bm,clipping_planes_pars_fragment:zm,clipping_planes_pars_vertex:km,clipping_planes_vertex:Vm,color_fragment:Gm,color_pars_fragment:Hm,color_pars_vertex:Wm,color_vertex:Xm,common:qm,cube_uv_reflection_fragment:Ym,defaultnormal_vertex:Zm,displacementmap_pars_vertex:jm,displacementmap_vertex:Jm,emissivemap_fragment:$m,emissivemap_pars_fragment:Km,colorspace_fragment:Qm,colorspace_pars_fragment:e2,envmap_fragment:t2,envmap_common_pars_fragment:n2,envmap_pars_fragment:i2,envmap_pars_vertex:s2,envmap_physical_pars_fragment:m2,envmap_vertex:r2,fog_vertex:o2,fog_pars_vertex:a2,fog_fragment:c2,fog_pars_fragment:l2,gradientmap_pars_fragment:h2,lightmap_pars_fragment:f2,lights_lambert_fragment:u2,lights_lambert_pars_fragment:d2,lights_pars_begin:p2,lights_toon_fragment:g2,lights_toon_pars_fragment:x2,lights_phong_fragment:v2,lights_phong_pars_fragment:_2,lights_physical_fragment:y2,lights_physical_pars_fragment:M2,lights_fragment_begin:b2,lights_fragment_maps:S2,lights_fragment_end:w2,logdepthbuf_fragment:T2,logdepthbuf_pars_fragment:E2,logdepthbuf_pars_vertex:A2,logdepthbuf_vertex:C2,map_fragment:R2,map_pars_fragment:I2,map_particle_fragment:P2,map_particle_pars_fragment:L2,metalnessmap_fragment:D2,metalnessmap_pars_fragment:U2,morphinstance_vertex:N2,morphcolor_vertex:F2,morphnormal_vertex:O2,morphtarget_pars_vertex:B2,morphtarget_vertex:z2,normal_fragment_begin:k2,normal_fragment_maps:V2,normal_pars_fragment:G2,normal_pars_vertex:H2,normal_vertex:W2,normalmap_pars_fragment:X2,clearcoat_normal_fragment_begin:q2,clearcoat_normal_fragment_maps:Y2,clearcoat_pars_fragment:Z2,iridescence_pars_fragment:j2,opaque_fragment:J2,packing:$2,premultiplied_alpha_fragment:K2,project_vertex:Q2,dithering_fragment:eg,dithering_pars_fragment:tg,roughnessmap_fragment:ng,roughnessmap_pars_fragment:ig,shadowmap_pars_fragment:sg,shadowmap_pars_vertex:rg,shadowmap_vertex:og,shadowmask_pars_fragment:ag,skinbase_vertex:cg,skinning_pars_vertex:lg,skinning_vertex:hg,skinnormal_vertex:fg,specularmap_fragment:ug,specularmap_pars_fragment:dg,tonemapping_fragment:pg,tonemapping_pars_fragment:mg,transmission_fragment:gg,transmission_pars_fragment:xg,uv_pars_fragment:vg,uv_pars_vertex:_g,uv_vertex:yg,worldpos_vertex:Mg,background_vert:bg,background_frag:Sg,backgroundCube_vert:wg,backgroundCube_frag:Tg,cube_vert:Eg,cube_frag:Ag,depth_vert:Cg,depth_frag:Rg,distanceRGBA_vert:Ig,distanceRGBA_frag:Pg,equirect_vert:Lg,equirect_frag:Dg,linedashed_vert:Ug,linedashed_frag:Ng,meshbasic_vert:Fg,meshbasic_frag:Og,meshlambert_vert:Bg,meshlambert_frag:zg,meshmatcap_vert:kg,meshmatcap_frag:Vg,meshnormal_vert:Gg,meshnormal_frag:Hg,meshphong_vert:Wg,meshphong_frag:Xg,meshphysical_vert:qg,meshphysical_frag:Yg,meshtoon_vert:Zg,meshtoon_frag:jg,points_vert:Jg,points_frag:$g,shadow_vert:Kg,shadow_frag:Qg,sprite_vert:e3,sprite_frag:t3},ge={common:{diffuse:{value:new vt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new $e},alphaMap:{value:null},alphaMapTransform:{value:new $e},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new $e}},envmap:{envMap:{value:null},envMapRotation:{value:new $e},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new $e}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new $e}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new $e},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new $e},normalScale:{value:new xt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new $e},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new $e}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new $e}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new $e}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new vt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new vt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new $e},alphaTest:{value:0},uvTransform:{value:new $e}},sprite:{diffuse:{value:new vt(16777215)},opacity:{value:1},center:{value:new xt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new $e},alphaMap:{value:null},alphaMapTransform:{value:new $e},alphaTest:{value:0}}},Ci={basic:{uniforms:fn([ge.common,ge.specularmap,ge.envmap,ge.aomap,ge.lightmap,ge.fog]),vertexShader:it.meshbasic_vert,fragmentShader:it.meshbasic_frag},lambert:{uniforms:fn([ge.common,ge.specularmap,ge.envmap,ge.aomap,ge.lightmap,ge.emissivemap,ge.bumpmap,ge.normalmap,ge.displacementmap,ge.fog,ge.lights,{emissive:{value:new vt(0)}}]),vertexShader:it.meshlambert_vert,fragmentShader:it.meshlambert_frag},phong:{uniforms:fn([ge.common,ge.specularmap,ge.envmap,ge.aomap,ge.lightmap,ge.emissivemap,ge.bumpmap,ge.normalmap,ge.displacementmap,ge.fog,ge.lights,{emissive:{value:new vt(0)},specular:{value:new vt(1118481)},shininess:{value:30}}]),vertexShader:it.meshphong_vert,fragmentShader:it.meshphong_frag},standard:{uniforms:fn([ge.common,ge.envmap,ge.aomap,ge.lightmap,ge.emissivemap,ge.bumpmap,ge.normalmap,ge.displacementmap,ge.roughnessmap,ge.metalnessmap,ge.fog,ge.lights,{emissive:{value:new vt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:it.meshphysical_vert,fragmentShader:it.meshphysical_frag},toon:{uniforms:fn([ge.common,ge.aomap,ge.lightmap,ge.emissivemap,ge.bumpmap,ge.normalmap,ge.displacementmap,ge.gradientmap,ge.fog,ge.lights,{emissive:{value:new vt(0)}}]),vertexShader:it.meshtoon_vert,fragmentShader:it.meshtoon_frag},matcap:{uniforms:fn([ge.common,ge.bumpmap,ge.normalmap,ge.displacementmap,ge.fog,{matcap:{value:null}}]),vertexShader:it.meshmatcap_vert,fragmentShader:it.meshmatcap_frag},points:{uniforms:fn([ge.points,ge.fog]),vertexShader:it.points_vert,fragmentShader:it.points_frag},dashed:{uniforms:fn([ge.common,ge.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:it.linedashed_vert,fragmentShader:it.linedashed_frag},depth:{uniforms:fn([ge.common,ge.displacementmap]),vertexShader:it.depth_vert,fragmentShader:it.depth_frag},normal:{uniforms:fn([ge.common,ge.bumpmap,ge.normalmap,ge.displacementmap,{opacity:{value:1}}]),vertexShader:it.meshnormal_vert,fragmentShader:it.meshnormal_frag},sprite:{uniforms:fn([ge.sprite,ge.fog]),vertexShader:it.sprite_vert,fragmentShader:it.sprite_frag},background:{uniforms:{uvTransform:{value:new $e},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:it.background_vert,fragmentShader:it.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new $e}},vertexShader:it.backgroundCube_vert,fragmentShader:it.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:it.cube_vert,fragmentShader:it.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:it.equirect_vert,fragmentShader:it.equirect_frag},distanceRGBA:{uniforms:fn([ge.common,ge.displacementmap,{referencePosition:{value:new V},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:it.distanceRGBA_vert,fragmentShader:it.distanceRGBA_frag},shadow:{uniforms:fn([ge.lights,ge.fog,{color:{value:new vt(0)},opacity:{value:1}}]),vertexShader:it.shadow_vert,fragmentShader:it.shadow_frag}};Ci.physical={uniforms:fn([Ci.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new $e},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new $e},clearcoatNormalScale:{value:new xt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new $e},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new $e},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new $e},sheen:{value:0},sheenColor:{value:new vt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new $e},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new $e},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new $e},transmissionSamplerSize:{value:new xt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new $e},attenuationDistance:{value:0},attenuationColor:{value:new vt(0)},specularColor:{value:new vt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new $e},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new $e},anisotropyVector:{value:new xt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new $e}}]),vertexShader:it.meshphysical_vert,fragmentShader:it.meshphysical_frag};var gl={r:0,b:0,g:0},mr=new $n,n3=new Vt;function i3(i,e,t,n,s,r,o){let a=new vt(0),c=r===!0?0:1,l,h,d=null,f=0,p=null;function g(y){let M=y.isScene===!0?y.background:null;return M&&M.isTexture&&(M=(y.backgroundBlurriness>0?t:e).get(M)),M}function x(y){let M=!1,A=g(y);A===null?u(a,c):A&&A.isColor&&(u(A,1),M=!0);let w=i.xr.getEnvironmentBlendMode();w==="additive"?n.buffers.color.setClear(0,0,0,1,o):w==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||M)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(y,M){let A=g(M);A&&(A.isCubeTexture||A.mapping===ea)?(h===void 0&&(h=new pt(new Kr(1,1,1),new Et({name:"BackgroundCubeMaterial",uniforms:pr(Ci.backgroundCube.uniforms),vertexShader:Ci.backgroundCube.vertexShader,fragmentShader:Ci.backgroundCube.fragmentShader,side:Qt,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(w,R,L){this.matrixWorld.copyPosition(L.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),mr.copy(M.backgroundRotation),mr.x*=-1,mr.y*=-1,mr.z*=-1,A.isCubeTexture&&A.isRenderTargetTexture===!1&&(mr.y*=-1,mr.z*=-1),h.material.uniforms.envMap.value=A,h.material.uniforms.flipEnvMap.value=A.isCubeTexture&&A.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(n3.makeRotationFromEuler(mr)),h.material.toneMapped=lt.getTransfer(A.colorSpace)!==wt,(d!==A||f!==A.version||p!==i.toneMapping)&&(h.material.needsUpdate=!0,d=A,f=A.version,p=i.toneMapping),h.layers.enableAll(),y.unshift(h,h.geometry,h.material,0,0,null)):A&&A.isTexture&&(l===void 0&&(l=new pt(new Zi(2,2),new Et({name:"BackgroundMaterial",uniforms:pr(Ci.background.uniforms),vertexShader:Ci.background.vertexShader,fragmentShader:Ci.background.fragmentShader,side:Xi,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=A,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.toneMapped=lt.getTransfer(A.colorSpace)!==wt,A.matrixAutoUpdate===!0&&A.updateMatrix(),l.material.uniforms.uvTransform.value.copy(A.matrix),(d!==A||f!==A.version||p!==i.toneMapping)&&(l.material.needsUpdate=!0,d=A,f=A.version,p=i.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null))}function u(y,M){y.getRGB(gl,nf(i)),n.buffers.color.setClear(gl.r,gl.g,gl.b,M,o)}function _(){h!==void 0&&(h.geometry.dispose(),h.material.dispose()),l!==void 0&&(l.geometry.dispose(),l.material.dispose())}return{getClearColor:function(){return a},setClearColor:function(y,M=1){a.set(y),c=M,u(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(y){c=y,u(a,c)},render:x,addToRenderList:m,dispose:_}}function s3(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,o=!1;function a(b,P,k,N,H){let j=!1,Y=d(N,k,P);r!==Y&&(r=Y,l(r.object)),j=p(b,N,k,H),j&&g(b,N,k,H),H!==null&&e.update(H,i.ELEMENT_ARRAY_BUFFER),(j||o)&&(o=!1,M(b,P,k,N),H!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(H).buffer))}function c(){return i.createVertexArray()}function l(b){return i.bindVertexArray(b)}function h(b){return i.deleteVertexArray(b)}function d(b,P,k){let N=k.wireframe===!0,H=n[b.id];H===void 0&&(H={},n[b.id]=H);let j=H[P.id];j===void 0&&(j={},H[P.id]=j);let Y=j[N];return Y===void 0&&(Y=f(c()),j[N]=Y),Y}function f(b){let P=[],k=[],N=[];for(let H=0;H<t;H++)P[H]=0,k[H]=0,N[H]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:k,attributeDivisors:N,object:b,attributes:{},index:null}}function p(b,P,k,N){let H=r.attributes,j=P.attributes,Y=0,K=k.getAttributes();for(let X in K)if(K[X].location>=0){let fe=H[X],de=j[X];if(de===void 0&&(X==="instanceMatrix"&&b.instanceMatrix&&(de=b.instanceMatrix),X==="instanceColor"&&b.instanceColor&&(de=b.instanceColor)),fe===void 0||fe.attribute!==de||de&&fe.data!==de.data)return!0;Y++}return r.attributesNum!==Y||r.index!==N}function g(b,P,k,N){let H={},j=P.attributes,Y=0,K=k.getAttributes();for(let X in K)if(K[X].location>=0){let fe=j[X];fe===void 0&&(X==="instanceMatrix"&&b.instanceMatrix&&(fe=b.instanceMatrix),X==="instanceColor"&&b.instanceColor&&(fe=b.instanceColor));let de={};de.attribute=fe,fe&&fe.data&&(de.data=fe.data),H[X]=de,Y++}r.attributes=H,r.attributesNum=Y,r.index=N}function x(){let b=r.newAttributes;for(let P=0,k=b.length;P<k;P++)b[P]=0}function m(b){u(b,0)}function u(b,P){let k=r.newAttributes,N=r.enabledAttributes,H=r.attributeDivisors;k[b]=1,N[b]===0&&(i.enableVertexAttribArray(b),N[b]=1),H[b]!==P&&(i.vertexAttribDivisor(b,P),H[b]=P)}function _(){let b=r.newAttributes,P=r.enabledAttributes;for(let k=0,N=P.length;k<N;k++)P[k]!==b[k]&&(i.disableVertexAttribArray(k),P[k]=0)}function y(b,P,k,N,H,j,Y){Y===!0?i.vertexAttribIPointer(b,P,k,H,j):i.vertexAttribPointer(b,P,k,N,H,j)}function M(b,P,k,N){x();let H=N.attributes,j=k.getAttributes(),Y=P.defaultAttributeValues;for(let K in j){let X=j[K];if(X.location>=0){let se=H[K];if(se===void 0&&(K==="instanceMatrix"&&b.instanceMatrix&&(se=b.instanceMatrix),K==="instanceColor"&&b.instanceColor&&(se=b.instanceColor)),se!==void 0){let fe=se.normalized,de=se.itemSize,Be=e.get(se);if(Be===void 0)continue;let Xe=Be.buffer,J=Be.type,oe=Be.bytesPerElement,we=J===i.INT||J===i.UNSIGNED_INT||se.gpuType===Bc;if(se.isInterleavedBufferAttribute){let he=se.data,Ne=he.stride,De=se.offset;if(he.isInstancedInterleavedBuffer){for(let He=0;He<X.locationSize;He++)u(X.location+He,he.meshPerAttribute);b.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=he.meshPerAttribute*he.count)}else for(let He=0;He<X.locationSize;He++)m(X.location+He);i.bindBuffer(i.ARRAY_BUFFER,Xe);for(let He=0;He<X.locationSize;He++)y(X.location+He,de/X.locationSize,J,fe,Ne*oe,(De+de/X.locationSize*He)*oe,we)}else{if(se.isInstancedBufferAttribute){for(let he=0;he<X.locationSize;he++)u(X.location+he,se.meshPerAttribute);b.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=se.meshPerAttribute*se.count)}else for(let he=0;he<X.locationSize;he++)m(X.location+he);i.bindBuffer(i.ARRAY_BUFFER,Xe);for(let he=0;he<X.locationSize;he++)y(X.location+he,de/X.locationSize,J,fe,de*oe,de/X.locationSize*he*oe,we)}}else if(Y!==void 0){let fe=Y[K];if(fe!==void 0)switch(fe.length){case 2:i.vertexAttrib2fv(X.location,fe);break;case 3:i.vertexAttrib3fv(X.location,fe);break;case 4:i.vertexAttrib4fv(X.location,fe);break;default:i.vertexAttrib1fv(X.location,fe)}}}}_()}function A(){L();for(let b in n){let P=n[b];for(let k in P){let N=P[k];for(let H in N)h(N[H].object),delete N[H];delete P[k]}delete n[b]}}function w(b){if(n[b.id]===void 0)return;let P=n[b.id];for(let k in P){let N=P[k];for(let H in N)h(N[H].object),delete N[H];delete P[k]}delete n[b.id]}function R(b){for(let P in n){let k=n[P];if(k[b.id]===void 0)continue;let N=k[b.id];for(let H in N)h(N[H].object),delete N[H];delete k[b.id]}}function L(){S(),o=!0,r!==s&&(r=s,l(r.object))}function S(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:L,resetDefaultState:S,dispose:A,releaseStatesOfGeometry:w,releaseStatesOfProgram:R,initAttributes:x,enableAttribute:m,disableUnusedAttributes:_}}function r3(i,e,t){let n;function s(l){n=l}function r(l,h){i.drawArrays(n,l,h),t.update(h,n,1)}function o(l,h,d){d!==0&&(i.drawArraysInstanced(n,l,h,d),t.update(h,n,d))}function a(l,h,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,h,0,d);let p=0;for(let g=0;g<d;g++)p+=h[g];t.update(p,n,1)}function c(l,h,d,f){if(d===0)return;let p=e.get("WEBGL_multi_draw");if(p===null)for(let g=0;g<l.length;g++)o(l[g],h[g],f[g]);else{p.multiDrawArraysInstancedWEBGL(n,l,0,h,0,f,0,d);let g=0;for(let x=0;x<d;x++)g+=h[x]*f[x];t.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function o3(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let R=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(R.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(R){return!(R!==ei&&n.convert(R)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(R){let L=R===io&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(R!==Ei&&n.convert(R)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&R!==Ai&&!L)}function c(R){if(R==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";R="mediump"}return R==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",h=c(l);h!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let d=t.logarithmicDepthBuffer===!0,f=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),p=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),u=i.getParameter(i.MAX_VERTEX_ATTRIBS),_=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),y=i.getParameter(i.MAX_VARYING_VECTORS),M=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),A=g>0,w=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:d,reverseDepthBuffer:f,maxTextures:p,maxVertexTextures:g,maxTextureSize:x,maxCubemapSize:m,maxAttributes:u,maxVertexUniforms:_,maxVaryings:y,maxFragmentUniforms:M,vertexTextures:A,maxSamples:w}}function a3(i){let e=this,t=null,n=0,s=!1,r=!1,o=new Si,a=new $e,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(d,f){let p=d.length!==0||f||n!==0||s;return s=f,n=d.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,f){t=h(d,f,0)},this.setState=function(d,f,p){let g=d.clippingPlanes,x=d.clipIntersection,m=d.clipShadows,u=i.get(d);if(!s||g===null||g.length===0||r&&!m)r?h(null):l();else{let _=r?0:n,y=_*4,M=u.clippingState||null;c.value=M,M=h(g,f,y,p);for(let A=0;A!==y;++A)M[A]=t[A];u.clippingState=M,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=_}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(d,f,p,g){let x=d!==null?d.length:0,m=null;if(x!==0){if(m=c.value,g!==!0||m===null){let u=p+x*4,_=f.matrixWorldInverse;a.getNormalMatrix(_),(m===null||m.length<u)&&(m=new Float32Array(u));for(let y=0,M=p;y!==x;++y,M+=4)o.copy(d[y]).applyMatrix4(_,a),o.normal.toArray(m,M),m[M+3]=o.constant}c.value=m,c.needsUpdate=!0}return e.numPlanes=x,e.numIntersection=0,m}}function c3(i){let e=new WeakMap;function t(o,a){return a===Nc?o.mapping=hr:a===Fc&&(o.mapping=fr),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===Nc||a===Fc)if(e.has(o)){let c=e.get(o).texture;return t(c,o.mapping)}else{let c=o.image;if(c&&c.height>0){let l=new pc(c.height);return l.fromEquirectangularTexture(i,o),e.set(o,l),o.addEventListener("dispose",s),t(l.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let c=e.get(a);c!==void 0&&(e.delete(a),c.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}var ro=4,Xd=[.125,.215,.35,.446,.526,.582],vr=20,af=new to,qd=new vt,cf=null,lf=0,hf=0,ff=!1,xr=(1+Math.sqrt(5))/2,so=1/xr,Yd=[new V(-xr,so,0),new V(xr,so,0),new V(-so,0,xr),new V(so,0,xr),new V(0,xr,-so),new V(0,xr,so),new V(-1,1,-1),new V(1,1,-1),new V(-1,1,1),new V(1,1,1)],_l=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100){cf=this._renderer.getRenderTarget(),lf=this._renderer.getActiveCubeFace(),hf=this._renderer.getActiveMipmapLevel(),ff=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(e,n,s,r),t>0&&this._blur(r,0,0,t),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Jd(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=jd(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(cf,lf,hf),this._renderer.xr.enabled=ff,e.scissorTest=!1,xl(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===hr||e.mapping===fr?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),cf=this._renderer.getRenderTarget(),lf=this._renderer.getActiveCubeFace(),hf=this._renderer.getActiveMipmapLevel(),ff=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:yn,minFilter:yn,generateMipmaps:!1,type:io,format:ei,colorSpace:ar,depthBuffer:!1},s=Zd(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Zd(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=l3(r)),this._blurMaterial=h3(r,e,t)}return s}_compileMaterial(e){let t=new pt(this._lodPlanes[0],e);this._renderer.compile(t,af)}_sceneToCubeUV(e,t,n,s){let a=new cn(90,1,t,n),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],h=this._renderer,d=h.autoClear,f=h.toneMapping;h.getClearColor(qd),h.toneMapping=$i,h.autoClear=!1;let p=new Wo({name:"PMREM.Background",side:Qt,depthWrite:!1,depthTest:!1}),g=new pt(new Kr,p),x=!1,m=e.background;m?m.isColor&&(p.color.copy(m),e.background=null,x=!0):(p.color.copy(qd),x=!0);for(let u=0;u<6;u++){let _=u%3;_===0?(a.up.set(0,c[u],0),a.lookAt(l[u],0,0)):_===1?(a.up.set(0,0,c[u]),a.lookAt(0,l[u],0)):(a.up.set(0,c[u],0),a.lookAt(0,0,l[u]));let y=this._cubeSize;xl(s,_*y,u>2?y:0,y,y),h.setRenderTarget(s),x&&h.render(g,a),h.render(e,a)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=f,h.autoClear=d,e.background=m}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===hr||e.mapping===fr;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Jd()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=jd());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new pt(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=e;let c=this._cubeSize;xl(t,0,0,3*c,2*c),n.setRenderTarget(t),n.render(o,af)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=Yd[(s-r-1)%Yd.length];this._blur(e,r-1,r,o,a)}t.autoClear=n}_blur(e,t,n,s,r){let o=this._pingPongRenderTarget;this._halfBlur(e,o,t,n,s,"latitudinal",r),this._halfBlur(o,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,o,a){let c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,d=new pt(this._lodPlanes[s],l),f=l.uniforms,p=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*vr-1),x=r/g,m=isFinite(r)?1+Math.floor(h*x):vr;m>vr&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${vr}`);let u=[],_=0;for(let R=0;R<vr;++R){let L=R/x,S=Math.exp(-L*L/2);u.push(S),R===0?_+=S:R<m&&(_+=2*S)}for(let R=0;R<u.length;R++)u[R]=u[R]/_;f.envMap.value=e.texture,f.samples.value=m,f.weights.value=u,f.latitudinal.value=o==="latitudinal",a&&(f.poleAxis.value=a);let{_lodMax:y}=this;f.dTheta.value=g,f.mipInt.value=y-n;let M=this._sizeLods[s],A=3*M*(s>y-ro?s-y+ro:0),w=4*(this._cubeSize-M);xl(t,A,w,3*M,2*M),c.setRenderTarget(t),c.render(d,af)}};function l3(i){let e=[],t=[],n=[],s=i,r=i-ro+1+Xd.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);t.push(a);let c=1/a;o>i-ro?c=Xd[o-i+ro-1]:o===0&&(c=0),n.push(c);let l=1/(a-2),h=-l,d=1+l,f=[h,h,d,h,d,d,h,h,d,d,h,d],p=6,g=6,x=3,m=2,u=1,_=new Float32Array(x*g*p),y=new Float32Array(m*g*p),M=new Float32Array(u*g*p);for(let w=0;w<p;w++){let R=w%3*2/3-1,L=w>2?0:-1,S=[R,L,0,R+2/3,L,0,R+2/3,L+1,0,R,L,0,R+2/3,L+1,0,R,L+1,0];_.set(S,x*g*w),y.set(f,m*g*w);let b=[w,w,w,w,w,w];M.set(b,u*g*w)}let A=new Rt;A.setAttribute("position",new zn(_,x)),A.setAttribute("uv",new zn(y,m)),A.setAttribute("faceIndex",new zn(M,u)),e.push(A),s>ro&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function Zd(i,e,t){let n=new En(i,e,t);return n.texture.mapping=ea,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function xl(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function h3(i,e,t){let n=new Float32Array(vr),s=new V(0,1,0);return new Et({name:"SphericalGaussianBlur",defines:{n:vr,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Mf(),fragmentShader:`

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
		`,blending:ji,depthTest:!1,depthWrite:!1})}function jd(){return new Et({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Mf(),fragmentShader:`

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
		`,blending:ji,depthTest:!1,depthWrite:!1})}function Jd(){return new Et({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Mf(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ji,depthTest:!1,depthWrite:!1})}function Mf(){return`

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
	`}function f3(i){let e=new WeakMap,t=null;function n(a){if(a&&a.isTexture){let c=a.mapping,l=c===Nc||c===Fc,h=c===hr||c===fr;if(l||h){let d=e.get(a),f=d!==void 0?d.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==f)return t===null&&(t=new _l(i)),d=l?t.fromEquirectangular(a,d):t.fromCubemap(a,d),d.texture.pmremVersion=a.pmremVersion,e.set(a,d),d.texture;if(d!==void 0)return d.texture;{let p=a.image;return l&&p&&p.height>0||h&&p&&s(p)?(t===null&&(t=new _l(i)),d=l?t.fromEquirectangular(a):t.fromCubemap(a),d.texture.pmremVersion=a.pmremVersion,e.set(a,d),a.addEventListener("dispose",r),d.texture):null}}}return a}function s(a){let c=0,l=6;for(let h=0;h<l;h++)a[h]!==void 0&&c++;return c===l}function r(a){let c=a.target;c.removeEventListener("dispose",r);let l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:o}}function u3(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&dr("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function d3(i,e,t,n){let s={},r=new WeakMap;function o(d){let f=d.target;f.index!==null&&e.remove(f.index);for(let g in f.attributes)e.remove(f.attributes[g]);f.removeEventListener("dispose",o),delete s[f.id];let p=r.get(f);p&&(e.remove(p),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,t.memory.geometries--}function a(d,f){return s[f.id]===!0||(f.addEventListener("dispose",o),s[f.id]=!0,t.memory.geometries++),f}function c(d){let f=d.attributes;for(let p in f)e.update(f[p],i.ARRAY_BUFFER)}function l(d){let f=[],p=d.index,g=d.attributes.position,x=0;if(p!==null){let _=p.array;x=p.version;for(let y=0,M=_.length;y<M;y+=3){let A=_[y+0],w=_[y+1],R=_[y+2];f.push(A,w,w,R,R,A)}}else if(g!==void 0){let _=g.array;x=g.version;for(let y=0,M=_.length/3-1;y<M;y+=3){let A=y+0,w=y+1,R=y+2;f.push(A,w,w,R,R,A)}}else return;let m=new(tf(f)?qo:Xo)(f,1);m.version=x;let u=r.get(d);u&&e.remove(u),r.set(d,m)}function h(d){let f=r.get(d);if(f){let p=d.index;p!==null&&f.version<p.version&&l(d)}else l(d);return r.get(d)}return{get:a,update:c,getWireframeAttribute:h}}function p3(i,e,t){let n;function s(f){n=f}let r,o;function a(f){r=f.type,o=f.bytesPerElement}function c(f,p){i.drawElements(n,p,r,f*o),t.update(p,n,1)}function l(f,p,g){g!==0&&(i.drawElementsInstanced(n,p,r,f*o,g),t.update(p,n,g))}function h(f,p,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,p,0,r,f,0,g);let m=0;for(let u=0;u<g;u++)m+=p[u];t.update(m,n,1)}function d(f,p,g,x){if(g===0)return;let m=e.get("WEBGL_multi_draw");if(m===null)for(let u=0;u<f.length;u++)l(f[u]/o,p[u],x[u]);else{m.multiDrawElementsInstancedWEBGL(n,p,0,r,f,0,x,0,g);let u=0;for(let _=0;_<g;_++)u+=p[_]*x[_];t.update(u,n,1)}}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=d}function m3(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(r/3);break;case i.LINES:t.lines+=a*(r/2);break;case i.LINE_STRIP:t.lines+=a*(r-1);break;case i.LINE_LOOP:t.lines+=a*r;break;case i.POINTS:t.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function g3(i,e,t){let n=new WeakMap,s=new Mt;function r(o,a,c){let l=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,d=h!==void 0?h.length:0,f=n.get(a);if(f===void 0||f.count!==d){let S=function(){R.dispose(),n.delete(a),a.removeEventListener("dispose",S)};f!==void 0&&f.texture.dispose();let p=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],u=a.morphAttributes.normal||[],_=a.morphAttributes.color||[],y=0;p===!0&&(y=1),g===!0&&(y=2),x===!0&&(y=3);let M=a.attributes.position.count*y,A=1;M>e.maxTextureSize&&(A=Math.ceil(M/e.maxTextureSize),M=e.maxTextureSize);let w=new Float32Array(M*A*4*d),R=new Go(w,M,A,d);R.type=Ai,R.needsUpdate=!0;let L=y*4;for(let b=0;b<d;b++){let P=m[b],k=u[b],N=_[b],H=M*A*4*b;for(let j=0;j<P.count;j++){let Y=j*L;p===!0&&(s.fromBufferAttribute(P,j),w[H+Y+0]=s.x,w[H+Y+1]=s.y,w[H+Y+2]=s.z,w[H+Y+3]=0),g===!0&&(s.fromBufferAttribute(k,j),w[H+Y+4]=s.x,w[H+Y+5]=s.y,w[H+Y+6]=s.z,w[H+Y+7]=0),x===!0&&(s.fromBufferAttribute(N,j),w[H+Y+8]=s.x,w[H+Y+9]=s.y,w[H+Y+10]=s.z,w[H+Y+11]=N.itemSize===4?s.w:1)}}f={count:d,texture:R,size:new xt(M,A)},n.set(a,f),a.addEventListener("dispose",S)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let p=0;for(let x=0;x<l.length;x++)p+=l[x];let g=a.morphTargetsRelative?1:1-p;c.getUniforms().setValue(i,"morphTargetBaseInfluence",g),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",f.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function x3(i,e,t,n){let s=new WeakMap;function r(c){let l=n.render.frame,h=c.geometry,d=e.get(c,h);if(s.get(d)!==l&&(e.update(d),s.set(d,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==l&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){let f=c.skeleton;s.get(f)!==l&&(f.update(),s.set(f,l))}return d}function o(){s=new WeakMap}function a(c){let l=c.target;l.removeEventListener("dispose",a),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:r,dispose:o}}var m0=new hn,$d=new Jo(1,1),g0=new Go,x0=new $r,v0=new Zo,Kd=[],Qd=[],e0=new Float32Array(16),t0=new Float32Array(9),n0=new Float32Array(4);function ao(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=Kd[s];if(r===void 0&&(r=new Float32Array(s),Kd[s]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(r,a)}return r}function Xt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function qt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Ml(i,e){let t=Qd[e];t===void 0&&(t=new Int32Array(e),Qd[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function v3(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function _3(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Xt(t,e))return;i.uniform2fv(this.addr,e),qt(t,e)}}function y3(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Xt(t,e))return;i.uniform3fv(this.addr,e),qt(t,e)}}function M3(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Xt(t,e))return;i.uniform4fv(this.addr,e),qt(t,e)}}function b3(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Xt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),qt(t,e)}else{if(Xt(t,n))return;n0.set(n),i.uniformMatrix2fv(this.addr,!1,n0),qt(t,n)}}function S3(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Xt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),qt(t,e)}else{if(Xt(t,n))return;t0.set(n),i.uniformMatrix3fv(this.addr,!1,t0),qt(t,n)}}function w3(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Xt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),qt(t,e)}else{if(Xt(t,n))return;e0.set(n),i.uniformMatrix4fv(this.addr,!1,e0),qt(t,n)}}function T3(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function E3(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Xt(t,e))return;i.uniform2iv(this.addr,e),qt(t,e)}}function A3(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Xt(t,e))return;i.uniform3iv(this.addr,e),qt(t,e)}}function C3(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Xt(t,e))return;i.uniform4iv(this.addr,e),qt(t,e)}}function R3(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function I3(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Xt(t,e))return;i.uniform2uiv(this.addr,e),qt(t,e)}}function P3(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Xt(t,e))return;i.uniform3uiv(this.addr,e),qt(t,e)}}function L3(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Xt(t,e))return;i.uniform4uiv(this.addr,e),qt(t,e)}}function D3(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?($d.compareFunction=Qh,r=$d):r=m0,t.setTexture2D(e||r,s)}function U3(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||x0,s)}function N3(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||v0,s)}function F3(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||g0,s)}function O3(i){switch(i){case 5126:return v3;case 35664:return _3;case 35665:return y3;case 35666:return M3;case 35674:return b3;case 35675:return S3;case 35676:return w3;case 5124:case 35670:return T3;case 35667:case 35671:return E3;case 35668:case 35672:return A3;case 35669:case 35673:return C3;case 5125:return R3;case 36294:return I3;case 36295:return P3;case 36296:return L3;case 35678:case 36198:case 36298:case 36306:case 35682:return D3;case 35679:case 36299:case 36307:return U3;case 35680:case 36300:case 36308:case 36293:return N3;case 36289:case 36303:case 36311:case 36292:return F3}}function B3(i,e){i.uniform1fv(this.addr,e)}function z3(i,e){let t=ao(e,this.size,2);i.uniform2fv(this.addr,t)}function k3(i,e){let t=ao(e,this.size,3);i.uniform3fv(this.addr,t)}function V3(i,e){let t=ao(e,this.size,4);i.uniform4fv(this.addr,t)}function G3(i,e){let t=ao(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function H3(i,e){let t=ao(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function W3(i,e){let t=ao(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function X3(i,e){i.uniform1iv(this.addr,e)}function q3(i,e){i.uniform2iv(this.addr,e)}function Y3(i,e){i.uniform3iv(this.addr,e)}function Z3(i,e){i.uniform4iv(this.addr,e)}function j3(i,e){i.uniform1uiv(this.addr,e)}function J3(i,e){i.uniform2uiv(this.addr,e)}function $3(i,e){i.uniform3uiv(this.addr,e)}function K3(i,e){i.uniform4uiv(this.addr,e)}function Q3(i,e,t){let n=this.cache,s=e.length,r=Ml(t,s);Xt(n,r)||(i.uniform1iv(this.addr,r),qt(n,r));for(let o=0;o!==s;++o)t.setTexture2D(e[o]||m0,r[o])}function ex(i,e,t){let n=this.cache,s=e.length,r=Ml(t,s);Xt(n,r)||(i.uniform1iv(this.addr,r),qt(n,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||x0,r[o])}function tx(i,e,t){let n=this.cache,s=e.length,r=Ml(t,s);Xt(n,r)||(i.uniform1iv(this.addr,r),qt(n,r));for(let o=0;o!==s;++o)t.setTextureCube(e[o]||v0,r[o])}function nx(i,e,t){let n=this.cache,s=e.length,r=Ml(t,s);Xt(n,r)||(i.uniform1iv(this.addr,r),qt(n,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||g0,r[o])}function ix(i){switch(i){case 5126:return B3;case 35664:return z3;case 35665:return k3;case 35666:return V3;case 35674:return G3;case 35675:return H3;case 35676:return W3;case 5124:case 35670:return X3;case 35667:case 35671:return q3;case 35668:case 35672:return Y3;case 35669:case 35673:return Z3;case 5125:return j3;case 36294:return J3;case 36295:return $3;case 36296:return K3;case 35678:case 36198:case 36298:case 36306:case 35682:return Q3;case 35679:case 36299:case 36307:return ex;case 35680:case 36300:case 36308:case 36293:return tx;case 36289:case 36303:case 36311:case 36292:return nx}}var df=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=O3(t.type)}},pf=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=ix(t.type)}},mf=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],n)}}},uf=/(\w+)(\])?(\[|\.)?/g;function i0(i,e){i.seq.push(e),i.map[e.id]=e}function sx(i,e,t){let n=i.name,s=n.length;for(uf.lastIndex=0;;){let r=uf.exec(n),o=uf.lastIndex,a=r[1],c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){i0(t,l===void 0?new df(a,i,e):new pf(a,i,e));break}else{let d=t.map[a];d===void 0&&(d=new mf(a),i0(t,d)),t=d}}}var oo=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=e.getActiveUniform(t,s),o=e.getUniformLocation(t,r.name);sx(r,o,this)}}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(e,c.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&n.push(o)}return n}};function s0(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var rx=37297,ox=0;function ax(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var r0=new $e;function cx(i){lt._getMatrix(r0,lt.workingColorSpace,i);let e=`mat3( ${r0.elements.map(t=>t.toFixed(4))} )`;switch(lt.getTransfer(i)){case zo:return[e,"LinearTransferOETF"];case wt:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function o0(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),s=i.getShaderInfoLog(e).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let o=parseInt(r[1]);return t.toUpperCase()+`

`+s+`

`+ax(i.getShaderSource(e),o)}else return s}function lx(i,e){let t=cx(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function hx(i,e){let t;switch(e){case _d:t="Linear";break;case yd:t="Reinhard";break;case Md:t="Cineon";break;case bd:t="ACESFilmic";break;case wd:t="AgX";break;case Td:t="Neutral";break;case Sd:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var vl=new V;function fx(){lt.getLuminanceCoefficients(vl);let i=vl.x.toFixed(4),e=vl.y.toFixed(4),t=vl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function ux(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(la).join(`
`)}function dx(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function px(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function la(i){return i!==""}function a0(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function c0(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var mx=/^[ \t]*#include +<([\w\d./]+)>/gm;function gf(i){return i.replace(mx,xx)}var gx=new Map;function xx(i,e){let t=it[e];if(t===void 0){let n=gx.get(e);if(n!==void 0)t=it[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return gf(t)}var vx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function l0(i){return i.replace(vx,_x)}function _x(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function h0(i){let e=`precision ${i.precision} float;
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
#define LOW_PRECISION`),e}function yx(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===zh?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===Ku?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Ti&&(e="SHADOWMAP_TYPE_VSM"),e}function Mx(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case hr:case fr:e="ENVMAP_TYPE_CUBE";break;case ea:e="ENVMAP_TYPE_CUBE_UV";break}return e}function bx(i){let e="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case fr:e="ENVMAP_MODE_REFRACTION";break}return e}function Sx(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Gh:e="ENVMAP_BLENDING_MULTIPLY";break;case xd:e="ENVMAP_BLENDING_MIX";break;case vd:e="ENVMAP_BLENDING_ADD";break}return e}function wx(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),7*16)),texelHeight:n,maxMip:t}}function Tx(i,e,t,n){let s=i.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,c=yx(t),l=Mx(t),h=bx(t),d=Sx(t),f=wx(t),p=ux(t),g=dx(r),x=s.createProgram(),m,u,_=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(la).join(`
`),m.length>0&&(m+=`
`),u=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(la).join(`
`),u.length>0&&(u+=`
`)):(m=[h0(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(la).join(`
`),u=[h0(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+h:"",t.envMap?"#define "+d:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==$i?"#define TONE_MAPPING":"",t.toneMapping!==$i?it.tonemapping_pars_fragment:"",t.toneMapping!==$i?hx("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",it.colorspace_pars_fragment,lx("linearToOutputTexel",t.outputColorSpace),fx(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(la).join(`
`)),o=gf(o),o=a0(o,t),o=c0(o,t),a=gf(a),a=a0(a,t),a=c0(a,t),o=l0(o),a=l0(a),t.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,m=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,u=["#define varying in",t.glslVersion===ef?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===ef?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+u);let y=_+m+o,M=_+u+a,A=s0(s,s.VERTEX_SHADER,y),w=s0(s,s.FRAGMENT_SHADER,M);s.attachShader(x,A),s.attachShader(x,w),t.index0AttributeName!==void 0?s.bindAttribLocation(x,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function R(P){if(i.debug.checkShaderErrors){let k=s.getProgramInfoLog(x).trim(),N=s.getShaderInfoLog(A).trim(),H=s.getShaderInfoLog(w).trim(),j=!0,Y=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(j=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,x,A,w);else{let K=o0(s,A,"vertex"),X=o0(s,w,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+k+`
`+K+`
`+X)}else k!==""?console.warn("THREE.WebGLProgram: Program Info Log:",k):(N===""||H==="")&&(Y=!1);Y&&(P.diagnostics={runnable:j,programLog:k,vertexShader:{log:N,prefix:m},fragmentShader:{log:H,prefix:u}})}s.deleteShader(A),s.deleteShader(w),L=new oo(s,x),S=px(s,x)}let L;this.getUniforms=function(){return L===void 0&&R(this),L};let S;this.getAttributes=function(){return S===void 0&&R(this),S};let b=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return b===!1&&(b=s.getProgramParameter(x,rx)),b},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=ox++,this.cacheKey=e,this.usedTimes=1,this.program=x,this.vertexShader=A,this.fragmentShader=w,this}var Ex=0,xf=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(e);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new vf(e),t.set(e,n)),n}},vf=class{constructor(e){this.id=Ex++,this.code=e,this.usedTimes=0}};function Ax(i,e,t,n,s,r,o){let a=new Ho,c=new xf,l=new Set,h=[],d=s.logarithmicDepthBuffer,f=s.vertexTextures,p=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(S){return l.add(S),S===0?"uv":`uv${S}`}function m(S,b,P,k,N){let H=k.fog,j=N.geometry,Y=S.isMeshStandardMaterial?k.environment:null,K=(S.isMeshStandardMaterial?t:e).get(S.envMap||Y),X=K&&K.mapping===ea?K.image.height:null,se=g[S.type];S.precision!==null&&(p=s.getMaxPrecision(S.precision),p!==S.precision&&console.warn("THREE.WebGLProgram.getParameters:",S.precision,"not supported, using",p,"instead."));let fe=j.morphAttributes.position||j.morphAttributes.normal||j.morphAttributes.color,de=fe!==void 0?fe.length:0,Be=0;j.morphAttributes.position!==void 0&&(Be=1),j.morphAttributes.normal!==void 0&&(Be=2),j.morphAttributes.color!==void 0&&(Be=3);let Xe,J,oe,we;if(se){let St=Ci[se];Xe=St.vertexShader,J=St.fragmentShader}else Xe=S.vertexShader,J=S.fragmentShader,c.update(S),oe=c.getVertexShaderID(S),we=c.getFragmentShaderID(S);let he=i.getRenderTarget(),Ne=i.state.buffers.depth.getReversed(),De=N.isInstancedMesh===!0,He=N.isBatchedMesh===!0,at=!!S.map,Ye=!!S.matcap,mt=!!K,U=!!S.aoMap,sn=!!S.lightMap,Je=!!S.bumpMap,Qe=!!S.normalMap,Te=!!S.displacementMap,st=!!S.emissiveMap,Pe=!!S.metalnessMap,I=!!S.roughnessMap,T=S.anisotropy>0,G=S.clearcoat>0,ee=S.dispersion>0,ie=S.iridescence>0,Q=S.sheen>0,Fe=S.transmission>0,_e=T&&!!S.anisotropyMap,le=G&&!!S.clearcoatMap,Se=G&&!!S.clearcoatNormalMap,te=G&&!!S.clearcoatRoughnessMap,pe=ie&&!!S.iridescenceMap,Re=ie&&!!S.iridescenceThicknessMap,ze=Q&&!!S.sheenColorMap,xe=Q&&!!S.sheenRoughnessMap,nt=!!S.specularMap,Ze=!!S.specularColorMap,gt=!!S.specularIntensityMap,F=Fe&&!!S.transmissionMap,me=Fe&&!!S.thicknessMap,Z=!!S.gradientMap,ne=!!S.alphaMap,Me=S.alphaTest>0,be=!!S.alphaHash,et=!!S.extensions,Nt=$i;S.toneMapped&&(he===null||he.isXRRenderTarget===!0)&&(Nt=i.toneMapping);let rn={shaderID:se,shaderType:S.type,shaderName:S.name,vertexShader:Xe,fragmentShader:J,defines:S.defines,customVertexShaderID:oe,customFragmentShaderID:we,isRawShaderMaterial:S.isRawShaderMaterial===!0,glslVersion:S.glslVersion,precision:p,batching:He,batchingColor:He&&N._colorsTexture!==null,instancing:De,instancingColor:De&&N.instanceColor!==null,instancingMorph:De&&N.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:he===null?i.outputColorSpace:he.isXRRenderTarget===!0?he.texture.colorSpace:ar,alphaToCoverage:!!S.alphaToCoverage,map:at,matcap:Ye,envMap:mt,envMapMode:mt&&K.mapping,envMapCubeUVHeight:X,aoMap:U,lightMap:sn,bumpMap:Je,normalMap:Qe,displacementMap:f&&Te,emissiveMap:st,normalMapObjectSpace:Qe&&S.normalMapType===Id,normalMapTangentSpace:Qe&&S.normalMapType===Rd,metalnessMap:Pe,roughnessMap:I,anisotropy:T,anisotropyMap:_e,clearcoat:G,clearcoatMap:le,clearcoatNormalMap:Se,clearcoatRoughnessMap:te,dispersion:ee,iridescence:ie,iridescenceMap:pe,iridescenceThicknessMap:Re,sheen:Q,sheenColorMap:ze,sheenRoughnessMap:xe,specularMap:nt,specularColorMap:Ze,specularIntensityMap:gt,transmission:Fe,transmissionMap:F,thicknessMap:me,gradientMap:Z,opaque:S.transparent===!1&&S.blending===sr&&S.alphaToCoverage===!1,alphaMap:ne,alphaTest:Me,alphaHash:be,combine:S.combine,mapUv:at&&x(S.map.channel),aoMapUv:U&&x(S.aoMap.channel),lightMapUv:sn&&x(S.lightMap.channel),bumpMapUv:Je&&x(S.bumpMap.channel),normalMapUv:Qe&&x(S.normalMap.channel),displacementMapUv:Te&&x(S.displacementMap.channel),emissiveMapUv:st&&x(S.emissiveMap.channel),metalnessMapUv:Pe&&x(S.metalnessMap.channel),roughnessMapUv:I&&x(S.roughnessMap.channel),anisotropyMapUv:_e&&x(S.anisotropyMap.channel),clearcoatMapUv:le&&x(S.clearcoatMap.channel),clearcoatNormalMapUv:Se&&x(S.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:te&&x(S.clearcoatRoughnessMap.channel),iridescenceMapUv:pe&&x(S.iridescenceMap.channel),iridescenceThicknessMapUv:Re&&x(S.iridescenceThicknessMap.channel),sheenColorMapUv:ze&&x(S.sheenColorMap.channel),sheenRoughnessMapUv:xe&&x(S.sheenRoughnessMap.channel),specularMapUv:nt&&x(S.specularMap.channel),specularColorMapUv:Ze&&x(S.specularColorMap.channel),specularIntensityMapUv:gt&&x(S.specularIntensityMap.channel),transmissionMapUv:F&&x(S.transmissionMap.channel),thicknessMapUv:me&&x(S.thicknessMap.channel),alphaMapUv:ne&&x(S.alphaMap.channel),vertexTangents:!!j.attributes.tangent&&(Qe||T),vertexColors:S.vertexColors,vertexAlphas:S.vertexColors===!0&&!!j.attributes.color&&j.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!j.attributes.uv&&(at||ne),fog:!!H,useFog:S.fog===!0,fogExp2:!!H&&H.isFogExp2,flatShading:S.flatShading===!0,sizeAttenuation:S.sizeAttenuation===!0,logarithmicDepthBuffer:d,reverseDepthBuffer:Ne,skinning:N.isSkinnedMesh===!0,morphTargets:j.morphAttributes.position!==void 0,morphNormals:j.morphAttributes.normal!==void 0,morphColors:j.morphAttributes.color!==void 0,morphTargetsCount:de,morphTextureStride:Be,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:S.dithering,shadowMapEnabled:i.shadowMap.enabled&&P.length>0,shadowMapType:i.shadowMap.type,toneMapping:Nt,decodeVideoTexture:at&&S.map.isVideoTexture===!0&&lt.getTransfer(S.map.colorSpace)===wt,decodeVideoTextureEmissive:st&&S.emissiveMap.isVideoTexture===!0&&lt.getTransfer(S.emissiveMap.colorSpace)===wt,premultipliedAlpha:S.premultipliedAlpha,doubleSided:S.side===Wt,flipSided:S.side===Qt,useDepthPacking:S.depthPacking>=0,depthPacking:S.depthPacking||0,index0AttributeName:S.index0AttributeName,extensionClipCullDistance:et&&S.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(et&&S.extensions.multiDraw===!0||He)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:S.customProgramCacheKey()};return rn.vertexUv1s=l.has(1),rn.vertexUv2s=l.has(2),rn.vertexUv3s=l.has(3),l.clear(),rn}function u(S){let b=[];if(S.shaderID?b.push(S.shaderID):(b.push(S.customVertexShaderID),b.push(S.customFragmentShaderID)),S.defines!==void 0)for(let P in S.defines)b.push(P),b.push(S.defines[P]);return S.isRawShaderMaterial===!1&&(_(b,S),y(b,S),b.push(i.outputColorSpace)),b.push(S.customProgramCacheKey),b.join()}function _(S,b){S.push(b.precision),S.push(b.outputColorSpace),S.push(b.envMapMode),S.push(b.envMapCubeUVHeight),S.push(b.mapUv),S.push(b.alphaMapUv),S.push(b.lightMapUv),S.push(b.aoMapUv),S.push(b.bumpMapUv),S.push(b.normalMapUv),S.push(b.displacementMapUv),S.push(b.emissiveMapUv),S.push(b.metalnessMapUv),S.push(b.roughnessMapUv),S.push(b.anisotropyMapUv),S.push(b.clearcoatMapUv),S.push(b.clearcoatNormalMapUv),S.push(b.clearcoatRoughnessMapUv),S.push(b.iridescenceMapUv),S.push(b.iridescenceThicknessMapUv),S.push(b.sheenColorMapUv),S.push(b.sheenRoughnessMapUv),S.push(b.specularMapUv),S.push(b.specularColorMapUv),S.push(b.specularIntensityMapUv),S.push(b.transmissionMapUv),S.push(b.thicknessMapUv),S.push(b.combine),S.push(b.fogExp2),S.push(b.sizeAttenuation),S.push(b.morphTargetsCount),S.push(b.morphAttributeCount),S.push(b.numDirLights),S.push(b.numPointLights),S.push(b.numSpotLights),S.push(b.numSpotLightMaps),S.push(b.numHemiLights),S.push(b.numRectAreaLights),S.push(b.numDirLightShadows),S.push(b.numPointLightShadows),S.push(b.numSpotLightShadows),S.push(b.numSpotLightShadowsWithMaps),S.push(b.numLightProbes),S.push(b.shadowMapType),S.push(b.toneMapping),S.push(b.numClippingPlanes),S.push(b.numClipIntersection),S.push(b.depthPacking)}function y(S,b){a.disableAll(),b.supportsVertexTextures&&a.enable(0),b.instancing&&a.enable(1),b.instancingColor&&a.enable(2),b.instancingMorph&&a.enable(3),b.matcap&&a.enable(4),b.envMap&&a.enable(5),b.normalMapObjectSpace&&a.enable(6),b.normalMapTangentSpace&&a.enable(7),b.clearcoat&&a.enable(8),b.iridescence&&a.enable(9),b.alphaTest&&a.enable(10),b.vertexColors&&a.enable(11),b.vertexAlphas&&a.enable(12),b.vertexUv1s&&a.enable(13),b.vertexUv2s&&a.enable(14),b.vertexUv3s&&a.enable(15),b.vertexTangents&&a.enable(16),b.anisotropy&&a.enable(17),b.alphaHash&&a.enable(18),b.batching&&a.enable(19),b.dispersion&&a.enable(20),b.batchingColor&&a.enable(21),S.push(a.mask),a.disableAll(),b.fog&&a.enable(0),b.useFog&&a.enable(1),b.flatShading&&a.enable(2),b.logarithmicDepthBuffer&&a.enable(3),b.reverseDepthBuffer&&a.enable(4),b.skinning&&a.enable(5),b.morphTargets&&a.enable(6),b.morphNormals&&a.enable(7),b.morphColors&&a.enable(8),b.premultipliedAlpha&&a.enable(9),b.shadowMapEnabled&&a.enable(10),b.doubleSided&&a.enable(11),b.flipSided&&a.enable(12),b.useDepthPacking&&a.enable(13),b.dithering&&a.enable(14),b.transmission&&a.enable(15),b.sheen&&a.enable(16),b.opaque&&a.enable(17),b.pointsUvs&&a.enable(18),b.decodeVideoTexture&&a.enable(19),b.decodeVideoTextureEmissive&&a.enable(20),b.alphaToCoverage&&a.enable(21),S.push(a.mask)}function M(S){let b=g[S.type],P;if(b){let k=Ci[b];P=Hd.clone(k.uniforms)}else P=S.uniforms;return P}function A(S,b){let P;for(let k=0,N=h.length;k<N;k++){let H=h[k];if(H.cacheKey===b){P=H,++P.usedTimes;break}}return P===void 0&&(P=new Tx(i,b,S,r),h.push(P)),P}function w(S){if(--S.usedTimes===0){let b=h.indexOf(S);h[b]=h[h.length-1],h.pop(),S.destroy()}}function R(S){c.remove(S)}function L(){c.dispose()}return{getParameters:m,getProgramCacheKey:u,getUniforms:M,acquireProgram:A,releaseProgram:w,releaseShaderCache:R,programs:h,dispose:L}}function Cx(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,c){i.get(o)[a]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function Rx(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function f0(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function u0(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function o(d,f,p,g,x,m){let u=i[e];return u===void 0?(u={id:d.id,object:d,geometry:f,material:p,groupOrder:g,renderOrder:d.renderOrder,z:x,group:m},i[e]=u):(u.id=d.id,u.object=d,u.geometry=f,u.material=p,u.groupOrder=g,u.renderOrder=d.renderOrder,u.z=x,u.group=m),e++,u}function a(d,f,p,g,x,m){let u=o(d,f,p,g,x,m);p.transmission>0?n.push(u):p.transparent===!0?s.push(u):t.push(u)}function c(d,f,p,g,x,m){let u=o(d,f,p,g,x,m);p.transmission>0?n.unshift(u):p.transparent===!0?s.unshift(u):t.unshift(u)}function l(d,f){t.length>1&&t.sort(d||Rx),n.length>1&&n.sort(f||f0),s.length>1&&s.sort(f||f0)}function h(){for(let d=e,f=i.length;d<f;d++){let p=i[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:a,unshift:c,finish:h,sort:l}}function Ix(){let i=new WeakMap;function e(n,s){let r=i.get(n),o;return r===void 0?(o=new u0,i.set(n,[o])):s>=r.length?(o=new u0,r.push(o)):o=r[s],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function Px(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new V,color:new vt};break;case"SpotLight":t={position:new V,direction:new V,color:new vt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new V,color:new vt,distance:0,decay:0};break;case"HemisphereLight":t={direction:new V,skyColor:new vt,groundColor:new vt};break;case"RectAreaLight":t={color:new vt,position:new V,halfWidth:new V,halfHeight:new V};break}return i[e.id]=t,t}}}function Lx(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xt};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xt};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var Dx=0;function Ux(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Nx(i){let e=new Px,t=Lx(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new V);let s=new V,r=new Vt,o=new Vt;function a(l){let h=0,d=0,f=0;for(let S=0;S<9;S++)n.probe[S].set(0,0,0);let p=0,g=0,x=0,m=0,u=0,_=0,y=0,M=0,A=0,w=0,R=0;l.sort(Ux);for(let S=0,b=l.length;S<b;S++){let P=l[S],k=P.color,N=P.intensity,H=P.distance,j=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)h+=k.r*N,d+=k.g*N,f+=k.b*N;else if(P.isLightProbe){for(let Y=0;Y<9;Y++)n.probe[Y].addScaledVector(P.sh.coefficients[Y],N);R++}else if(P.isDirectionalLight){let Y=e.get(P);if(Y.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){let K=P.shadow,X=t.get(P);X.shadowIntensity=K.intensity,X.shadowBias=K.bias,X.shadowNormalBias=K.normalBias,X.shadowRadius=K.radius,X.shadowMapSize=K.mapSize,n.directionalShadow[p]=X,n.directionalShadowMap[p]=j,n.directionalShadowMatrix[p]=P.shadow.matrix,_++}n.directional[p]=Y,p++}else if(P.isSpotLight){let Y=e.get(P);Y.position.setFromMatrixPosition(P.matrixWorld),Y.color.copy(k).multiplyScalar(N),Y.distance=H,Y.coneCos=Math.cos(P.angle),Y.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),Y.decay=P.decay,n.spot[x]=Y;let K=P.shadow;if(P.map&&(n.spotLightMap[A]=P.map,A++,K.updateMatrices(P),P.castShadow&&w++),n.spotLightMatrix[x]=K.matrix,P.castShadow){let X=t.get(P);X.shadowIntensity=K.intensity,X.shadowBias=K.bias,X.shadowNormalBias=K.normalBias,X.shadowRadius=K.radius,X.shadowMapSize=K.mapSize,n.spotShadow[x]=X,n.spotShadowMap[x]=j,M++}x++}else if(P.isRectAreaLight){let Y=e.get(P);Y.color.copy(k).multiplyScalar(N),Y.halfWidth.set(P.width*.5,0,0),Y.halfHeight.set(0,P.height*.5,0),n.rectArea[m]=Y,m++}else if(P.isPointLight){let Y=e.get(P);if(Y.color.copy(P.color).multiplyScalar(P.intensity),Y.distance=P.distance,Y.decay=P.decay,P.castShadow){let K=P.shadow,X=t.get(P);X.shadowIntensity=K.intensity,X.shadowBias=K.bias,X.shadowNormalBias=K.normalBias,X.shadowRadius=K.radius,X.shadowMapSize=K.mapSize,X.shadowCameraNear=K.camera.near,X.shadowCameraFar=K.camera.far,n.pointShadow[g]=X,n.pointShadowMap[g]=j,n.pointShadowMatrix[g]=P.shadow.matrix,y++}n.point[g]=Y,g++}else if(P.isHemisphereLight){let Y=e.get(P);Y.skyColor.copy(P.color).multiplyScalar(N),Y.groundColor.copy(P.groundColor).multiplyScalar(N),n.hemi[u]=Y,u++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ge.LTC_FLOAT_1,n.rectAreaLTC2=ge.LTC_FLOAT_2):(n.rectAreaLTC1=ge.LTC_HALF_1,n.rectAreaLTC2=ge.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=d,n.ambient[2]=f;let L=n.hash;(L.directionalLength!==p||L.pointLength!==g||L.spotLength!==x||L.rectAreaLength!==m||L.hemiLength!==u||L.numDirectionalShadows!==_||L.numPointShadows!==y||L.numSpotShadows!==M||L.numSpotMaps!==A||L.numLightProbes!==R)&&(n.directional.length=p,n.spot.length=x,n.rectArea.length=m,n.point.length=g,n.hemi.length=u,n.directionalShadow.length=_,n.directionalShadowMap.length=_,n.pointShadow.length=y,n.pointShadowMap.length=y,n.spotShadow.length=M,n.spotShadowMap.length=M,n.directionalShadowMatrix.length=_,n.pointShadowMatrix.length=y,n.spotLightMatrix.length=M+A-w,n.spotLightMap.length=A,n.numSpotLightShadowsWithMaps=w,n.numLightProbes=R,L.directionalLength=p,L.pointLength=g,L.spotLength=x,L.rectAreaLength=m,L.hemiLength=u,L.numDirectionalShadows=_,L.numPointShadows=y,L.numSpotShadows=M,L.numSpotMaps=A,L.numLightProbes=R,n.version=Dx++)}function c(l,h){let d=0,f=0,p=0,g=0,x=0,m=h.matrixWorldInverse;for(let u=0,_=l.length;u<_;u++){let y=l[u];if(y.isDirectionalLight){let M=n.directional[d];M.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(m),d++}else if(y.isSpotLight){let M=n.spot[p];M.position.setFromMatrixPosition(y.matrixWorld),M.position.applyMatrix4(m),M.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(m),p++}else if(y.isRectAreaLight){let M=n.rectArea[g];M.position.setFromMatrixPosition(y.matrixWorld),M.position.applyMatrix4(m),o.identity(),r.copy(y.matrixWorld),r.premultiply(m),o.extractRotation(r),M.halfWidth.set(y.width*.5,0,0),M.halfHeight.set(0,y.height*.5,0),M.halfWidth.applyMatrix4(o),M.halfHeight.applyMatrix4(o),g++}else if(y.isPointLight){let M=n.point[f];M.position.setFromMatrixPosition(y.matrixWorld),M.position.applyMatrix4(m),f++}else if(y.isHemisphereLight){let M=n.hemi[x];M.direction.setFromMatrixPosition(y.matrixWorld),M.direction.transformDirection(m),x++}}}return{setup:a,setupView:c,state:n}}function d0(i){let e=new Nx(i),t=[],n=[];function s(h){l.camera=h,t.length=0,n.length=0}function r(h){t.push(h)}function o(h){n.push(h)}function a(){e.setup(t)}function c(h){e.setupView(t,h)}let l={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:a,setupLightsView:c,pushLight:r,pushShadow:o}}function Fx(i){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new d0(i),e.set(s,[a])):r>=o.length?(a=new d0(i),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var Ox=`void main(){
gl_Position=vec4(position,1.0);
}`,Bx=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main(){
const float samples=float(VSM_SAMPLES);
float mean=0.0;
float squared_mean=0.0;
float uvStride=samples<=1.0?0.0:2.0/(samples-1.0);
float uvStart=samples<=1.0?0.0 : - 1.0;
for (float i=0.0;i<samples;i ++){
float uvOffset=uvStart+i*uvStride;
#ifdef HORIZONTAL_PASS
vec2 distribution=unpackRGBATo2Half(texture2D(shadow_pass,(gl_FragCoord.xy+vec2(uvOffset,0.0)*radius)/resolution));
mean+=distribution.x;
squared_mean+=distribution.y*distribution.y+distribution.x*distribution.x;
#else
float depth=unpackRGBAToDepth(texture2D(shadow_pass,(gl_FragCoord.xy+vec2(0.0,uvOffset)*radius)/resolution));
mean+=depth;
squared_mean+=depth*depth;
#endif
}
mean=mean/samples;
squared_mean=squared_mean/samples;
float std_dev=sqrt(squared_mean-mean*mean);
gl_FragColor=pack2HalfToRGBA(vec2(mean,std_dev));
}`;function zx(i,e,t){let n=new jo,s=new xt,r=new xt,o=new Mt,a=new mc({depthPacking:Cd}),c=new gc,l={},h=t.maxTextureSize,d={[Xi]:Qt,[Qt]:Xi,[Wt]:Wt},f=new Et({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new xt},radius:{value:4}},vertexShader:Ox,fragmentShader:Bx}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let g=new Rt;g.setAttribute("position",new zn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new pt(g,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=zh;let u=this.type;this.render=function(w,R,L){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||w.length===0)return;let S=i.getRenderTarget(),b=i.getActiveCubeFace(),P=i.getActiveMipmapLevel(),k=i.state;k.setBlending(ji),k.buffers.color.setClear(1,1,1,1),k.buffers.depth.setTest(!0),k.setScissorTest(!1);let N=u!==Ti&&this.type===Ti,H=u===Ti&&this.type!==Ti;for(let j=0,Y=w.length;j<Y;j++){let K=w[j],X=K.shadow;if(X===void 0){console.warn("THREE.WebGLShadowMap:",K,"has no shadow.");continue}if(X.autoUpdate===!1&&X.needsUpdate===!1)continue;s.copy(X.mapSize);let se=X.getFrameExtents();if(s.multiply(se),r.copy(X.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/se.x),s.x=r.x*se.x,X.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/se.y),s.y=r.y*se.y,X.mapSize.y=r.y)),X.map===null||N===!0||H===!0){let de=this.type!==Ti?{minFilter:ln,magFilter:ln}:{};X.map!==null&&X.map.dispose(),X.map=new En(s.x,s.y,de),X.map.texture.name=K.name+".shadowMap",X.camera.updateProjectionMatrix()}i.setRenderTarget(X.map),i.clear();let fe=X.getViewportCount();for(let de=0;de<fe;de++){let Be=X.getViewport(de);o.set(r.x*Be.x,r.y*Be.y,r.x*Be.z,r.y*Be.w),k.viewport(o),X.updateMatrices(K,de),n=X.getFrustum(),M(R,L,X.camera,K,this.type)}X.isPointLightShadow!==!0&&this.type===Ti&&_(X,L),X.needsUpdate=!1}u=this.type,m.needsUpdate=!1,i.setRenderTarget(S,b,P)};function _(w,R){let L=e.update(x);f.defines.VSM_SAMPLES!==w.blurSamples&&(f.defines.VSM_SAMPLES=w.blurSamples,p.defines.VSM_SAMPLES=w.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),w.mapPass===null&&(w.mapPass=new En(s.x,s.y)),f.uniforms.shadow_pass.value=w.map.texture,f.uniforms.resolution.value=w.mapSize,f.uniforms.radius.value=w.radius,i.setRenderTarget(w.mapPass),i.clear(),i.renderBufferDirect(R,null,L,f,x,null),p.uniforms.shadow_pass.value=w.mapPass.texture,p.uniforms.resolution.value=w.mapSize,p.uniforms.radius.value=w.radius,i.setRenderTarget(w.map),i.clear(),i.renderBufferDirect(R,null,L,p,x,null)}function y(w,R,L,S){let b=null,P=L.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(P!==void 0)b=P;else if(b=L.isPointLight===!0?c:a,i.localClippingEnabled&&R.clipShadows===!0&&Array.isArray(R.clippingPlanes)&&R.clippingPlanes.length!==0||R.displacementMap&&R.displacementScale!==0||R.alphaMap&&R.alphaTest>0||R.map&&R.alphaTest>0){let k=b.uuid,N=R.uuid,H=l[k];H===void 0&&(H={},l[k]=H);let j=H[N];j===void 0&&(j=b.clone(),H[N]=j,R.addEventListener("dispose",A)),b=j}if(b.visible=R.visible,b.wireframe=R.wireframe,S===Ti?b.side=R.shadowSide!==null?R.shadowSide:R.side:b.side=R.shadowSide!==null?R.shadowSide:d[R.side],b.alphaMap=R.alphaMap,b.alphaTest=R.alphaTest,b.map=R.map,b.clipShadows=R.clipShadows,b.clippingPlanes=R.clippingPlanes,b.clipIntersection=R.clipIntersection,b.displacementMap=R.displacementMap,b.displacementScale=R.displacementScale,b.displacementBias=R.displacementBias,b.wireframeLinewidth=R.wireframeLinewidth,b.linewidth=R.linewidth,L.isPointLight===!0&&b.isMeshDistanceMaterial===!0){let k=i.properties.get(b);k.light=L}return b}function M(w,R,L,S,b){if(w.visible===!1)return;if(w.layers.test(R.layers)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&b===Ti)&&(!w.frustumCulled||n.intersectsObject(w))){w.modelViewMatrix.multiplyMatrices(L.matrixWorldInverse,w.matrixWorld);let N=e.update(w),H=w.material;if(Array.isArray(H)){let j=N.groups;for(let Y=0,K=j.length;Y<K;Y++){let X=j[Y],se=H[X.materialIndex];if(se&&se.visible){let fe=y(w,se,S,b);w.onBeforeShadow(i,w,R,L,N,fe,X),i.renderBufferDirect(L,null,N,fe,w,X),w.onAfterShadow(i,w,R,L,N,fe,X)}}}else if(H.visible){let j=y(w,H,S,b);w.onBeforeShadow(i,w,R,L,N,j,null),i.renderBufferDirect(L,null,N,j,w,null),w.onAfterShadow(i,w,R,L,N,j,null)}}let k=w.children;for(let N=0,H=k.length;N<H;N++)M(k[N],R,L,S,b)}function A(w){w.target.removeEventListener("dispose",A);for(let L in l){let S=l[L],b=w.target.uuid;b in S&&(S[b].dispose(),delete S[b])}}}var kx={[Cc]:Rc,[Ic]:Dc,[Pc]:Uc,[rr]:Lc,[Rc]:Cc,[Dc]:Ic,[Uc]:Pc,[Lc]:rr};function Vx(i,e){function t(){let F=!1,me=new Mt,Z=null,ne=new Mt(0,0,0,0);return{setMask:function(Me){Z!==Me&&!F&&(i.colorMask(Me,Me,Me,Me),Z=Me)},setLocked:function(Me){F=Me},setClear:function(Me,be,et,Nt,rn){rn===!0&&(Me*=Nt,be*=Nt,et*=Nt),me.set(Me,be,et,Nt),ne.equals(me)===!1&&(i.clearColor(Me,be,et,Nt),ne.copy(me))},reset:function(){F=!1,Z=null,ne.set(-1,0,0,0)}}}function n(){let F=!1,me=!1,Z=null,ne=null,Me=null;return{setReversed:function(be){if(me!==be){let et=e.get("EXT_clip_control");me?et.clipControlEXT(et.LOWER_LEFT_EXT,et.ZERO_TO_ONE_EXT):et.clipControlEXT(et.LOWER_LEFT_EXT,et.NEGATIVE_ONE_TO_ONE_EXT);let Nt=Me;Me=null,this.setClear(Nt)}me=be},getReversed:function(){return me},setTest:function(be){be?he(i.DEPTH_TEST):Ne(i.DEPTH_TEST)},setMask:function(be){Z!==be&&!F&&(i.depthMask(be),Z=be)},setFunc:function(be){if(me&&(be=kx[be]),ne!==be){switch(be){case Cc:i.depthFunc(i.NEVER);break;case Rc:i.depthFunc(i.ALWAYS);break;case Ic:i.depthFunc(i.LESS);break;case rr:i.depthFunc(i.LEQUAL);break;case Pc:i.depthFunc(i.EQUAL);break;case Lc:i.depthFunc(i.GEQUAL);break;case Dc:i.depthFunc(i.GREATER);break;case Uc:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ne=be}},setLocked:function(be){F=be},setClear:function(be){Me!==be&&(me&&(be=1-be),i.clearDepth(be),Me=be)},reset:function(){F=!1,Z=null,ne=null,Me=null,me=!1}}}function s(){let F=!1,me=null,Z=null,ne=null,Me=null,be=null,et=null,Nt=null,rn=null;return{setTest:function(St){F||(St?he(i.STENCIL_TEST):Ne(i.STENCIL_TEST))},setMask:function(St){me!==St&&!F&&(i.stencilMask(St),me=St)},setFunc:function(St,ci,Bi){(Z!==St||ne!==ci||Me!==Bi)&&(i.stencilFunc(St,ci,Bi),Z=St,ne=ci,Me=Bi)},setOp:function(St,ci,Bi){(be!==St||et!==ci||Nt!==Bi)&&(i.stencilOp(St,ci,Bi),be=St,et=ci,Nt=Bi)},setLocked:function(St){F=St},setClear:function(St){rn!==St&&(i.clearStencil(St),rn=St)},reset:function(){F=!1,me=null,Z=null,ne=null,Me=null,be=null,et=null,Nt=null,rn=null}}}let r=new t,o=new n,a=new s,c=new WeakMap,l=new WeakMap,h={},d={},f=new WeakMap,p=[],g=null,x=!1,m=null,u=null,_=null,y=null,M=null,A=null,w=null,R=new vt(0,0,0),L=0,S=!1,b=null,P=null,k=null,N=null,H=null,j=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),Y=!1,K=0,X=i.getParameter(i.VERSION);X.indexOf("WebGL")!==-1?(K=parseFloat(/^WebGL (\d)/.exec(X)[1]),Y=K>=1):X.indexOf("OpenGL ES")!==-1&&(K=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),Y=K>=2);let se=null,fe={},de=i.getParameter(i.SCISSOR_BOX),Be=i.getParameter(i.VIEWPORT),Xe=new Mt().fromArray(de),J=new Mt().fromArray(Be);function oe(F,me,Z,ne){let Me=new Uint8Array(4),be=i.createTexture();i.bindTexture(F,be),i.texParameteri(F,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(F,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let et=0;et<Z;et++)F===i.TEXTURE_3D||F===i.TEXTURE_2D_ARRAY?i.texImage3D(me,0,i.RGBA,1,1,ne,0,i.RGBA,i.UNSIGNED_BYTE,Me):i.texImage2D(me+et,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Me);return be}let we={};we[i.TEXTURE_2D]=oe(i.TEXTURE_2D,i.TEXTURE_2D,1),we[i.TEXTURE_CUBE_MAP]=oe(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),we[i.TEXTURE_2D_ARRAY]=oe(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),we[i.TEXTURE_3D]=oe(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),he(i.DEPTH_TEST),o.setFunc(rr),Je(!1),Qe(Bh),he(i.CULL_FACE),U(ji);function he(F){h[F]!==!0&&(i.enable(F),h[F]=!0)}function Ne(F){h[F]!==!1&&(i.disable(F),h[F]=!1)}function De(F,me){return d[F]!==me?(i.bindFramebuffer(F,me),d[F]=me,F===i.DRAW_FRAMEBUFFER&&(d[i.FRAMEBUFFER]=me),F===i.FRAMEBUFFER&&(d[i.DRAW_FRAMEBUFFER]=me),!0):!1}function He(F,me){let Z=p,ne=!1;if(F){Z=f.get(me),Z===void 0&&(Z=[],f.set(me,Z));let Me=F.textures;if(Z.length!==Me.length||Z[0]!==i.COLOR_ATTACHMENT0){for(let be=0,et=Me.length;be<et;be++)Z[be]=i.COLOR_ATTACHMENT0+be;Z.length=Me.length,ne=!0}}else Z[0]!==i.BACK&&(Z[0]=i.BACK,ne=!0);ne&&i.drawBuffers(Z)}function at(F){return g!==F?(i.useProgram(F),g=F,!0):!1}let Ye={[ws]:i.FUNC_ADD,[ed]:i.FUNC_SUBTRACT,[td]:i.FUNC_REVERSE_SUBTRACT};Ye[nd]=i.MIN,Ye[id]=i.MAX;let mt={[sd]:i.ZERO,[rd]:i.ONE,[od]:i.SRC_COLOR,[rc]:i.SRC_ALPHA,[ud]:i.SRC_ALPHA_SATURATE,[hd]:i.DST_COLOR,[cd]:i.DST_ALPHA,[ad]:i.ONE_MINUS_SRC_COLOR,[oc]:i.ONE_MINUS_SRC_ALPHA,[fd]:i.ONE_MINUS_DST_COLOR,[ld]:i.ONE_MINUS_DST_ALPHA,[dd]:i.CONSTANT_COLOR,[pd]:i.ONE_MINUS_CONSTANT_COLOR,[md]:i.CONSTANT_ALPHA,[gd]:i.ONE_MINUS_CONSTANT_ALPHA};function U(F,me,Z,ne,Me,be,et,Nt,rn,St){if(F===ji){x===!0&&(Ne(i.BLEND),x=!1);return}if(x===!1&&(he(i.BLEND),x=!0),F!==Qu){if(F!==m||St!==S){if((u!==ws||M!==ws)&&(i.blendEquation(i.FUNC_ADD),u=ws,M=ws),St)switch(F){case sr:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ji:i.blendFunc(i.ONE,i.ONE);break;case kh:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Vh:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",F);break}else switch(F){case sr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ji:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case kh:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Vh:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",F);break}_=null,y=null,A=null,w=null,R.set(0,0,0),L=0,m=F,S=St}return}Me=Me||me,be=be||Z,et=et||ne,(me!==u||Me!==M)&&(i.blendEquationSeparate(Ye[me],Ye[Me]),u=me,M=Me),(Z!==_||ne!==y||be!==A||et!==w)&&(i.blendFuncSeparate(mt[Z],mt[ne],mt[be],mt[et]),_=Z,y=ne,A=be,w=et),(Nt.equals(R)===!1||rn!==L)&&(i.blendColor(Nt.r,Nt.g,Nt.b,rn),R.copy(Nt),L=rn),m=F,S=!1}function sn(F,me){F.side===Wt?Ne(i.CULL_FACE):he(i.CULL_FACE);let Z=F.side===Qt;me&&(Z=!Z),Je(Z),F.blending===sr&&F.transparent===!1?U(ji):U(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),o.setFunc(F.depthFunc),o.setTest(F.depthTest),o.setMask(F.depthWrite),r.setMask(F.colorWrite);let ne=F.stencilWrite;a.setTest(ne),ne&&(a.setMask(F.stencilWriteMask),a.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),a.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),st(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?he(i.SAMPLE_ALPHA_TO_COVERAGE):Ne(i.SAMPLE_ALPHA_TO_COVERAGE)}function Je(F){b!==F&&(F?i.frontFace(i.CW):i.frontFace(i.CCW),b=F)}function Qe(F){F!==Ju?(he(i.CULL_FACE),F!==P&&(F===Bh?i.cullFace(i.BACK):F===$u?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Ne(i.CULL_FACE),P=F}function Te(F){F!==k&&(Y&&i.lineWidth(F),k=F)}function st(F,me,Z){F?(he(i.POLYGON_OFFSET_FILL),(N!==me||H!==Z)&&(i.polygonOffset(me,Z),N=me,H=Z)):Ne(i.POLYGON_OFFSET_FILL)}function Pe(F){F?he(i.SCISSOR_TEST):Ne(i.SCISSOR_TEST)}function I(F){F===void 0&&(F=i.TEXTURE0+j-1),se!==F&&(i.activeTexture(F),se=F)}function T(F,me,Z){Z===void 0&&(se===null?Z=i.TEXTURE0+j-1:Z=se);let ne=fe[Z];ne===void 0&&(ne={type:void 0,texture:void 0},fe[Z]=ne),(ne.type!==F||ne.texture!==me)&&(se!==Z&&(i.activeTexture(Z),se=Z),i.bindTexture(F,me||we[F]),ne.type=F,ne.texture=me)}function G(){let F=fe[se];F!==void 0&&F.type!==void 0&&(i.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function ee(){try{i.compressedTexImage2D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function ie(){try{i.compressedTexImage3D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Q(){try{i.texSubImage2D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Fe(){try{i.texSubImage3D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function _e(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function le(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Se(){try{i.texStorage2D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function te(){try{i.texStorage3D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function pe(){try{i.texImage2D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Re(){try{i.texImage3D.apply(i,arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function ze(F){Xe.equals(F)===!1&&(i.scissor(F.x,F.y,F.z,F.w),Xe.copy(F))}function xe(F){J.equals(F)===!1&&(i.viewport(F.x,F.y,F.z,F.w),J.copy(F))}function nt(F,me){let Z=l.get(me);Z===void 0&&(Z=new WeakMap,l.set(me,Z));let ne=Z.get(F);ne===void 0&&(ne=i.getUniformBlockIndex(me,F.name),Z.set(F,ne))}function Ze(F,me){let ne=l.get(me).get(F);c.get(me)!==ne&&(i.uniformBlockBinding(me,ne,F.__bindingPointIndex),c.set(me,ne))}function gt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},se=null,fe={},d={},f=new WeakMap,p=[],g=null,x=!1,m=null,u=null,_=null,y=null,M=null,A=null,w=null,R=new vt(0,0,0),L=0,S=!1,b=null,P=null,k=null,N=null,H=null,Xe.set(0,0,i.canvas.width,i.canvas.height),J.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:he,disable:Ne,bindFramebuffer:De,drawBuffers:He,useProgram:at,setBlending:U,setMaterial:sn,setFlipSided:Je,setCullFace:Qe,setLineWidth:Te,setPolygonOffset:st,setScissorTest:Pe,activeTexture:I,bindTexture:T,unbindTexture:G,compressedTexImage2D:ee,compressedTexImage3D:ie,texImage2D:pe,texImage3D:Re,updateUBOMapping:nt,uniformBlockBinding:Ze,texStorage2D:Se,texStorage3D:te,texSubImage2D:Q,texSubImage3D:Fe,compressedTexSubImage2D:_e,compressedTexSubImage3D:le,scissor:ze,viewport:xe,reset:gt}}function Gx(i,e,t,n,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new xt,h=new WeakMap,d,f=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(I,T){return p?new OffscreenCanvas(I,T):Jr("canvas")}function x(I,T,G){let ee=1,ie=Pe(I);if((ie.width>G||ie.height>G)&&(ee=G/Math.max(ie.width,ie.height)),ee<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){let Q=Math.floor(ee*ie.width),Fe=Math.floor(ee*ie.height);d===void 0&&(d=g(Q,Fe));let _e=T?g(Q,Fe):d;return _e.width=Q,_e.height=Fe,_e.getContext("2d").drawImage(I,0,0,Q,Fe),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+ie.width+"x"+ie.height+") to ("+Q+"x"+Fe+")."),_e}else return"data"in I&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+ie.width+"x"+ie.height+")."),I;return I}function m(I){return I.generateMipmaps}function u(I){i.generateMipmap(I)}function _(I){return I.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?i.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function y(I,T,G,ee,ie=!1){if(I!==null){if(i[I]!==void 0)return i[I];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let Q=T;if(T===i.RED&&(G===i.FLOAT&&(Q=i.R32F),G===i.HALF_FLOAT&&(Q=i.R16F),G===i.UNSIGNED_BYTE&&(Q=i.R8)),T===i.RED_INTEGER&&(G===i.UNSIGNED_BYTE&&(Q=i.R8UI),G===i.UNSIGNED_SHORT&&(Q=i.R16UI),G===i.UNSIGNED_INT&&(Q=i.R32UI),G===i.BYTE&&(Q=i.R8I),G===i.SHORT&&(Q=i.R16I),G===i.INT&&(Q=i.R32I)),T===i.RG&&(G===i.FLOAT&&(Q=i.RG32F),G===i.HALF_FLOAT&&(Q=i.RG16F),G===i.UNSIGNED_BYTE&&(Q=i.RG8)),T===i.RG_INTEGER&&(G===i.UNSIGNED_BYTE&&(Q=i.RG8UI),G===i.UNSIGNED_SHORT&&(Q=i.RG16UI),G===i.UNSIGNED_INT&&(Q=i.RG32UI),G===i.BYTE&&(Q=i.RG8I),G===i.SHORT&&(Q=i.RG16I),G===i.INT&&(Q=i.RG32I)),T===i.RGB_INTEGER&&(G===i.UNSIGNED_BYTE&&(Q=i.RGB8UI),G===i.UNSIGNED_SHORT&&(Q=i.RGB16UI),G===i.UNSIGNED_INT&&(Q=i.RGB32UI),G===i.BYTE&&(Q=i.RGB8I),G===i.SHORT&&(Q=i.RGB16I),G===i.INT&&(Q=i.RGB32I)),T===i.RGBA_INTEGER&&(G===i.UNSIGNED_BYTE&&(Q=i.RGBA8UI),G===i.UNSIGNED_SHORT&&(Q=i.RGBA16UI),G===i.UNSIGNED_INT&&(Q=i.RGBA32UI),G===i.BYTE&&(Q=i.RGBA8I),G===i.SHORT&&(Q=i.RGBA16I),G===i.INT&&(Q=i.RGBA32I)),T===i.RGB&&G===i.UNSIGNED_INT_5_9_9_9_REV&&(Q=i.RGB9_E5),T===i.RGBA){let Fe=ie?zo:lt.getTransfer(ee);G===i.FLOAT&&(Q=i.RGBA32F),G===i.HALF_FLOAT&&(Q=i.RGBA16F),G===i.UNSIGNED_BYTE&&(Q=Fe===wt?i.SRGB8_ALPHA8:i.RGBA8),G===i.UNSIGNED_SHORT_4_4_4_4&&(Q=i.RGBA4),G===i.UNSIGNED_SHORT_5_5_5_1&&(Q=i.RGB5_A1)}return(Q===i.R16F||Q===i.R32F||Q===i.RG16F||Q===i.RG32F||Q===i.RGBA16F||Q===i.RGBA32F)&&e.get("EXT_color_buffer_float"),Q}function M(I,T){let G;return I?T===null||T===Is||T===ur?G=i.DEPTH24_STENCIL8:T===Ai?G=i.DEPTH32F_STENCIL8:T===no&&(G=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===Is||T===ur?G=i.DEPTH_COMPONENT24:T===Ai?G=i.DEPTH_COMPONENT32F:T===no&&(G=i.DEPTH_COMPONENT16),G}function A(I,T){return m(I)===!0||I.isFramebufferTexture&&I.minFilter!==ln&&I.minFilter!==yn?Math.log2(Math.max(T.width,T.height))+1:I.mipmaps!==void 0&&I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?T.mipmaps.length:1}function w(I){let T=I.target;T.removeEventListener("dispose",w),L(T),T.isVideoTexture&&h.delete(T)}function R(I){let T=I.target;T.removeEventListener("dispose",R),b(T)}function L(I){let T=n.get(I);if(T.__webglInit===void 0)return;let G=I.source,ee=f.get(G);if(ee){let ie=ee[T.__cacheKey];ie.usedTimes--,ie.usedTimes===0&&S(I),Object.keys(ee).length===0&&f.delete(G)}n.remove(I)}function S(I){let T=n.get(I);i.deleteTexture(T.__webglTexture);let G=I.source,ee=f.get(G);delete ee[T.__cacheKey],o.memory.textures--}function b(I){let T=n.get(I);if(I.depthTexture&&(I.depthTexture.dispose(),n.remove(I.depthTexture)),I.isWebGLCubeRenderTarget)for(let ee=0;ee<6;ee++){if(Array.isArray(T.__webglFramebuffer[ee]))for(let ie=0;ie<T.__webglFramebuffer[ee].length;ie++)i.deleteFramebuffer(T.__webglFramebuffer[ee][ie]);else i.deleteFramebuffer(T.__webglFramebuffer[ee]);T.__webglDepthbuffer&&i.deleteRenderbuffer(T.__webglDepthbuffer[ee])}else{if(Array.isArray(T.__webglFramebuffer))for(let ee=0;ee<T.__webglFramebuffer.length;ee++)i.deleteFramebuffer(T.__webglFramebuffer[ee]);else i.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&i.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&i.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let ee=0;ee<T.__webglColorRenderbuffer.length;ee++)T.__webglColorRenderbuffer[ee]&&i.deleteRenderbuffer(T.__webglColorRenderbuffer[ee]);T.__webglDepthRenderbuffer&&i.deleteRenderbuffer(T.__webglDepthRenderbuffer)}let G=I.textures;for(let ee=0,ie=G.length;ee<ie;ee++){let Q=n.get(G[ee]);Q.__webglTexture&&(i.deleteTexture(Q.__webglTexture),o.memory.textures--),n.remove(G[ee])}n.remove(I)}let P=0;function k(){P=0}function N(){let I=P;return I>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+I+" texture units while this GPU supports only "+s.maxTextures),P+=1,I}function H(I){let T=[];return T.push(I.wrapS),T.push(I.wrapT),T.push(I.wrapR||0),T.push(I.magFilter),T.push(I.minFilter),T.push(I.anisotropy),T.push(I.internalFormat),T.push(I.format),T.push(I.type),T.push(I.generateMipmaps),T.push(I.premultiplyAlpha),T.push(I.flipY),T.push(I.unpackAlignment),T.push(I.colorSpace),T.join()}function j(I,T){let G=n.get(I);if(I.isVideoTexture&&Te(I),I.isRenderTargetTexture===!1&&I.version>0&&G.__version!==I.version){let ee=I.image;if(ee===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(ee.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{J(G,I,T);return}}t.bindTexture(i.TEXTURE_2D,G.__webglTexture,i.TEXTURE0+T)}function Y(I,T){let G=n.get(I);if(I.version>0&&G.__version!==I.version){J(G,I,T);return}t.bindTexture(i.TEXTURE_2D_ARRAY,G.__webglTexture,i.TEXTURE0+T)}function K(I,T){let G=n.get(I);if(I.version>0&&G.__version!==I.version){J(G,I,T);return}t.bindTexture(i.TEXTURE_3D,G.__webglTexture,i.TEXTURE0+T)}function X(I,T){let G=n.get(I);if(I.version>0&&G.__version!==I.version){oe(G,I,T);return}t.bindTexture(i.TEXTURE_CUBE_MAP,G.__webglTexture,i.TEXTURE0+T)}let se={[jr]:i.REPEAT,[Ss]:i.CLAMP_TO_EDGE,[ac]:i.MIRRORED_REPEAT},fe={[ln]:i.NEAREST,[Ed]:i.NEAREST_MIPMAP_NEAREST,[ta]:i.NEAREST_MIPMAP_LINEAR,[yn]:i.LINEAR,[Oc]:i.LINEAR_MIPMAP_NEAREST,[kn]:i.LINEAR_MIPMAP_LINEAR},de={[Pd]:i.NEVER,[Od]:i.ALWAYS,[Ld]:i.LESS,[Qh]:i.LEQUAL,[Dd]:i.EQUAL,[Fd]:i.GEQUAL,[Ud]:i.GREATER,[Nd]:i.NOTEQUAL};function Be(I,T){if(T.type===Ai&&e.has("OES_texture_float_linear")===!1&&(T.magFilter===yn||T.magFilter===Oc||T.magFilter===ta||T.magFilter===kn||T.minFilter===yn||T.minFilter===Oc||T.minFilter===ta||T.minFilter===kn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(I,i.TEXTURE_WRAP_S,se[T.wrapS]),i.texParameteri(I,i.TEXTURE_WRAP_T,se[T.wrapT]),(I===i.TEXTURE_3D||I===i.TEXTURE_2D_ARRAY)&&i.texParameteri(I,i.TEXTURE_WRAP_R,se[T.wrapR]),i.texParameteri(I,i.TEXTURE_MAG_FILTER,fe[T.magFilter]),i.texParameteri(I,i.TEXTURE_MIN_FILTER,fe[T.minFilter]),T.compareFunction&&(i.texParameteri(I,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(I,i.TEXTURE_COMPARE_FUNC,de[T.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===ln||T.minFilter!==ta&&T.minFilter!==kn||T.type===Ai&&e.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||n.get(T).__currentAnisotropy){let G=e.get("EXT_texture_filter_anisotropic");i.texParameterf(I,G.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,s.getMaxAnisotropy())),n.get(T).__currentAnisotropy=T.anisotropy}}}function Xe(I,T){let G=!1;I.__webglInit===void 0&&(I.__webglInit=!0,T.addEventListener("dispose",w));let ee=T.source,ie=f.get(ee);ie===void 0&&(ie={},f.set(ee,ie));let Q=H(T);if(Q!==I.__cacheKey){ie[Q]===void 0&&(ie[Q]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,G=!0),ie[Q].usedTimes++;let Fe=ie[I.__cacheKey];Fe!==void 0&&(ie[I.__cacheKey].usedTimes--,Fe.usedTimes===0&&S(T)),I.__cacheKey=Q,I.__webglTexture=ie[Q].texture}return G}function J(I,T,G){let ee=i.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(ee=i.TEXTURE_2D_ARRAY),T.isData3DTexture&&(ee=i.TEXTURE_3D);let ie=Xe(I,T),Q=T.source;t.bindTexture(ee,I.__webglTexture,i.TEXTURE0+G);let Fe=n.get(Q);if(Q.version!==Fe.__version||ie===!0){t.activeTexture(i.TEXTURE0+G);let _e=lt.getPrimaries(lt.workingColorSpace),le=T.colorSpace===Ki?null:lt.getPrimaries(T.colorSpace),Se=T.colorSpace===Ki||_e===le?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Se);let te=x(T.image,!1,s.maxTextureSize);te=st(T,te);let pe=r.convert(T.format,T.colorSpace),Re=r.convert(T.type),ze=y(T.internalFormat,pe,Re,T.colorSpace,T.isVideoTexture);Be(ee,T);let xe,nt=T.mipmaps,Ze=T.isVideoTexture!==!0,gt=Fe.__version===void 0||ie===!0,F=Q.dataReady,me=A(T,te);if(T.isDepthTexture)ze=M(T.format===or,T.type),gt&&(Ze?t.texStorage2D(i.TEXTURE_2D,1,ze,te.width,te.height):t.texImage2D(i.TEXTURE_2D,0,ze,te.width,te.height,0,pe,Re,null));else if(T.isDataTexture)if(nt.length>0){Ze&&gt&&t.texStorage2D(i.TEXTURE_2D,me,ze,nt[0].width,nt[0].height);for(let Z=0,ne=nt.length;Z<ne;Z++)xe=nt[Z],Ze?F&&t.texSubImage2D(i.TEXTURE_2D,Z,0,0,xe.width,xe.height,pe,Re,xe.data):t.texImage2D(i.TEXTURE_2D,Z,ze,xe.width,xe.height,0,pe,Re,xe.data);T.generateMipmaps=!1}else Ze?(gt&&t.texStorage2D(i.TEXTURE_2D,me,ze,te.width,te.height),F&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,te.width,te.height,pe,Re,te.data)):t.texImage2D(i.TEXTURE_2D,0,ze,te.width,te.height,0,pe,Re,te.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){Ze&&gt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,me,ze,nt[0].width,nt[0].height,te.depth);for(let Z=0,ne=nt.length;Z<ne;Z++)if(xe=nt[Z],T.format!==ei)if(pe!==null)if(Ze){if(F)if(T.layerUpdates.size>0){let Me=of(xe.width,xe.height,T.format,T.type);for(let be of T.layerUpdates){let et=xe.data.subarray(be*Me/xe.data.BYTES_PER_ELEMENT,(be+1)*Me/xe.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Z,0,0,be,xe.width,xe.height,1,pe,et)}T.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Z,0,0,0,xe.width,xe.height,te.depth,pe,xe.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,Z,ze,xe.width,xe.height,te.depth,0,xe.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Ze?F&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,Z,0,0,0,xe.width,xe.height,te.depth,pe,Re,xe.data):t.texImage3D(i.TEXTURE_2D_ARRAY,Z,ze,xe.width,xe.height,te.depth,0,pe,Re,xe.data)}else{Ze&&gt&&t.texStorage2D(i.TEXTURE_2D,me,ze,nt[0].width,nt[0].height);for(let Z=0,ne=nt.length;Z<ne;Z++)xe=nt[Z],T.format!==ei?pe!==null?Ze?F&&t.compressedTexSubImage2D(i.TEXTURE_2D,Z,0,0,xe.width,xe.height,pe,xe.data):t.compressedTexImage2D(i.TEXTURE_2D,Z,ze,xe.width,xe.height,0,xe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ze?F&&t.texSubImage2D(i.TEXTURE_2D,Z,0,0,xe.width,xe.height,pe,Re,xe.data):t.texImage2D(i.TEXTURE_2D,Z,ze,xe.width,xe.height,0,pe,Re,xe.data)}else if(T.isDataArrayTexture)if(Ze){if(gt&&t.texStorage3D(i.TEXTURE_2D_ARRAY,me,ze,te.width,te.height,te.depth),F)if(T.layerUpdates.size>0){let Z=of(te.width,te.height,T.format,T.type);for(let ne of T.layerUpdates){let Me=te.data.subarray(ne*Z/te.data.BYTES_PER_ELEMENT,(ne+1)*Z/te.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ne,te.width,te.height,1,pe,Re,Me)}T.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,te.width,te.height,te.depth,pe,Re,te.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,ze,te.width,te.height,te.depth,0,pe,Re,te.data);else if(T.isData3DTexture)Ze?(gt&&t.texStorage3D(i.TEXTURE_3D,me,ze,te.width,te.height,te.depth),F&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,te.width,te.height,te.depth,pe,Re,te.data)):t.texImage3D(i.TEXTURE_3D,0,ze,te.width,te.height,te.depth,0,pe,Re,te.data);else if(T.isFramebufferTexture){if(gt)if(Ze)t.texStorage2D(i.TEXTURE_2D,me,ze,te.width,te.height);else{let Z=te.width,ne=te.height;for(let Me=0;Me<me;Me++)t.texImage2D(i.TEXTURE_2D,Me,ze,Z,ne,0,pe,Re,null),Z>>=1,ne>>=1}}else if(nt.length>0){if(Ze&&gt){let Z=Pe(nt[0]);t.texStorage2D(i.TEXTURE_2D,me,ze,Z.width,Z.height)}for(let Z=0,ne=nt.length;Z<ne;Z++)xe=nt[Z],Ze?F&&t.texSubImage2D(i.TEXTURE_2D,Z,0,0,pe,Re,xe):t.texImage2D(i.TEXTURE_2D,Z,ze,pe,Re,xe);T.generateMipmaps=!1}else if(Ze){if(gt){let Z=Pe(te);t.texStorage2D(i.TEXTURE_2D,me,ze,Z.width,Z.height)}F&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,pe,Re,te)}else t.texImage2D(i.TEXTURE_2D,0,ze,pe,Re,te);m(T)&&u(ee),Fe.__version=Q.version,T.onUpdate&&T.onUpdate(T)}I.__version=T.version}function oe(I,T,G){if(T.image.length!==6)return;let ee=Xe(I,T),ie=T.source;t.bindTexture(i.TEXTURE_CUBE_MAP,I.__webglTexture,i.TEXTURE0+G);let Q=n.get(ie);if(ie.version!==Q.__version||ee===!0){t.activeTexture(i.TEXTURE0+G);let Fe=lt.getPrimaries(lt.workingColorSpace),_e=T.colorSpace===Ki?null:lt.getPrimaries(T.colorSpace),le=T.colorSpace===Ki||Fe===_e?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,le);let Se=T.isCompressedTexture||T.image[0].isCompressedTexture,te=T.image[0]&&T.image[0].isDataTexture,pe=[];for(let ne=0;ne<6;ne++)!Se&&!te?pe[ne]=x(T.image[ne],!0,s.maxCubemapSize):pe[ne]=te?T.image[ne].image:T.image[ne],pe[ne]=st(T,pe[ne]);let Re=pe[0],ze=r.convert(T.format,T.colorSpace),xe=r.convert(T.type),nt=y(T.internalFormat,ze,xe,T.colorSpace),Ze=T.isVideoTexture!==!0,gt=Q.__version===void 0||ee===!0,F=ie.dataReady,me=A(T,Re);Be(i.TEXTURE_CUBE_MAP,T);let Z;if(Se){Ze&&gt&&t.texStorage2D(i.TEXTURE_CUBE_MAP,me,nt,Re.width,Re.height);for(let ne=0;ne<6;ne++){Z=pe[ne].mipmaps;for(let Me=0;Me<Z.length;Me++){let be=Z[Me];T.format!==ei?ze!==null?Ze?F&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Me,0,0,be.width,be.height,ze,be.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Me,nt,be.width,be.height,0,be.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ze?F&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Me,0,0,be.width,be.height,ze,xe,be.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Me,nt,be.width,be.height,0,ze,xe,be.data)}}}else{if(Z=T.mipmaps,Ze&&gt){Z.length>0&&me++;let ne=Pe(pe[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,me,nt,ne.width,ne.height)}for(let ne=0;ne<6;ne++)if(te){Ze?F&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,0,0,pe[ne].width,pe[ne].height,ze,xe,pe[ne].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,nt,pe[ne].width,pe[ne].height,0,ze,xe,pe[ne].data);for(let Me=0;Me<Z.length;Me++){let et=Z[Me].image[ne].image;Ze?F&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Me+1,0,0,et.width,et.height,ze,xe,et.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Me+1,nt,et.width,et.height,0,ze,xe,et.data)}}else{Ze?F&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,0,0,ze,xe,pe[ne]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,nt,ze,xe,pe[ne]);for(let Me=0;Me<Z.length;Me++){let be=Z[Me];Ze?F&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Me+1,0,0,ze,xe,be.image[ne]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,Me+1,nt,ze,xe,be.image[ne])}}}m(T)&&u(i.TEXTURE_CUBE_MAP),Q.__version=ie.version,T.onUpdate&&T.onUpdate(T)}I.__version=T.version}function we(I,T,G,ee,ie,Q){let Fe=r.convert(G.format,G.colorSpace),_e=r.convert(G.type),le=y(G.internalFormat,Fe,_e,G.colorSpace),Se=n.get(T),te=n.get(G);if(te.__renderTarget=T,!Se.__hasExternalTextures){let pe=Math.max(1,T.width>>Q),Re=Math.max(1,T.height>>Q);ie===i.TEXTURE_3D||ie===i.TEXTURE_2D_ARRAY?t.texImage3D(ie,Q,le,pe,Re,T.depth,0,Fe,_e,null):t.texImage2D(ie,Q,le,pe,Re,0,Fe,_e,null)}t.bindFramebuffer(i.FRAMEBUFFER,I),Qe(T)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ee,ie,te.__webglTexture,0,Je(T)):(ie===i.TEXTURE_2D||ie>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ie<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,ee,ie,te.__webglTexture,Q),t.bindFramebuffer(i.FRAMEBUFFER,null)}function he(I,T,G){if(i.bindRenderbuffer(i.RENDERBUFFER,I),T.depthBuffer){let ee=T.depthTexture,ie=ee&&ee.isDepthTexture?ee.type:null,Q=M(T.stencilBuffer,ie),Fe=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,_e=Je(T);Qe(T)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,_e,Q,T.width,T.height):G?i.renderbufferStorageMultisample(i.RENDERBUFFER,_e,Q,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,Q,T.width,T.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Fe,i.RENDERBUFFER,I)}else{let ee=T.textures;for(let ie=0;ie<ee.length;ie++){let Q=ee[ie],Fe=r.convert(Q.format,Q.colorSpace),_e=r.convert(Q.type),le=y(Q.internalFormat,Fe,_e,Q.colorSpace),Se=Je(T);G&&Qe(T)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Se,le,T.width,T.height):Qe(T)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Se,le,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,le,T.width,T.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Ne(I,T){if(T&&T.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,I),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let ee=n.get(T.depthTexture);ee.__renderTarget=T,(!ee.__webglTexture||T.depthTexture.image.width!==T.width||T.depthTexture.image.height!==T.height)&&(T.depthTexture.image.width=T.width,T.depthTexture.image.height=T.height,T.depthTexture.needsUpdate=!0),j(T.depthTexture,0);let ie=ee.__webglTexture,Q=Je(T);if(T.depthTexture.format===ir)Qe(T)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ie,0,Q):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ie,0);else if(T.depthTexture.format===or)Qe(T)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ie,0,Q):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ie,0);else throw new Error("Unknown depthTexture format")}function De(I){let T=n.get(I),G=I.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==I.depthTexture){let ee=I.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),ee){let ie=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,ee.removeEventListener("dispose",ie)};ee.addEventListener("dispose",ie),T.__depthDisposeCallback=ie}T.__boundDepthTexture=ee}if(I.depthTexture&&!T.__autoAllocateDepthBuffer){if(G)throw new Error("target.depthTexture not supported in Cube render targets");Ne(T.__webglFramebuffer,I)}else if(G){T.__webglDepthbuffer=[];for(let ee=0;ee<6;ee++)if(t.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer[ee]),T.__webglDepthbuffer[ee]===void 0)T.__webglDepthbuffer[ee]=i.createRenderbuffer(),he(T.__webglDepthbuffer[ee],I,!1);else{let ie=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Q=T.__webglDepthbuffer[ee];i.bindRenderbuffer(i.RENDERBUFFER,Q),i.framebufferRenderbuffer(i.FRAMEBUFFER,ie,i.RENDERBUFFER,Q)}}else if(t.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=i.createRenderbuffer(),he(T.__webglDepthbuffer,I,!1);else{let ee=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ie=T.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ie),i.framebufferRenderbuffer(i.FRAMEBUFFER,ee,i.RENDERBUFFER,ie)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function He(I,T,G){let ee=n.get(I);T!==void 0&&we(ee.__webglFramebuffer,I,I.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),G!==void 0&&De(I)}function at(I){let T=I.texture,G=n.get(I),ee=n.get(T);I.addEventListener("dispose",R);let ie=I.textures,Q=I.isWebGLCubeRenderTarget===!0,Fe=ie.length>1;if(Fe||(ee.__webglTexture===void 0&&(ee.__webglTexture=i.createTexture()),ee.__version=T.version,o.memory.textures++),Q){G.__webglFramebuffer=[];for(let _e=0;_e<6;_e++)if(T.mipmaps&&T.mipmaps.length>0){G.__webglFramebuffer[_e]=[];for(let le=0;le<T.mipmaps.length;le++)G.__webglFramebuffer[_e][le]=i.createFramebuffer()}else G.__webglFramebuffer[_e]=i.createFramebuffer()}else{if(T.mipmaps&&T.mipmaps.length>0){G.__webglFramebuffer=[];for(let _e=0;_e<T.mipmaps.length;_e++)G.__webglFramebuffer[_e]=i.createFramebuffer()}else G.__webglFramebuffer=i.createFramebuffer();if(Fe)for(let _e=0,le=ie.length;_e<le;_e++){let Se=n.get(ie[_e]);Se.__webglTexture===void 0&&(Se.__webglTexture=i.createTexture(),o.memory.textures++)}if(I.samples>0&&Qe(I)===!1){G.__webglMultisampledFramebuffer=i.createFramebuffer(),G.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let _e=0;_e<ie.length;_e++){let le=ie[_e];G.__webglColorRenderbuffer[_e]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,G.__webglColorRenderbuffer[_e]);let Se=r.convert(le.format,le.colorSpace),te=r.convert(le.type),pe=y(le.internalFormat,Se,te,le.colorSpace,I.isXRRenderTarget===!0),Re=Je(I);i.renderbufferStorageMultisample(i.RENDERBUFFER,Re,pe,I.width,I.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+_e,i.RENDERBUFFER,G.__webglColorRenderbuffer[_e])}i.bindRenderbuffer(i.RENDERBUFFER,null),I.depthBuffer&&(G.__webglDepthRenderbuffer=i.createRenderbuffer(),he(G.__webglDepthRenderbuffer,I,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Q){t.bindTexture(i.TEXTURE_CUBE_MAP,ee.__webglTexture),Be(i.TEXTURE_CUBE_MAP,T);for(let _e=0;_e<6;_e++)if(T.mipmaps&&T.mipmaps.length>0)for(let le=0;le<T.mipmaps.length;le++)we(G.__webglFramebuffer[_e][le],I,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,le);else we(G.__webglFramebuffer[_e],I,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0);m(T)&&u(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Fe){for(let _e=0,le=ie.length;_e<le;_e++){let Se=ie[_e],te=n.get(Se);t.bindTexture(i.TEXTURE_2D,te.__webglTexture),Be(i.TEXTURE_2D,Se),we(G.__webglFramebuffer,I,Se,i.COLOR_ATTACHMENT0+_e,i.TEXTURE_2D,0),m(Se)&&u(i.TEXTURE_2D)}t.unbindTexture()}else{let _e=i.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(_e=I.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(_e,ee.__webglTexture),Be(_e,T),T.mipmaps&&T.mipmaps.length>0)for(let le=0;le<T.mipmaps.length;le++)we(G.__webglFramebuffer[le],I,T,i.COLOR_ATTACHMENT0,_e,le);else we(G.__webglFramebuffer,I,T,i.COLOR_ATTACHMENT0,_e,0);m(T)&&u(_e),t.unbindTexture()}I.depthBuffer&&De(I)}function Ye(I){let T=I.textures;for(let G=0,ee=T.length;G<ee;G++){let ie=T[G];if(m(ie)){let Q=_(I),Fe=n.get(ie).__webglTexture;t.bindTexture(Q,Fe),u(Q),t.unbindTexture()}}}let mt=[],U=[];function sn(I){if(I.samples>0){if(Qe(I)===!1){let T=I.textures,G=I.width,ee=I.height,ie=i.COLOR_BUFFER_BIT,Q=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Fe=n.get(I),_e=T.length>1;if(_e)for(let le=0;le<T.length;le++)t.bindFramebuffer(i.FRAMEBUFFER,Fe.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+le,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,Fe.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+le,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,Fe.__webglMultisampledFramebuffer),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Fe.__webglFramebuffer);for(let le=0;le<T.length;le++){if(I.resolveDepthBuffer&&(I.depthBuffer&&(ie|=i.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&(ie|=i.STENCIL_BUFFER_BIT)),_e){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Fe.__webglColorRenderbuffer[le]);let Se=n.get(T[le]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Se,0)}i.blitFramebuffer(0,0,G,ee,0,0,G,ee,ie,i.NEAREST),c===!0&&(mt.length=0,U.length=0,mt.push(i.COLOR_ATTACHMENT0+le),I.depthBuffer&&I.resolveDepthBuffer===!1&&(mt.push(Q),U.push(Q),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,U)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,mt))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),_e)for(let le=0;le<T.length;le++){t.bindFramebuffer(i.FRAMEBUFFER,Fe.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+le,i.RENDERBUFFER,Fe.__webglColorRenderbuffer[le]);let Se=n.get(T[le]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,Fe.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+le,i.TEXTURE_2D,Se,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Fe.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.resolveDepthBuffer===!1&&c){let T=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[T])}}}function Je(I){return Math.min(s.maxSamples,I.samples)}function Qe(I){let T=n.get(I);return I.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function Te(I){let T=o.render.frame;h.get(I)!==T&&(h.set(I,T),I.update())}function st(I,T){let G=I.colorSpace,ee=I.format,ie=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||G!==ar&&G!==Ki&&(lt.getTransfer(G)===wt?(ee!==ei||ie!==Ei)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",G)),T}function Pe(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(l.width=I.naturalWidth||I.width,l.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(l.width=I.displayWidth,l.height=I.displayHeight):(l.width=I.width,l.height=I.height),l}this.allocateTextureUnit=N,this.resetTextureUnits=k,this.setTexture2D=j,this.setTexture2DArray=Y,this.setTexture3D=K,this.setTextureCube=X,this.rebindTextures=He,this.setupRenderTarget=at,this.updateRenderTargetMipmap=Ye,this.updateMultisampleRenderTarget=sn,this.setupDepthRenderbuffer=De,this.setupFrameBufferTexture=we,this.useMultisampledRTT=Qe}function Hx(i,e){function t(n,s=Ki){let r,o=lt.getTransfer(s);if(n===Ei)return i.UNSIGNED_BYTE;if(n===zc)return i.UNSIGNED_SHORT_4_4_4_4;if(n===kc)return i.UNSIGNED_SHORT_5_5_5_1;if(n===qh)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Wh)return i.BYTE;if(n===Xh)return i.SHORT;if(n===no)return i.UNSIGNED_SHORT;if(n===Bc)return i.INT;if(n===Is)return i.UNSIGNED_INT;if(n===Ai)return i.FLOAT;if(n===io)return i.HALF_FLOAT;if(n===Yh)return i.ALPHA;if(n===Zh)return i.RGB;if(n===ei)return i.RGBA;if(n===jh)return i.LUMINANCE;if(n===Jh)return i.LUMINANCE_ALPHA;if(n===ir)return i.DEPTH_COMPONENT;if(n===or)return i.DEPTH_STENCIL;if(n===na)return i.RED;if(n===Vc)return i.RED_INTEGER;if(n===$h)return i.RG;if(n===Gc)return i.RG_INTEGER;if(n===Hc)return i.RGBA_INTEGER;if(n===ia||n===sa||n===ra||n===oa)if(o===wt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===ia)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===sa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===ra)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===oa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===ia)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===sa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===ra)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===oa)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Wc||n===Xc||n===qc||n===Yc)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Wc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Xc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===qc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Yc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Zc||n===jc||n===Jc)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Zc||n===jc)return o===wt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Jc)return o===wt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===$c||n===Kc||n===Qc||n===el||n===tl||n===nl||n===il||n===sl||n===rl||n===ol||n===al||n===cl||n===ll||n===hl)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===$c)return o===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Kc)return o===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Qc)return o===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===el)return o===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===tl)return o===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===nl)return o===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===il)return o===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===sl)return o===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===rl)return o===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===ol)return o===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===al)return o===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===cl)return o===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===ll)return o===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===hl)return o===wt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===aa||n===fl||n===ul)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===aa)return o===wt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===fl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===ul)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Kh||n===dl||n===pl||n===ml)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===aa)return r.COMPRESSED_RED_RGTC1_EXT;if(n===dl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===pl)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===ml)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===ur?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var Wx={type:"move"},ha=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Oe,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Oe,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new V,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new V),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Oe,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new V,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new V),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){o=!0;for(let x of e.hand.values()){let m=t.getJointPose(x,n),u=this._getHandJoint(l,x);m!==null&&(u.matrix.fromArray(m.transform.matrix),u.matrix.decompose(u.position,u.rotation,u.scale),u.matrixWorldNeedsUpdate=!0,u.jointRadius=m.radius),u.visible=m!==null}let h=l.joints["index-finger-tip"],d=l.joints["thumb-tip"],f=h.position.distanceTo(d.position),p=.02,g=.005;l.inputState.pinching&&f>p+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&f<=p-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Wx)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Oe;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Xx=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,qx=`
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

}`,_f=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){let s=new hn,r=e.properties.get(s);r.__webglTexture=t.texture,(t.depthNear!==n.depthNear||t.depthFar!==n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=s}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Et({vertexShader:Xx,fragmentShader:qx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new pt(new Zi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},yf=class extends qi{constructor(e,t){super();let n=this,s=null,r=1,o=null,a="local-floor",c=1,l=null,h=null,d=null,f=null,p=null,g=null,x=new _f,m=t.getContextAttributes(),u=null,_=null,y=[],M=[],A=new xt,w=null,R=new cn;R.viewport=new Mt;let L=new cn;L.viewport=new Mt;let S=[R,L],b=new Ec,P=null,k=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(J){let oe=y[J];return oe===void 0&&(oe=new ha,y[J]=oe),oe.getTargetRaySpace()},this.getControllerGrip=function(J){let oe=y[J];return oe===void 0&&(oe=new ha,y[J]=oe),oe.getGripSpace()},this.getHand=function(J){let oe=y[J];return oe===void 0&&(oe=new ha,y[J]=oe),oe.getHandSpace()};function N(J){let oe=M.indexOf(J.inputSource);if(oe===-1)return;let we=y[oe];we!==void 0&&(we.update(J.inputSource,J.frame,l||o),we.dispatchEvent({type:J.type,data:J.inputSource}))}function H(){s.removeEventListener("select",N),s.removeEventListener("selectstart",N),s.removeEventListener("selectend",N),s.removeEventListener("squeeze",N),s.removeEventListener("squeezestart",N),s.removeEventListener("squeezeend",N),s.removeEventListener("end",H),s.removeEventListener("inputsourceschange",j);for(let J=0;J<y.length;J++){let oe=M[J];oe!==null&&(M[J]=null,y[J].disconnect(oe))}P=null,k=null,x.reset(),e.setRenderTarget(u),p=null,f=null,d=null,s=null,_=null,Xe.stop(),n.isPresenting=!1,e.setPixelRatio(w),e.setSize(A.width,A.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(J){r=J,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(J){a=J,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(J){l=J},this.getBaseLayer=function(){return f!==null?f:p},this.getBinding=function(){return d},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(J){if(s=J,s!==null){if(u=e.getRenderTarget(),s.addEventListener("select",N),s.addEventListener("selectstart",N),s.addEventListener("selectend",N),s.addEventListener("squeeze",N),s.addEventListener("squeezestart",N),s.addEventListener("squeezeend",N),s.addEventListener("end",H),s.addEventListener("inputsourceschange",j),m.xrCompatible!==!0&&await t.makeXRCompatible(),w=e.getPixelRatio(),e.getSize(A),s.enabledFeatures!==void 0&&s.enabledFeatures.includes("layers")){let we=null,he=null,Ne=null;m.depth&&(Ne=m.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,we=m.stencil?or:ir,he=m.stencil?ur:Is);let De={colorFormat:t.RGBA8,depthFormat:Ne,scaleFactor:r};d=new XRWebGLBinding(s,t),f=d.createProjectionLayer(De),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),_=new En(f.textureWidth,f.textureHeight,{format:ei,type:Ei,depthTexture:new Jo(f.textureWidth,f.textureHeight,he,void 0,void 0,void 0,void 0,void 0,void 0,we),stencilBuffer:m.stencil,colorSpace:e.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1})}else{let we={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,t,we),s.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),_=new En(p.framebufferWidth,p.framebufferHeight,{format:ei,type:Ei,colorSpace:e.outputColorSpace,stencilBuffer:m.stencil})}_.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),Xe.setContext(s),Xe.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function j(J){for(let oe=0;oe<J.removed.length;oe++){let we=J.removed[oe],he=M.indexOf(we);he>=0&&(M[he]=null,y[he].disconnect(we))}for(let oe=0;oe<J.added.length;oe++){let we=J.added[oe],he=M.indexOf(we);if(he===-1){for(let De=0;De<y.length;De++)if(De>=M.length){M.push(we),he=De;break}else if(M[De]===null){M[De]=we,he=De;break}if(he===-1)break}let Ne=y[he];Ne&&Ne.connect(we)}}let Y=new V,K=new V;function X(J,oe,we){Y.setFromMatrixPosition(oe.matrixWorld),K.setFromMatrixPosition(we.matrixWorld);let he=Y.distanceTo(K),Ne=oe.projectionMatrix.elements,De=we.projectionMatrix.elements,He=Ne[14]/(Ne[10]-1),at=Ne[14]/(Ne[10]+1),Ye=(Ne[9]+1)/Ne[5],mt=(Ne[9]-1)/Ne[5],U=(Ne[8]-1)/Ne[0],sn=(De[8]+1)/De[0],Je=He*U,Qe=He*sn,Te=he/(-U+sn),st=Te*-U;if(oe.matrixWorld.decompose(J.position,J.quaternion,J.scale),J.translateX(st),J.translateZ(Te),J.matrixWorld.compose(J.position,J.quaternion,J.scale),J.matrixWorldInverse.copy(J.matrixWorld).invert(),Ne[10]===-1)J.projectionMatrix.copy(oe.projectionMatrix),J.projectionMatrixInverse.copy(oe.projectionMatrixInverse);else{let Pe=He+Te,I=at+Te,T=Je-st,G=Qe+(he-st),ee=Ye*at/I*Pe,ie=mt*at/I*Pe;J.projectionMatrix.makePerspective(T,G,ee,ie,Pe,I),J.projectionMatrixInverse.copy(J.projectionMatrix).invert()}}function se(J,oe){oe===null?J.matrixWorld.copy(J.matrix):J.matrixWorld.multiplyMatrices(oe.matrixWorld,J.matrix),J.matrixWorldInverse.copy(J.matrixWorld).invert()}this.updateCamera=function(J){if(s===null)return;let oe=J.near,we=J.far;x.texture!==null&&(x.depthNear>0&&(oe=x.depthNear),x.depthFar>0&&(we=x.depthFar)),b.near=L.near=R.near=oe,b.far=L.far=R.far=we,(P!==b.near||k!==b.far)&&(s.updateRenderState({depthNear:b.near,depthFar:b.far}),P=b.near,k=b.far),R.layers.mask=J.layers.mask|2,L.layers.mask=J.layers.mask|4,b.layers.mask=R.layers.mask|L.layers.mask;let he=J.parent,Ne=b.cameras;se(b,he);for(let De=0;De<Ne.length;De++)se(Ne[De],he);Ne.length===2?X(b,R,L):b.projectionMatrix.copy(R.projectionMatrix),fe(J,b,he)};function fe(J,oe,we){we===null?J.matrix.copy(oe.matrixWorld):(J.matrix.copy(we.matrixWorld),J.matrix.invert(),J.matrix.multiply(oe.matrixWorld)),J.matrix.decompose(J.position,J.quaternion,J.scale),J.updateMatrixWorld(!0),J.projectionMatrix.copy(oe.projectionMatrix),J.projectionMatrixInverse.copy(oe.projectionMatrixInverse),J.isPerspectiveCamera&&(J.fov=lc*2*Math.atan(1/J.projectionMatrix.elements[5]),J.zoom=1)}this.getCamera=function(){return b},this.getFoveation=function(){if(!(f===null&&p===null))return c},this.setFoveation=function(J){c=J,f!==null&&(f.fixedFoveation=J),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=J)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(b)};let de=null;function Be(J,oe){if(h=oe.getViewerPose(l||o),g=oe,h!==null){let we=h.views;p!==null&&(e.setRenderTargetFramebuffer(_,p.framebuffer),e.setRenderTarget(_));let he=!1;we.length!==b.cameras.length&&(b.cameras.length=0,he=!0);for(let De=0;De<we.length;De++){let He=we[De],at=null;if(p!==null)at=p.getViewport(He);else{let mt=d.getViewSubImage(f,He);at=mt.viewport,De===0&&(e.setRenderTargetTextures(_,mt.colorTexture,f.ignoreDepthValues?void 0:mt.depthStencilTexture),e.setRenderTarget(_))}let Ye=S[De];Ye===void 0&&(Ye=new cn,Ye.layers.enable(De),Ye.viewport=new Mt,S[De]=Ye),Ye.matrix.fromArray(He.transform.matrix),Ye.matrix.decompose(Ye.position,Ye.quaternion,Ye.scale),Ye.projectionMatrix.fromArray(He.projectionMatrix),Ye.projectionMatrixInverse.copy(Ye.projectionMatrix).invert(),Ye.viewport.set(at.x,at.y,at.width,at.height),De===0&&(b.matrix.copy(Ye.matrix),b.matrix.decompose(b.position,b.quaternion,b.scale)),he===!0&&b.cameras.push(Ye)}let Ne=s.enabledFeatures;if(Ne&&Ne.includes("depth-sensing")){let De=d.getDepthInformation(we[0]);De&&De.isValid&&De.texture&&x.init(e,De,s.renderState)}}for(let we=0;we<y.length;we++){let he=M[we],Ne=y[we];he!==null&&Ne!==void 0&&Ne.update(he,oe,l||o)}de&&de(J,oe),oe.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:oe}),g=null}let Xe=new p0;Xe.setAnimationLoop(Be),this.setAnimationLoop=function(J){de=J},this.dispose=function(){}}},gr=new $n,Yx=new Vt;function Zx(i,e){function t(m,u){m.matrixAutoUpdate===!0&&m.updateMatrix(),u.value.copy(m.matrix)}function n(m,u){u.color.getRGB(m.fogColor.value,nf(i)),u.isFog?(m.fogNear.value=u.near,m.fogFar.value=u.far):u.isFogExp2&&(m.fogDensity.value=u.density)}function s(m,u,_,y,M){u.isMeshBasicMaterial||u.isMeshLambertMaterial?r(m,u):u.isMeshToonMaterial?(r(m,u),d(m,u)):u.isMeshPhongMaterial?(r(m,u),h(m,u)):u.isMeshStandardMaterial?(r(m,u),f(m,u),u.isMeshPhysicalMaterial&&p(m,u,M)):u.isMeshMatcapMaterial?(r(m,u),g(m,u)):u.isMeshDepthMaterial?r(m,u):u.isMeshDistanceMaterial?(r(m,u),x(m,u)):u.isMeshNormalMaterial?r(m,u):u.isLineBasicMaterial?(o(m,u),u.isLineDashedMaterial&&a(m,u)):u.isPointsMaterial?c(m,u,_,y):u.isSpriteMaterial?l(m,u):u.isShadowMaterial?(m.color.value.copy(u.color),m.opacity.value=u.opacity):u.isShaderMaterial&&(u.uniformsNeedUpdate=!1)}function r(m,u){m.opacity.value=u.opacity,u.color&&m.diffuse.value.copy(u.color),u.emissive&&m.emissive.value.copy(u.emissive).multiplyScalar(u.emissiveIntensity),u.map&&(m.map.value=u.map,t(u.map,m.mapTransform)),u.alphaMap&&(m.alphaMap.value=u.alphaMap,t(u.alphaMap,m.alphaMapTransform)),u.bumpMap&&(m.bumpMap.value=u.bumpMap,t(u.bumpMap,m.bumpMapTransform),m.bumpScale.value=u.bumpScale,u.side===Qt&&(m.bumpScale.value*=-1)),u.normalMap&&(m.normalMap.value=u.normalMap,t(u.normalMap,m.normalMapTransform),m.normalScale.value.copy(u.normalScale),u.side===Qt&&m.normalScale.value.negate()),u.displacementMap&&(m.displacementMap.value=u.displacementMap,t(u.displacementMap,m.displacementMapTransform),m.displacementScale.value=u.displacementScale,m.displacementBias.value=u.displacementBias),u.emissiveMap&&(m.emissiveMap.value=u.emissiveMap,t(u.emissiveMap,m.emissiveMapTransform)),u.specularMap&&(m.specularMap.value=u.specularMap,t(u.specularMap,m.specularMapTransform)),u.alphaTest>0&&(m.alphaTest.value=u.alphaTest);let _=e.get(u),y=_.envMap,M=_.envMapRotation;y&&(m.envMap.value=y,gr.copy(M),gr.x*=-1,gr.y*=-1,gr.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(gr.y*=-1,gr.z*=-1),m.envMapRotation.value.setFromMatrix4(Yx.makeRotationFromEuler(gr)),m.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=u.reflectivity,m.ior.value=u.ior,m.refractionRatio.value=u.refractionRatio),u.lightMap&&(m.lightMap.value=u.lightMap,m.lightMapIntensity.value=u.lightMapIntensity,t(u.lightMap,m.lightMapTransform)),u.aoMap&&(m.aoMap.value=u.aoMap,m.aoMapIntensity.value=u.aoMapIntensity,t(u.aoMap,m.aoMapTransform))}function o(m,u){m.diffuse.value.copy(u.color),m.opacity.value=u.opacity,u.map&&(m.map.value=u.map,t(u.map,m.mapTransform))}function a(m,u){m.dashSize.value=u.dashSize,m.totalSize.value=u.dashSize+u.gapSize,m.scale.value=u.scale}function c(m,u,_,y){m.diffuse.value.copy(u.color),m.opacity.value=u.opacity,m.size.value=u.size*_,m.scale.value=y*.5,u.map&&(m.map.value=u.map,t(u.map,m.uvTransform)),u.alphaMap&&(m.alphaMap.value=u.alphaMap,t(u.alphaMap,m.alphaMapTransform)),u.alphaTest>0&&(m.alphaTest.value=u.alphaTest)}function l(m,u){m.diffuse.value.copy(u.color),m.opacity.value=u.opacity,m.rotation.value=u.rotation,u.map&&(m.map.value=u.map,t(u.map,m.mapTransform)),u.alphaMap&&(m.alphaMap.value=u.alphaMap,t(u.alphaMap,m.alphaMapTransform)),u.alphaTest>0&&(m.alphaTest.value=u.alphaTest)}function h(m,u){m.specular.value.copy(u.specular),m.shininess.value=Math.max(u.shininess,1e-4)}function d(m,u){u.gradientMap&&(m.gradientMap.value=u.gradientMap)}function f(m,u){m.metalness.value=u.metalness,u.metalnessMap&&(m.metalnessMap.value=u.metalnessMap,t(u.metalnessMap,m.metalnessMapTransform)),m.roughness.value=u.roughness,u.roughnessMap&&(m.roughnessMap.value=u.roughnessMap,t(u.roughnessMap,m.roughnessMapTransform)),u.envMap&&(m.envMapIntensity.value=u.envMapIntensity)}function p(m,u,_){m.ior.value=u.ior,u.sheen>0&&(m.sheenColor.value.copy(u.sheenColor).multiplyScalar(u.sheen),m.sheenRoughness.value=u.sheenRoughness,u.sheenColorMap&&(m.sheenColorMap.value=u.sheenColorMap,t(u.sheenColorMap,m.sheenColorMapTransform)),u.sheenRoughnessMap&&(m.sheenRoughnessMap.value=u.sheenRoughnessMap,t(u.sheenRoughnessMap,m.sheenRoughnessMapTransform))),u.clearcoat>0&&(m.clearcoat.value=u.clearcoat,m.clearcoatRoughness.value=u.clearcoatRoughness,u.clearcoatMap&&(m.clearcoatMap.value=u.clearcoatMap,t(u.clearcoatMap,m.clearcoatMapTransform)),u.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=u.clearcoatRoughnessMap,t(u.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),u.clearcoatNormalMap&&(m.clearcoatNormalMap.value=u.clearcoatNormalMap,t(u.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(u.clearcoatNormalScale),u.side===Qt&&m.clearcoatNormalScale.value.negate())),u.dispersion>0&&(m.dispersion.value=u.dispersion),u.iridescence>0&&(m.iridescence.value=u.iridescence,m.iridescenceIOR.value=u.iridescenceIOR,m.iridescenceThicknessMinimum.value=u.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=u.iridescenceThicknessRange[1],u.iridescenceMap&&(m.iridescenceMap.value=u.iridescenceMap,t(u.iridescenceMap,m.iridescenceMapTransform)),u.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=u.iridescenceThicknessMap,t(u.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),u.transmission>0&&(m.transmission.value=u.transmission,m.transmissionSamplerMap.value=_.texture,m.transmissionSamplerSize.value.set(_.width,_.height),u.transmissionMap&&(m.transmissionMap.value=u.transmissionMap,t(u.transmissionMap,m.transmissionMapTransform)),m.thickness.value=u.thickness,u.thicknessMap&&(m.thicknessMap.value=u.thicknessMap,t(u.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=u.attenuationDistance,m.attenuationColor.value.copy(u.attenuationColor)),u.anisotropy>0&&(m.anisotropyVector.value.set(u.anisotropy*Math.cos(u.anisotropyRotation),u.anisotropy*Math.sin(u.anisotropyRotation)),u.anisotropyMap&&(m.anisotropyMap.value=u.anisotropyMap,t(u.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=u.specularIntensity,m.specularColor.value.copy(u.specularColor),u.specularColorMap&&(m.specularColorMap.value=u.specularColorMap,t(u.specularColorMap,m.specularColorMapTransform)),u.specularIntensityMap&&(m.specularIntensityMap.value=u.specularIntensityMap,t(u.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,u){u.matcap&&(m.matcap.value=u.matcap)}function x(m,u){let _=e.get(u).light;m.referencePosition.value.setFromMatrixPosition(_.matrixWorld),m.nearDistance.value=_.shadow.camera.near,m.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function jx(i,e,t,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(_,y){let M=y.program;n.uniformBlockBinding(_,M)}function l(_,y){let M=s[_.id];M===void 0&&(g(_),M=h(_),s[_.id]=M,_.addEventListener("dispose",m));let A=y.program;n.updateUBOMapping(_,A);let w=e.render.frame;r[_.id]!==w&&(f(_),r[_.id]=w)}function h(_){let y=d();_.__bindingPointIndex=y;let M=i.createBuffer(),A=_.__size,w=_.usage;return i.bindBuffer(i.UNIFORM_BUFFER,M),i.bufferData(i.UNIFORM_BUFFER,A,w),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,y,M),M}function d(){for(let _=0;_<a;_++)if(o.indexOf(_)===-1)return o.push(_),_;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(_){let y=s[_.id],M=_.uniforms,A=_.__cache;i.bindBuffer(i.UNIFORM_BUFFER,y);for(let w=0,R=M.length;w<R;w++){let L=Array.isArray(M[w])?M[w]:[M[w]];for(let S=0,b=L.length;S<b;S++){let P=L[S];if(p(P,w,S,A)===!0){let k=P.__offset,N=Array.isArray(P.value)?P.value:[P.value],H=0;for(let j=0;j<N.length;j++){let Y=N[j],K=x(Y);typeof Y=="number"||typeof Y=="boolean"?(P.__data[0]=Y,i.bufferSubData(i.UNIFORM_BUFFER,k+H,P.__data)):Y.isMatrix3?(P.__data[0]=Y.elements[0],P.__data[1]=Y.elements[1],P.__data[2]=Y.elements[2],P.__data[3]=0,P.__data[4]=Y.elements[3],P.__data[5]=Y.elements[4],P.__data[6]=Y.elements[5],P.__data[7]=0,P.__data[8]=Y.elements[6],P.__data[9]=Y.elements[7],P.__data[10]=Y.elements[8],P.__data[11]=0):(Y.toArray(P.__data,H),H+=K.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,k,P.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function p(_,y,M,A){let w=_.value,R=y+"_"+M;if(A[R]===void 0)return typeof w=="number"||typeof w=="boolean"?A[R]=w:A[R]=w.clone(),!0;{let L=A[R];if(typeof w=="number"||typeof w=="boolean"){if(L!==w)return A[R]=w,!0}else if(L.equals(w)===!1)return L.copy(w),!0}return!1}function g(_){let y=_.uniforms,M=0,A=16;for(let R=0,L=y.length;R<L;R++){let S=Array.isArray(y[R])?y[R]:[y[R]];for(let b=0,P=S.length;b<P;b++){let k=S[b],N=Array.isArray(k.value)?k.value:[k.value];for(let H=0,j=N.length;H<j;H++){let Y=N[H],K=x(Y),X=M%A,se=X%K.boundary,fe=X+se;M+=se,fe!==0&&A-fe<K.storage&&(M+=A-fe),k.__data=new Float32Array(K.storage/Float32Array.BYTES_PER_ELEMENT),k.__offset=M,M+=K.storage}}}let w=M%A;return w>0&&(M+=A-w),_.__size=M,_.__cache={},this}function x(_){let y={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(y.boundary=4,y.storage=4):_.isVector2?(y.boundary=8,y.storage=8):_.isVector3||_.isColor?(y.boundary=16,y.storage=12):_.isVector4?(y.boundary=16,y.storage=16):_.isMatrix3?(y.boundary=48,y.storage=48):_.isMatrix4?(y.boundary=64,y.storage=64):_.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",_),y}function m(_){let y=_.target;y.removeEventListener("dispose",m);let M=o.indexOf(y.__bindingPointIndex);o.splice(M,1),i.deleteBuffer(s[y.id]),delete s[y.id],delete r[y.id]}function u(){for(let _ in s)i.deleteBuffer(s[_]);o=[],s={},r={}}return{bind:c,update:l,dispose:u}}var yl=class{constructor(e={}){let{canvas:t=Bd(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reverseDepthBuffer:f=!1}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=o;let g=new Uint32Array(4),x=new Int32Array(4),m=null,u=null,_=[],y=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Bn,this.toneMapping=$i,this.toneMappingExposure=1;let M=this,A=!1,w=0,R=0,L=null,S=-1,b=null,P=new Mt,k=new Mt,N=null,H=new vt(0),j=0,Y=t.width,K=t.height,X=1,se=null,fe=null,de=new Mt(0,0,Y,K),Be=new Mt(0,0,Y,K),Xe=!1,J=new jo,oe=!1,we=!1;this.transmissionResolutionScale=1;let he=new Vt,Ne=new Vt,De=new V,He=new Mt,at={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ye=!1;function mt(){return L===null?X:1}let U=n;function sn(E,B){return t.getContext(E,B)}try{let E={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Ac}`),t.addEventListener("webglcontextlost",ne,!1),t.addEventListener("webglcontextrestored",Me,!1),t.addEventListener("webglcontextcreationerror",be,!1),U===null){let B="webgl2";if(U=sn(B,E),U===null)throw sn(B)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(E){throw console.error("THREE.WebGLRenderer: "+E.message),E}let Je,Qe,Te,st,Pe,I,T,G,ee,ie,Q,Fe,_e,le,Se,te,pe,Re,ze,xe,nt,Ze,gt,F;function me(){Je=new u3(U),Je.init(),Ze=new Hx(U,Je),Qe=new o3(U,Je,e,Ze),Te=new Vx(U,Je),Qe.reverseDepthBuffer&&f&&Te.buffers.depth.setReversed(!0),st=new m3(U),Pe=new Cx,I=new Gx(U,Je,Te,Pe,Qe,Ze,st),T=new c3(M),G=new f3(M),ee=new bm(U),gt=new s3(U,ee),ie=new d3(U,ee,st,gt),Q=new x3(U,ie,ee,st),ze=new g3(U,Qe,I),te=new a3(Pe),Fe=new Ax(M,T,G,Je,Qe,gt,te),_e=new Zx(M,Pe),le=new Ix,Se=new Fx(Je),Re=new i3(M,T,G,Te,Q,p,c),pe=new zx(M,Q,Qe),F=new jx(U,st,Qe,Te),xe=new r3(U,Je,st),nt=new p3(U,Je,st),st.programs=Fe.programs,M.capabilities=Qe,M.extensions=Je,M.properties=Pe,M.renderLists=le,M.shadowMap=pe,M.state=Te,M.info=st}me();let Z=new yf(M,U);this.xr=Z,this.getContext=function(){return U},this.getContextAttributes=function(){return U.getContextAttributes()},this.forceContextLoss=function(){let E=Je.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){let E=Je.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return X},this.setPixelRatio=function(E){E!==void 0&&(X=E,this.setSize(Y,K,!1))},this.getSize=function(E){return E.set(Y,K)},this.setSize=function(E,B,W=!0){if(Z.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}Y=E,K=B,t.width=Math.floor(E*X),t.height=Math.floor(B*X),W===!0&&(t.style.width=E+"px",t.style.height=B+"px"),this.setViewport(0,0,E,B)},this.getDrawingBufferSize=function(E){return E.set(Y*X,K*X).floor()},this.setDrawingBufferSize=function(E,B,W){Y=E,K=B,X=W,t.width=Math.floor(E*W),t.height=Math.floor(B*W),this.setViewport(0,0,E,B)},this.getCurrentViewport=function(E){return E.copy(P)},this.getViewport=function(E){return E.copy(de)},this.setViewport=function(E,B,W,q){E.isVector4?de.set(E.x,E.y,E.z,E.w):de.set(E,B,W,q),Te.viewport(P.copy(de).multiplyScalar(X).round())},this.getScissor=function(E){return E.copy(Be)},this.setScissor=function(E,B,W,q){E.isVector4?Be.set(E.x,E.y,E.z,E.w):Be.set(E,B,W,q),Te.scissor(k.copy(Be).multiplyScalar(X).round())},this.getScissorTest=function(){return Xe},this.setScissorTest=function(E){Te.setScissorTest(Xe=E)},this.setOpaqueSort=function(E){se=E},this.setTransparentSort=function(E){fe=E},this.getClearColor=function(E){return E.copy(Re.getClearColor())},this.setClearColor=function(){Re.setClearColor.apply(Re,arguments)},this.getClearAlpha=function(){return Re.getClearAlpha()},this.setClearAlpha=function(){Re.setClearAlpha.apply(Re,arguments)},this.clear=function(E=!0,B=!0,W=!0){let q=0;if(E){let z=!1;if(L!==null){let ae=L.texture.format;z=ae===Hc||ae===Gc||ae===Vc}if(z){let ae=L.texture.type,ye=ae===Ei||ae===Is||ae===no||ae===ur||ae===zc||ae===kc,Ee=Re.getClearColor(),Ae=Re.getClearAlpha(),qe=Ee.r,je=Ee.g,ke=Ee.b;ye?(g[0]=qe,g[1]=je,g[2]=ke,g[3]=Ae,U.clearBufferuiv(U.COLOR,0,g)):(x[0]=qe,x[1]=je,x[2]=ke,x[3]=Ae,U.clearBufferiv(U.COLOR,0,x))}else q|=U.COLOR_BUFFER_BIT}B&&(q|=U.DEPTH_BUFFER_BIT),W&&(q|=U.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),U.clear(q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",ne,!1),t.removeEventListener("webglcontextrestored",Me,!1),t.removeEventListener("webglcontextcreationerror",be,!1),Re.dispose(),le.dispose(),Se.dispose(),Pe.dispose(),T.dispose(),G.dispose(),Q.dispose(),gt.dispose(),F.dispose(),Fe.dispose(),Z.dispose(),Z.removeEventListener("sessionstart",Eu),Z.removeEventListener("sessionend",Au),Js.stop()};function ne(E){E.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),A=!0}function Me(){console.log("THREE.WebGLRenderer: Context Restored."),A=!1;let E=st.autoReset,B=pe.enabled,W=pe.autoUpdate,q=pe.needsUpdate,z=pe.type;me(),st.autoReset=E,pe.enabled=B,pe.autoUpdate=W,pe.needsUpdate=q,pe.type=z}function be(E){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function et(E){let B=E.target;B.removeEventListener("dispose",et),Nt(B)}function Nt(E){rn(E),Pe.remove(E)}function rn(E){let B=Pe.get(E).programs;B!==void 0&&(B.forEach(function(W){Fe.releaseProgram(W)}),E.isShaderMaterial&&Fe.releaseShaderCache(E))}this.renderBufferDirect=function(E,B,W,q,z,ae){B===null&&(B=at);let ye=z.isMesh&&z.matrixWorld.determinant()<0,Ee=z1(E,B,W,q,z);Te.setMaterial(q,ye);let Ae=W.index,qe=1;if(q.wireframe===!0){if(Ae=ie.getWireframeAttribute(W),Ae===void 0)return;qe=2}let je=W.drawRange,ke=W.attributes.position,ct=je.start*qe,_t=(je.start+je.count)*qe;ae!==null&&(ct=Math.max(ct,ae.start*qe),_t=Math.min(_t,(ae.start+ae.count)*qe)),Ae!==null?(ct=Math.max(ct,0),_t=Math.min(_t,Ae.count)):ke!=null&&(ct=Math.max(ct,0),_t=Math.min(_t,ke.count));let zt=_t-ct;if(zt<0||zt===1/0)return;gt.setup(z,q,Ee,W,Ae);let Ft,ut=xe;if(Ae!==null&&(Ft=ee.get(Ae),ut=nt,ut.setIndex(Ft)),z.isMesh)q.wireframe===!0?(Te.setLineWidth(q.wireframeLinewidth*mt()),ut.setMode(U.LINES)):ut.setMode(U.TRIANGLES);else if(z.isLine){let Ve=q.linewidth;Ve===void 0&&(Ve=1),Te.setLineWidth(Ve*mt()),z.isLineSegments?ut.setMode(U.LINES):z.isLineLoop?ut.setMode(U.LINE_LOOP):ut.setMode(U.LINE_STRIP)}else z.isPoints?ut.setMode(U.POINTS):z.isSprite&&ut.setMode(U.TRIANGLES);if(z.isBatchedMesh)if(z._multiDrawInstances!==null)ut.renderMultiDrawInstances(z._multiDrawStarts,z._multiDrawCounts,z._multiDrawCount,z._multiDrawInstances);else if(Je.get("WEBGL_multi_draw"))ut.renderMultiDraw(z._multiDrawStarts,z._multiDrawCounts,z._multiDrawCount);else{let Ve=z._multiDrawStarts,Kt=z._multiDrawCounts,yt=z._multiDrawCount,li=Ae?ee.get(Ae).bytesPerElement:1,Nr=Pe.get(q).currentProgram.getUniforms();for(let Un=0;Un<yt;Un++)Nr.setValue(U,"_gl_DrawID",Un),ut.render(Ve[Un]/li,Kt[Un])}else if(z.isInstancedMesh)ut.renderInstances(ct,zt,z.count);else if(W.isInstancedBufferGeometry){let Ve=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,Kt=Math.min(W.instanceCount,Ve);ut.renderInstances(ct,zt,Kt)}else ut.render(ct,zt)};function St(E,B,W){E.transparent===!0&&E.side===Wt&&E.forceSinglePass===!1?(E.side=Qt,E.needsUpdate=!0,za(E,B,W),E.side=Xi,E.needsUpdate=!0,za(E,B,W),E.side=Wt):za(E,B,W)}this.compile=function(E,B,W=null){W===null&&(W=E),u=Se.get(W),u.init(B),y.push(u),W.traverseVisible(function(z){z.isLight&&z.layers.test(B.layers)&&(u.pushLight(z),z.castShadow&&u.pushShadow(z))}),E!==W&&E.traverseVisible(function(z){z.isLight&&z.layers.test(B.layers)&&(u.pushLight(z),z.castShadow&&u.pushShadow(z))}),u.setupLights();let q=new Set;return E.traverse(function(z){if(!(z.isMesh||z.isPoints||z.isLine||z.isSprite))return;let ae=z.material;if(ae)if(Array.isArray(ae))for(let ye=0;ye<ae.length;ye++){let Ee=ae[ye];St(Ee,W,z),q.add(Ee)}else St(ae,W,z),q.add(ae)}),y.pop(),u=null,q},this.compileAsync=function(E,B,W=null){let q=this.compile(E,B,W);return new Promise(z=>{function ae(){if(q.forEach(function(ye){Pe.get(ye).currentProgram.isReady()&&q.delete(ye)}),q.size===0){z(E);return}setTimeout(ae,10)}Je.get("KHR_parallel_shader_compile")!==null?ae():setTimeout(ae,10)})};let ci=null;function Bi(E){ci&&ci(E)}function Eu(){Js.stop()}function Au(){Js.start()}let Js=new p0;Js.setAnimationLoop(Bi),typeof self<"u"&&Js.setContext(self),this.setAnimationLoop=function(E){ci=E,Z.setAnimationLoop(E),E===null?Js.stop():Js.start()},Z.addEventListener("sessionstart",Eu),Z.addEventListener("sessionend",Au),this.render=function(E,B){if(B!==void 0&&B.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(A===!0)return;if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),B.parent===null&&B.matrixWorldAutoUpdate===!0&&B.updateMatrixWorld(),Z.enabled===!0&&Z.isPresenting===!0&&(Z.cameraAutoUpdate===!0&&Z.updateCamera(B),B=Z.getCamera()),E.isScene===!0&&E.onBeforeRender(M,E,B,L),u=Se.get(E,y.length),u.init(B),y.push(u),Ne.multiplyMatrices(B.projectionMatrix,B.matrixWorldInverse),J.setFromProjectionMatrix(Ne),we=this.localClippingEnabled,oe=te.init(this.clippingPlanes,we),m=le.get(E,_.length),m.init(),_.push(m),Z.enabled===!0&&Z.isPresenting===!0){let ae=M.xr.getDepthSensingMesh();ae!==null&&ah(ae,B,-1/0,M.sortObjects)}ah(E,B,0,M.sortObjects),m.finish(),M.sortObjects===!0&&m.sort(se,fe),Ye=Z.enabled===!1||Z.isPresenting===!1||Z.hasDepthSensing()===!1,Ye&&Re.addToRenderList(m,E),this.info.render.frame++,oe===!0&&te.beginShadows();let W=u.state.shadowsArray;pe.render(W,E,B),oe===!0&&te.endShadows(),this.info.autoReset===!0&&this.info.reset();let q=m.opaque,z=m.transmissive;if(u.setupLights(),B.isArrayCamera){let ae=B.cameras;if(z.length>0)for(let ye=0,Ee=ae.length;ye<Ee;ye++){let Ae=ae[ye];Ru(q,z,E,Ae)}Ye&&Re.render(E);for(let ye=0,Ee=ae.length;ye<Ee;ye++){let Ae=ae[ye];Cu(m,E,Ae,Ae.viewport)}}else z.length>0&&Ru(q,z,E,B),Ye&&Re.render(E),Cu(m,E,B);L!==null&&R===0&&(I.updateMultisampleRenderTarget(L),I.updateRenderTargetMipmap(L)),E.isScene===!0&&E.onAfterRender(M,E,B),gt.resetDefaultState(),S=-1,b=null,y.pop(),y.length>0?(u=y[y.length-1],oe===!0&&te.setGlobalState(M.clippingPlanes,u.state.camera)):u=null,_.pop(),_.length>0?m=_[_.length-1]:m=null};function ah(E,B,W,q){if(E.visible===!1)return;if(E.layers.test(B.layers)){if(E.isGroup)W=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(B);else if(E.isLight)u.pushLight(E),E.castShadow&&u.pushShadow(E);else if(E.isSprite){if(!E.frustumCulled||J.intersectsSprite(E)){q&&He.setFromMatrixPosition(E.matrixWorld).applyMatrix4(Ne);let ye=Q.update(E),Ee=E.material;Ee.visible&&m.push(E,ye,Ee,W,He.z,null)}}else if((E.isMesh||E.isLine||E.isPoints)&&(!E.frustumCulled||J.intersectsObject(E))){let ye=Q.update(E),Ee=E.material;if(q&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),He.copy(E.boundingSphere.center)):(ye.boundingSphere===null&&ye.computeBoundingSphere(),He.copy(ye.boundingSphere.center)),He.applyMatrix4(E.matrixWorld).applyMatrix4(Ne)),Array.isArray(Ee)){let Ae=ye.groups;for(let qe=0,je=Ae.length;qe<je;qe++){let ke=Ae[qe],ct=Ee[ke.materialIndex];ct&&ct.visible&&m.push(E,ye,ct,W,He.z,ke)}}else Ee.visible&&m.push(E,ye,Ee,W,He.z,null)}}let ae=E.children;for(let ye=0,Ee=ae.length;ye<Ee;ye++)ah(ae[ye],B,W,q)}function Cu(E,B,W,q){let z=E.opaque,ae=E.transmissive,ye=E.transparent;u.setupLightsView(W),oe===!0&&te.setGlobalState(M.clippingPlanes,W),q&&Te.viewport(P.copy(q)),z.length>0&&Ba(z,B,W),ae.length>0&&Ba(ae,B,W),ye.length>0&&Ba(ye,B,W),Te.buffers.depth.setTest(!0),Te.buffers.depth.setMask(!0),Te.buffers.color.setMask(!0),Te.setPolygonOffset(!1)}function Ru(E,B,W,q){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;u.state.transmissionRenderTarget[q.id]===void 0&&(u.state.transmissionRenderTarget[q.id]=new En(1,1,{generateMipmaps:!0,type:Je.has("EXT_color_buffer_half_float")||Je.has("EXT_color_buffer_float")?io:Ei,minFilter:kn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:lt.workingColorSpace}));let ae=u.state.transmissionRenderTarget[q.id],ye=q.viewport||P;ae.setSize(ye.z*M.transmissionResolutionScale,ye.w*M.transmissionResolutionScale);let Ee=M.getRenderTarget();M.setRenderTarget(ae),M.getClearColor(H),j=M.getClearAlpha(),j<1&&M.setClearColor(16777215,.5),M.clear(),Ye&&Re.render(W);let Ae=M.toneMapping;M.toneMapping=$i;let qe=q.viewport;if(q.viewport!==void 0&&(q.viewport=void 0),u.setupLightsView(q),oe===!0&&te.setGlobalState(M.clippingPlanes,q),Ba(E,W,q),I.updateMultisampleRenderTarget(ae),I.updateRenderTargetMipmap(ae),Je.has("WEBGL_multisampled_render_to_texture")===!1){let je=!1;for(let ke=0,ct=B.length;ke<ct;ke++){let _t=B[ke],zt=_t.object,Ft=_t.geometry,ut=_t.material,Ve=_t.group;if(ut.side===Wt&&zt.layers.test(q.layers)){let Kt=ut.side;ut.side=Qt,ut.needsUpdate=!0,Iu(zt,W,q,Ft,ut,Ve),ut.side=Kt,ut.needsUpdate=!0,je=!0}}je===!0&&(I.updateMultisampleRenderTarget(ae),I.updateRenderTargetMipmap(ae))}M.setRenderTarget(Ee),M.setClearColor(H,j),qe!==void 0&&(q.viewport=qe),M.toneMapping=Ae}function Ba(E,B,W){let q=B.isScene===!0?B.overrideMaterial:null;for(let z=0,ae=E.length;z<ae;z++){let ye=E[z],Ee=ye.object,Ae=ye.geometry,qe=q===null?ye.material:q,je=ye.group;Ee.layers.test(W.layers)&&Iu(Ee,B,W,Ae,qe,je)}}function Iu(E,B,W,q,z,ae){E.onBeforeRender(M,B,W,q,z,ae),E.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),z.onBeforeRender(M,B,W,q,E,ae),z.transparent===!0&&z.side===Wt&&z.forceSinglePass===!1?(z.side=Qt,z.needsUpdate=!0,M.renderBufferDirect(W,B,q,z,E,ae),z.side=Xi,z.needsUpdate=!0,M.renderBufferDirect(W,B,q,z,E,ae),z.side=Wt):M.renderBufferDirect(W,B,q,z,E,ae),E.onAfterRender(M,B,W,q,z,ae)}function za(E,B,W){B.isScene!==!0&&(B=at);let q=Pe.get(E),z=u.state.lights,ae=u.state.shadowsArray,ye=z.state.version,Ee=Fe.getParameters(E,z.state,ae,B,W),Ae=Fe.getProgramCacheKey(Ee),qe=q.programs;q.environment=E.isMeshStandardMaterial?B.environment:null,q.fog=B.fog,q.envMap=(E.isMeshStandardMaterial?G:T).get(E.envMap||q.environment),q.envMapRotation=q.environment!==null&&E.envMap===null?B.environmentRotation:E.envMapRotation,qe===void 0&&(E.addEventListener("dispose",et),qe=new Map,q.programs=qe);let je=qe.get(Ae);if(je!==void 0){if(q.currentProgram===je&&q.lightsStateVersion===ye)return Lu(E,Ee),je}else Ee.uniforms=Fe.getUniforms(E),E.onBeforeCompile(Ee,M),je=Fe.acquireProgram(Ee,Ae),qe.set(Ae,je),q.uniforms=Ee.uniforms;let ke=q.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(ke.clippingPlanes=te.uniform),Lu(E,Ee),q.needsLights=V1(E),q.lightsStateVersion=ye,q.needsLights&&(ke.ambientLightColor.value=z.state.ambient,ke.lightProbe.value=z.state.probe,ke.directionalLights.value=z.state.directional,ke.directionalLightShadows.value=z.state.directionalShadow,ke.spotLights.value=z.state.spot,ke.spotLightShadows.value=z.state.spotShadow,ke.rectAreaLights.value=z.state.rectArea,ke.ltc_1.value=z.state.rectAreaLTC1,ke.ltc_2.value=z.state.rectAreaLTC2,ke.pointLights.value=z.state.point,ke.pointLightShadows.value=z.state.pointShadow,ke.hemisphereLights.value=z.state.hemi,ke.directionalShadowMap.value=z.state.directionalShadowMap,ke.directionalShadowMatrix.value=z.state.directionalShadowMatrix,ke.spotShadowMap.value=z.state.spotShadowMap,ke.spotLightMatrix.value=z.state.spotLightMatrix,ke.spotLightMap.value=z.state.spotLightMap,ke.pointShadowMap.value=z.state.pointShadowMap,ke.pointShadowMatrix.value=z.state.pointShadowMatrix),q.currentProgram=je,q.uniformsList=null,je}function Pu(E){if(E.uniformsList===null){let B=E.currentProgram.getUniforms();E.uniformsList=oo.seqWithValue(B.seq,E.uniforms)}return E.uniformsList}function Lu(E,B){let W=Pe.get(E);W.outputColorSpace=B.outputColorSpace,W.batching=B.batching,W.batchingColor=B.batchingColor,W.instancing=B.instancing,W.instancingColor=B.instancingColor,W.instancingMorph=B.instancingMorph,W.skinning=B.skinning,W.morphTargets=B.morphTargets,W.morphNormals=B.morphNormals,W.morphColors=B.morphColors,W.morphTargetsCount=B.morphTargetsCount,W.numClippingPlanes=B.numClippingPlanes,W.numIntersection=B.numClipIntersection,W.vertexAlphas=B.vertexAlphas,W.vertexTangents=B.vertexTangents,W.toneMapping=B.toneMapping}function z1(E,B,W,q,z){B.isScene!==!0&&(B=at),I.resetTextureUnits();let ae=B.fog,ye=q.isMeshStandardMaterial?B.environment:null,Ee=L===null?M.outputColorSpace:L.isXRRenderTarget===!0?L.texture.colorSpace:ar,Ae=(q.isMeshStandardMaterial?G:T).get(q.envMap||ye),qe=q.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,je=!!W.attributes.tangent&&(!!q.normalMap||q.anisotropy>0),ke=!!W.morphAttributes.position,ct=!!W.morphAttributes.normal,_t=!!W.morphAttributes.color,zt=$i;q.toneMapped&&(L===null||L.isXRRenderTarget===!0)&&(zt=M.toneMapping);let Ft=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,ut=Ft!==void 0?Ft.length:0,Ve=Pe.get(q),Kt=u.state.lights;if(oe===!0&&(we===!0||E!==b)){let _n=E===b&&q.id===S;te.setState(q,E,_n)}let yt=!1;q.version===Ve.__version?(Ve.needsLights&&Ve.lightsStateVersion!==Kt.state.version||Ve.outputColorSpace!==Ee||z.isBatchedMesh&&Ve.batching===!1||!z.isBatchedMesh&&Ve.batching===!0||z.isBatchedMesh&&Ve.batchingColor===!0&&z.colorTexture===null||z.isBatchedMesh&&Ve.batchingColor===!1&&z.colorTexture!==null||z.isInstancedMesh&&Ve.instancing===!1||!z.isInstancedMesh&&Ve.instancing===!0||z.isSkinnedMesh&&Ve.skinning===!1||!z.isSkinnedMesh&&Ve.skinning===!0||z.isInstancedMesh&&Ve.instancingColor===!0&&z.instanceColor===null||z.isInstancedMesh&&Ve.instancingColor===!1&&z.instanceColor!==null||z.isInstancedMesh&&Ve.instancingMorph===!0&&z.morphTexture===null||z.isInstancedMesh&&Ve.instancingMorph===!1&&z.morphTexture!==null||Ve.envMap!==Ae||q.fog===!0&&Ve.fog!==ae||Ve.numClippingPlanes!==void 0&&(Ve.numClippingPlanes!==te.numPlanes||Ve.numIntersection!==te.numIntersection)||Ve.vertexAlphas!==qe||Ve.vertexTangents!==je||Ve.morphTargets!==ke||Ve.morphNormals!==ct||Ve.morphColors!==_t||Ve.toneMapping!==zt||Ve.morphTargetsCount!==ut)&&(yt=!0):(yt=!0,Ve.__version=q.version);let li=Ve.currentProgram;yt===!0&&(li=za(q,B,z));let Nr=!1,Un=!1,Lo=!1,Ct=li.getUniforms(),Yn=Ve.uniforms;if(Te.useProgram(li.program)&&(Nr=!0,Un=!0,Lo=!0),q.id!==S&&(S=q.id,Un=!0),Nr||b!==E){Te.buffers.depth.getReversed()?(he.copy(E.projectionMatrix),kd(he),Vd(he),Ct.setValue(U,"projectionMatrix",he)):Ct.setValue(U,"projectionMatrix",E.projectionMatrix),Ct.setValue(U,"viewMatrix",E.matrixWorldInverse);let wn=Ct.map.cameraPosition;wn!==void 0&&wn.setValue(U,De.setFromMatrixPosition(E.matrixWorld)),Qe.logarithmicDepthBuffer&&Ct.setValue(U,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(q.isMeshPhongMaterial||q.isMeshToonMaterial||q.isMeshLambertMaterial||q.isMeshBasicMaterial||q.isMeshStandardMaterial||q.isShaderMaterial)&&Ct.setValue(U,"isOrthographic",E.isOrthographicCamera===!0),b!==E&&(b=E,Un=!0,Lo=!0)}if(z.isSkinnedMesh){Ct.setOptional(U,z,"bindMatrix"),Ct.setOptional(U,z,"bindMatrixInverse");let _n=z.skeleton;_n&&(_n.boneTexture===null&&_n.computeBoneTexture(),Ct.setValue(U,"boneTexture",_n.boneTexture,I))}z.isBatchedMesh&&(Ct.setOptional(U,z,"batchingTexture"),Ct.setValue(U,"batchingTexture",z._matricesTexture,I),Ct.setOptional(U,z,"batchingIdTexture"),Ct.setValue(U,"batchingIdTexture",z._indirectTexture,I),Ct.setOptional(U,z,"batchingColorTexture"),z._colorsTexture!==null&&Ct.setValue(U,"batchingColorTexture",z._colorsTexture,I));let Zn=W.morphAttributes;if((Zn.position!==void 0||Zn.normal!==void 0||Zn.color!==void 0)&&ze.update(z,W,li),(Un||Ve.receiveShadow!==z.receiveShadow)&&(Ve.receiveShadow=z.receiveShadow,Ct.setValue(U,"receiveShadow",z.receiveShadow)),q.isMeshGouraudMaterial&&q.envMap!==null&&(Yn.envMap.value=Ae,Yn.flipEnvMap.value=Ae.isCubeTexture&&Ae.isRenderTargetTexture===!1?-1:1),q.isMeshStandardMaterial&&q.envMap===null&&B.environment!==null&&(Yn.envMapIntensity.value=B.environmentIntensity),Un&&(Ct.setValue(U,"toneMappingExposure",M.toneMappingExposure),Ve.needsLights&&k1(Yn,Lo),ae&&q.fog===!0&&_e.refreshFogUniforms(Yn,ae),_e.refreshMaterialUniforms(Yn,q,X,K,u.state.transmissionRenderTarget[E.id]),oo.upload(U,Pu(Ve),Yn,I)),q.isShaderMaterial&&q.uniformsNeedUpdate===!0&&(oo.upload(U,Pu(Ve),Yn,I),q.uniformsNeedUpdate=!1),q.isSpriteMaterial&&Ct.setValue(U,"center",z.center),Ct.setValue(U,"modelViewMatrix",z.modelViewMatrix),Ct.setValue(U,"normalMatrix",z.normalMatrix),Ct.setValue(U,"modelMatrix",z.matrixWorld),q.isShaderMaterial||q.isRawShaderMaterial){let _n=q.uniformsGroups;for(let wn=0,ch=_n.length;wn<ch;wn++){let $s=_n[wn];F.update($s,li),F.bind($s,li)}}return li}function k1(E,B){E.ambientLightColor.needsUpdate=B,E.lightProbe.needsUpdate=B,E.directionalLights.needsUpdate=B,E.directionalLightShadows.needsUpdate=B,E.pointLights.needsUpdate=B,E.pointLightShadows.needsUpdate=B,E.spotLights.needsUpdate=B,E.spotLightShadows.needsUpdate=B,E.rectAreaLights.needsUpdate=B,E.hemisphereLights.needsUpdate=B}function V1(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return w},this.getActiveMipmapLevel=function(){return R},this.getRenderTarget=function(){return L},this.setRenderTargetTextures=function(E,B,W){Pe.get(E.texture).__webglTexture=B,Pe.get(E.depthTexture).__webglTexture=W;let q=Pe.get(E);q.__hasExternalTextures=!0,q.__autoAllocateDepthBuffer=W===void 0,q.__autoAllocateDepthBuffer||Je.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),q.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(E,B){let W=Pe.get(E);W.__webglFramebuffer=B,W.__useDefaultFramebuffer=B===void 0};let G1=U.createFramebuffer();this.setRenderTarget=function(E,B=0,W=0){L=E,w=B,R=W;let q=!0,z=null,ae=!1,ye=!1;if(E){let Ae=Pe.get(E);if(Ae.__useDefaultFramebuffer!==void 0)Te.bindFramebuffer(U.FRAMEBUFFER,null),q=!1;else if(Ae.__webglFramebuffer===void 0)I.setupRenderTarget(E);else if(Ae.__hasExternalTextures)I.rebindTextures(E,Pe.get(E.texture).__webglTexture,Pe.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){let ke=E.depthTexture;if(Ae.__boundDepthTexture!==ke){if(ke!==null&&Pe.has(ke)&&(E.width!==ke.image.width||E.height!==ke.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");I.setupDepthRenderbuffer(E)}}let qe=E.texture;(qe.isData3DTexture||qe.isDataArrayTexture||qe.isCompressedArrayTexture)&&(ye=!0);let je=Pe.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(je[B])?z=je[B][W]:z=je[B],ae=!0):E.samples>0&&I.useMultisampledRTT(E)===!1?z=Pe.get(E).__webglMultisampledFramebuffer:Array.isArray(je)?z=je[W]:z=je,P.copy(E.viewport),k.copy(E.scissor),N=E.scissorTest}else P.copy(de).multiplyScalar(X).floor(),k.copy(Be).multiplyScalar(X).floor(),N=Xe;if(W!==0&&(z=G1),Te.bindFramebuffer(U.FRAMEBUFFER,z)&&q&&Te.drawBuffers(E,z),Te.viewport(P),Te.scissor(k),Te.setScissorTest(N),ae){let Ae=Pe.get(E.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_CUBE_MAP_POSITIVE_X+B,Ae.__webglTexture,W)}else if(ye){let Ae=Pe.get(E.texture),qe=B;U.framebufferTextureLayer(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,Ae.__webglTexture,W,qe)}else if(E!==null&&W!==0){let Ae=Pe.get(E.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,Ae.__webglTexture,W)}S=-1},this.readRenderTargetPixels=function(E,B,W,q,z,ae,ye){if(!(E&&E.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ee=Pe.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&ye!==void 0&&(Ee=Ee[ye]),Ee){Te.bindFramebuffer(U.FRAMEBUFFER,Ee);try{let Ae=E.texture,qe=Ae.format,je=Ae.type;if(!Qe.textureFormatReadable(qe)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Qe.textureTypeReadable(je)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}B>=0&&B<=E.width-q&&W>=0&&W<=E.height-z&&U.readPixels(B,W,q,z,Ze.convert(qe),Ze.convert(je),ae)}finally{let Ae=L!==null?Pe.get(L).__webglFramebuffer:null;Te.bindFramebuffer(U.FRAMEBUFFER,Ae)}}},this.readRenderTargetPixelsAsync=async function(E,B,W,q,z,ae,ye){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ee=Pe.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&ye!==void 0&&(Ee=Ee[ye]),Ee){let Ae=E.texture,qe=Ae.format,je=Ae.type;if(!Qe.textureFormatReadable(qe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Qe.textureTypeReadable(je))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(B>=0&&B<=E.width-q&&W>=0&&W<=E.height-z){Te.bindFramebuffer(U.FRAMEBUFFER,Ee);let ke=U.createBuffer();U.bindBuffer(U.PIXEL_PACK_BUFFER,ke),U.bufferData(U.PIXEL_PACK_BUFFER,ae.byteLength,U.STREAM_READ),U.readPixels(B,W,q,z,Ze.convert(qe),Ze.convert(je),0);let ct=L!==null?Pe.get(L).__webglFramebuffer:null;Te.bindFramebuffer(U.FRAMEBUFFER,ct);let _t=U.fenceSync(U.SYNC_GPU_COMMANDS_COMPLETE,0);return U.flush(),await zd(U,_t,4),U.bindBuffer(U.PIXEL_PACK_BUFFER,ke),U.getBufferSubData(U.PIXEL_PACK_BUFFER,0,ae),U.deleteBuffer(ke),U.deleteSync(_t),ae}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(E,B=null,W=0){E.isTexture!==!0&&(dr("WebGLRenderer: copyFramebufferToTexture function signature has changed."),B=arguments[0]||null,E=arguments[1]);let q=Math.pow(2,-W),z=Math.floor(E.image.width*q),ae=Math.floor(E.image.height*q),ye=B!==null?B.x:0,Ee=B!==null?B.y:0;I.setTexture2D(E,0),U.copyTexSubImage2D(U.TEXTURE_2D,W,0,0,ye,Ee,z,ae),Te.unbindTexture()};let H1=U.createFramebuffer(),W1=U.createFramebuffer();this.copyTextureToTexture=function(E,B,W=null,q=null,z=0,ae=null){E.isTexture!==!0&&(dr("WebGLRenderer: copyTextureToTexture function signature has changed."),q=arguments[0]||null,E=arguments[1],B=arguments[2],ae=arguments[3]||0,W=null),ae===null&&(z!==0?(dr("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),ae=z,z=0):ae=0);let ye,Ee,Ae,qe,je,ke,ct,_t,zt,Ft=E.isCompressedTexture?E.mipmaps[ae]:E.image;if(W!==null)ye=W.max.x-W.min.x,Ee=W.max.y-W.min.y,Ae=W.isBox3?W.max.z-W.min.z:1,qe=W.min.x,je=W.min.y,ke=W.isBox3?W.min.z:0;else{let Zn=Math.pow(2,-z);ye=Math.floor(Ft.width*Zn),Ee=Math.floor(Ft.height*Zn),E.isDataArrayTexture?Ae=Ft.depth:E.isData3DTexture?Ae=Math.floor(Ft.depth*Zn):Ae=1,qe=0,je=0,ke=0}q!==null?(ct=q.x,_t=q.y,zt=q.z):(ct=0,_t=0,zt=0);let ut=Ze.convert(B.format),Ve=Ze.convert(B.type),Kt;B.isData3DTexture?(I.setTexture3D(B,0),Kt=U.TEXTURE_3D):B.isDataArrayTexture||B.isCompressedArrayTexture?(I.setTexture2DArray(B,0),Kt=U.TEXTURE_2D_ARRAY):(I.setTexture2D(B,0),Kt=U.TEXTURE_2D),U.pixelStorei(U.UNPACK_FLIP_Y_WEBGL,B.flipY),U.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL,B.premultiplyAlpha),U.pixelStorei(U.UNPACK_ALIGNMENT,B.unpackAlignment);let yt=U.getParameter(U.UNPACK_ROW_LENGTH),li=U.getParameter(U.UNPACK_IMAGE_HEIGHT),Nr=U.getParameter(U.UNPACK_SKIP_PIXELS),Un=U.getParameter(U.UNPACK_SKIP_ROWS),Lo=U.getParameter(U.UNPACK_SKIP_IMAGES);U.pixelStorei(U.UNPACK_ROW_LENGTH,Ft.width),U.pixelStorei(U.UNPACK_IMAGE_HEIGHT,Ft.height),U.pixelStorei(U.UNPACK_SKIP_PIXELS,qe),U.pixelStorei(U.UNPACK_SKIP_ROWS,je),U.pixelStorei(U.UNPACK_SKIP_IMAGES,ke);let Ct=E.isDataArrayTexture||E.isData3DTexture,Yn=B.isDataArrayTexture||B.isData3DTexture;if(E.isDepthTexture){let Zn=Pe.get(E),_n=Pe.get(B),wn=Pe.get(Zn.__renderTarget),ch=Pe.get(_n.__renderTarget);Te.bindFramebuffer(U.READ_FRAMEBUFFER,wn.__webglFramebuffer),Te.bindFramebuffer(U.DRAW_FRAMEBUFFER,ch.__webglFramebuffer);for(let $s=0;$s<Ae;$s++)Ct&&(U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Pe.get(E).__webglTexture,z,ke+$s),U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Pe.get(B).__webglTexture,ae,zt+$s)),U.blitFramebuffer(qe,je,ye,Ee,ct,_t,ye,Ee,U.DEPTH_BUFFER_BIT,U.NEAREST);Te.bindFramebuffer(U.READ_FRAMEBUFFER,null),Te.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else if(z!==0||E.isRenderTargetTexture||Pe.has(E)){let Zn=Pe.get(E),_n=Pe.get(B);Te.bindFramebuffer(U.READ_FRAMEBUFFER,H1),Te.bindFramebuffer(U.DRAW_FRAMEBUFFER,W1);for(let wn=0;wn<Ae;wn++)Ct?U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Zn.__webglTexture,z,ke+wn):U.framebufferTexture2D(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,Zn.__webglTexture,z),Yn?U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,_n.__webglTexture,ae,zt+wn):U.framebufferTexture2D(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,_n.__webglTexture,ae),z!==0?U.blitFramebuffer(qe,je,ye,Ee,ct,_t,ye,Ee,U.COLOR_BUFFER_BIT,U.NEAREST):Yn?U.copyTexSubImage3D(Kt,ae,ct,_t,zt+wn,qe,je,ye,Ee):U.copyTexSubImage2D(Kt,ae,ct,_t,qe,je,ye,Ee);Te.bindFramebuffer(U.READ_FRAMEBUFFER,null),Te.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else Yn?E.isDataTexture||E.isData3DTexture?U.texSubImage3D(Kt,ae,ct,_t,zt,ye,Ee,Ae,ut,Ve,Ft.data):B.isCompressedArrayTexture?U.compressedTexSubImage3D(Kt,ae,ct,_t,zt,ye,Ee,Ae,ut,Ft.data):U.texSubImage3D(Kt,ae,ct,_t,zt,ye,Ee,Ae,ut,Ve,Ft):E.isDataTexture?U.texSubImage2D(U.TEXTURE_2D,ae,ct,_t,ye,Ee,ut,Ve,Ft.data):E.isCompressedTexture?U.compressedTexSubImage2D(U.TEXTURE_2D,ae,ct,_t,Ft.width,Ft.height,ut,Ft.data):U.texSubImage2D(U.TEXTURE_2D,ae,ct,_t,ye,Ee,ut,Ve,Ft);U.pixelStorei(U.UNPACK_ROW_LENGTH,yt),U.pixelStorei(U.UNPACK_IMAGE_HEIGHT,li),U.pixelStorei(U.UNPACK_SKIP_PIXELS,Nr),U.pixelStorei(U.UNPACK_SKIP_ROWS,Un),U.pixelStorei(U.UNPACK_SKIP_IMAGES,Lo),ae===0&&B.generateMipmaps&&U.generateMipmap(Kt),Te.unbindTexture()},this.copyTextureToTexture3D=function(E,B,W=null,q=null,z=0){return E.isTexture!==!0&&(dr("WebGLRenderer: copyTextureToTexture3D function signature has changed."),W=arguments[0]||null,q=arguments[1]||null,E=arguments[2],B=arguments[3],z=arguments[4]||0),dr('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(E,B,W,q,z)},this.initRenderTarget=function(E){Pe.get(E).__webglFramebuffer===void 0&&I.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?I.setTextureCube(E,0):E.isData3DTexture?I.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?I.setTexture2DArray(E,0):I.setTexture2D(E,0),Te.unbindTexture()},this.resetState=function(){w=0,R=0,L=null,Te.reset(),gt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return wi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorspace=lt._getDrawingBufferColorSpace(e),t.unpackColorSpace=lt._getUnpackColorSpace()}};var ve=Math.PI,ce=2*ve,yr=31415,Ps=i=>{yr=i};function en(i,e){let t=yr;try{yr=i,e()}finally{yr=t}}function Ot(){return yr=Math.imul(yr,1664525)+1013904223>>>0,yr/4294967296}var tt=i=>i[Math.floor(Ot()*i.length)],$=(i,e)=>i+(e-i)*Ot(),bl=i=>[(i>>16)/255,(i>>8&255)/255,(i&255)/255],Qi=[],Tf=[],Ef=[],Tt=[],Af=[],Rn=[],bf=[],Sf=[],wf=[],Vn=[],fa=0,co=0,ua=0,An=1,Cn=0,In=(i,e,t)=>[fa+i*An+t*Cn,co+e,ua+t*An-i*Cn];function Ce(i,e,t,n,s){let r=[fa,co,ua,An,Cn],o=Math.cos(n),a=Math.sin(n);[fa,co,ua]=In(i,e,t),[An,Cn]=[An*o-Cn*a,An*a+Cn*o],s(),[fa,co,ua,An,Cn]=r}function Ke(i,e,t,n){let[s,,r]=In(i,0,e),o=(Math.abs(An*t)+Math.abs(Cn*n))*.5,a=(Math.abs(Cn*t)+Math.abs(An*n))*.5;Qi.push([s-o,r-a,s+o,r+a])}function Ue(i,e,t,n,s=1,r=4){Tf.push([...In(i,e,t),...bl(n),s,r])}function ht(i,e,t,n,s=1,r=.4){Ef.push([...In(i,e,t),...bl(n),s,r])}function We(i,e,t,n,s=8,r){Tt.push([i,...In(e,t,n),s,Math.atan2(Cn,An),r])}function di(i,e,t,n=1,s=!1){Af.push([...In(i,e,t),n,s])}function un(i,e,t,n,s,r,o,a,c,l,h){Rn.push(fa+i*An+t*Cn,co+e,ua+t*An-i*Cn),bf.push(n*An+r*Cn,s,r*An-n*Cn),Sf.push((o>>16)/255,(o>>8&255)/255,(o&255)/255,a),wf.push(c,l,h)}function _r(i,e,t,n,s,r,o,a,c,l,h,d,f,p,g,x=-1){let m=Rn.length/3,u=-1,_=-1,y=-1,M=-1;x===-2&&(u=0,y=1,_=0,M=1),x>=0&&(u=(x%8+.012)/8,_=(Math.floor(x/8)+.988)/8,y=u+.122,M=_-.122),un(i-n-o,e-s-a,t-r-c,l,h,d,f,p,u,_,g),un(i+n-o,e+s-a,t+r-c,l,h,d,f,p,y,_,g),un(i+n+o,e+s+a,t+r+c,l,h,d,f,p,y,M,g),un(i-n+o,e-s+a,t-r+c,l,h,d,f,p,u,M,g),Vn.push(m,m+1,m+2,m+2,m+3,m)}function Ge(i,e,t,n,s,r=0,o=0){let a=e.map((p,g)=>p-i[g]),c=n.map((p,g)=>p-i[g]),l=a[1]*c[2]-a[2]*c[1],h=a[2]*c[0]-a[0]*c[2],d=a[0]*c[1]-a[1]*c[0],f=1/(Math.hypot(l,h,d)||1);for(let p of[1,-1]){let g=Rn.length/3,x=p*f;for(let m of p>0?[i,e,t,n]:[n,t,e,i])un(...m,l*x,h*x,d*x,s,r,-1,-1,o);Vn.push(g,g+1,g+2,g+2,g+3,g)}}function v(i,e,t,n,s,r,o,a=0,c=0){n*=.5,s*=.5,r*=.5,_r(i,e,t+r,n,0,0,0,s,0,0,0,1,o,a,c),_r(i,e,t-r,-n,0,0,0,s,0,0,0,-1,o,a,c),_r(i+n,e,t,0,0,-r,0,s,0,1,0,0,o,a,c),_r(i-n,e,t,0,0,r,0,s,0,-1,0,0,o,a,c),_r(i,e+s,t,n,0,0,0,0,-r,0,1,0,o,a,c),e-s+co>.01&&_r(i,e-s,t,n,0,0,0,0,r,0,-1,0,o,a,c)}function Le(i,e,t,n,s,r,o=1,a=16777215,c=0){_r(i,e,t,n*.5,0,0,0,s*.5,0,0,0,1,a,o,c,r)}function _0(i,e,t,n,s){let r=Rn.length/3;un(i,e,t,0,0,1,16777215,1,.5,.5,s);for(let o=0;o<=48;o++){let a=ce*o/48,c=Math.cos(a),l=Math.sin(a);un(i+c*n,e+l*n,t,0,0,1,16777215,1,.5+.5*c,.5+.5*l,s),o&&Vn.push(r,r+o,r+o+1)}}function lo(i,e,t,n,s,r,o){let a=Rn.length/3;for(let c=0;c<48;c++){let l=Math.cos(ce*c/48),h=Math.sin(ce*c/48);for(let d=0;d<8;d++){let f=Math.cos(ce*d/8),p=Math.sin(ce*d/8),g=n+s*f;un(i+l*g,e+h*g,t+s*p,f*l,f*h,p,r,o,-1,-1,0);let x=a+c*8,m=a+(c+1)%48*8,u=(d+1)%8;Vn.push(x+d,m+d,m+u,m+u,x+u,x+d)}}}function D(i,e,t,n,s=0,r=t,o=6,a=0){let c=e[0]-i[0],l=e[1]-i[1],h=e[2]-i[2],d=Math.hypot(c,l,h);if(d<1e-5)return;c/=d,l/=d,h/=d;let f=Math.hypot(c,h),p=f?h/f:1,g=f?-c/f:0,x=l*g,m=h*p-c*g,u=-l*p;for(let _=0;_<=o;_++){let y=_*ce/o,M=Math.cos(y),A=Math.sin(y),w=p*M+x*A,R=m*A,L=g*M+u*A,S=Rn.length/3;un(i[0]+w*t,i[1]+R*t,i[2]+L*t,w,R,L,n,s,-1,-1,a),un(e[0]+w*r,e[1]+R*r,e[2]+L*r,w,R,L,n,s,-1,-1,a),_&&Vn.push(S-2,S,S-1,S-1,S,S+1)}}function O(i,e,t,n,s,r,o=0,a=n,c=10,l=0){D([i,e-s*.5,t],[i,e+s*.5,t],n,r,o,a,c,l)}function y0(i,e,t){let s=Rn.length/3;for(let r=0;r<=16;r++){let o=ce*(r/16-.5),a=Math.sin(o),c=Math.cos(o),l=(t%3+.004+.992*r/16)/3;for(let h=0;h<=1;h++)un(a*i,(h-.5)*e,c*i,a,0,c,16777215,.7,l,(Math.floor(t/3)+.99-.98*h)*.5,-3);if(r){let h=s+r*2;Vn.push(h-2,h,h+1,h-2,h+1,h-1)}}}function Ri(i,e,t,n,s,r=.14,o=10){let a=Rn.length/3;un(i,e,t,0,-1,0,s,r,-1,-1,0);for(let c=0;c<=o;c++){let l=ce*c/o;un(i+n*Math.cos(l),e,t+n*Math.sin(l),0,-1,0,s,r,-1,-1,0),c&&Vn.push(a,a+c,a+c+1)}}function Jt(i,e,t,n=.012,s=1315107){let r=i;for(let o=1;o<=9;o++){let a=o/9,c=[i[0]+a*(e[0]-i[0]),i[1]+a*(e[1]-i[1])-t*4*a*(1-a),i[2]+a*(e[2]-i[2])];D(r,c,n,s,0,n,4),r=c}}function dn(i,e,t,n,s,r,o=0,a=!1){let c=Rn.length/3;function l(h,d,f,p){let g=i.map((x,m)=>x+h*e[m]+d*t[m]+f*n[m]);un(...g,.41*d,.66,1,s,r*p,-1,-1,o)}l(.5,0,1,.92),l(0,0,0,.35);for(let h of[1,-1]){h<0&&l(1,0,0,1.19);for(let d=0;d<3;d++){let f=h<0?2-d:d;l(a?[.29,.74,.937][f]:[.19,.46,.77][f],h*(a?[.71,1,.64][f]:[.8,1,.65][f]),f===1?.38:.21,(.63+f*.207)*(1+h*.117))}}for(let h=1;h<=8;h++){let d=c+h,f=c+1+h%8;Vn.push(c,d,f,c,f,d)}}function M0(i,e,t,n,s){for(let r=0;r<i.length;r++){let[o,a,c]=i[r],l=Rn.length/3;for(let h=0;h<6;h++){let d=h*ve/3,f=Math.sin(d),p=Math.cos(d);if(un(o+e*f,a,c+e*p,f,0,p,r>8?n:t,.814,-1,-1,s),r){let g=l+h,x=l+(h+1)%6;Vn.push(g-6,g,x-6,x-6,g,x)}}}}function C(i,e,t,n,s,r,o,a=.17,c=10,l=6,h=0){let d=Rn.length/3;for(let f=0;f<=l;f++){let p=ve*f/l,g=-Math.cos(p),x=Math.sin(p);for(let m=0;m<c;m++){let u=ce*m/c,_=x*Math.sin(u),y=x*Math.cos(u),M=_/n,A=g/s,w=y/r,R=Math.hypot(M,A,w);if(un(i+n*_,e+s*g,t+r*y,M/R,A/R,w/R,o,a,-1,-1,h),!f)continue;let L=d+(f-1)*c+m,S=d+(f-1)*c+(m+1)%c;f>1&&Vn.push(L,S,L+c),f<l&&Vn.push(S,S+c,L+c)}}}function re(i,e){if(!Rn.length)return;let t=new Rt;for(let[s,r,o]of[["position",Rn,3],["normal",bf,3],["surface",Sf,4],["maps",wf,3]])t.setAttribute(s,new dt(r,o));t.setIndex(Vn);let n=new pt(t,e);return t.computeBoundingSphere(),i.add(n),Rn=[],bf=[],Sf=[],wf=[],Vn=[],n}var Rf=[4621639,1538905,9419590,2856034,2326892],ho=15048779,Sl=9520950,b0=16768691,Jx=[[16728678,15868757,16742545],[16758053,16765509],[15178239,10519807,9204474],[16772026,16773605],[16747617,16741210,16756357],[16750798,16739482]];function $x(i,e,t,n,s,r){let o=[i,e,t],a=s===1,c=s===4,l=s%5===0,h=c?$(1,1.43):$(.15,.79),d=Math.cos(h),f=Math.sin(h),p=l?13:a?14:c?6:s===2?5:9,g=$(0,ce);for(let x=0;x<p;x++){let m=x*2.4+g+(l?.1:0),u=Math.sin(m),_=Math.cos(m),y=l?x/p:0,M=n*(c?1.51:l?.22+y*.6:.208+.124*u),A=n*(c?.63:1-.76*y),w=A*(l?.634:c?.84:1.931/p);dn(o,[u*A,_*d*A+f*M,-_*f*A+d*M],[_*w,-u*d*w,u*f*w],c?[u*n*.221,_*d*n*.221,-_*f*n*.221]:[0,-f*n*.219,-d*n*.219],tt(Jx[s]),$(.687,.893)-y*.251-(s===3?.077:0),r,!0)}if(!c){let x=n*(l?.19:a?.355:.257);if(C(i,e+f*x*.64,t+d*x*.64,x,x,x,a?7680810:l?15416148:ho,.78,9,5,r),a)for(let m=0;m<8;m++){let u=m*ce/8,_=Math.cos(u)*x*.77;C(i+Math.sin(u)*x*.77,e+_*d+x*f*1.311,t-_*f+x*d*1.311,.004,.005,.005,ho,.74,4,3,r)}}}function Cf(i,e,t,n,s,r){e<1.8&&C(i,e+.001,t,.91*s,.004,.864*s,2757153,.13,14,4),O(i,e+n*.5,t,s*.687,n,r,.371,s,13),s>.15&&O(i,e+n*.91,t,1.052*s,.041,b0,.493,1.06*s,13),O(i,e+.041,t,.733*s,.027,ho,.48,.757*s,13),C(i,e+n-.019,t,s,.027,s,3744300,.24,13,4)}function If(i,e,t,n,s){let r=$(.179,.289),o=tt([2646137,11885633,5404795,10314326]);Cf(i,e,t,n%2?r:.173,n%2?.184:.146,o);let a=n%3===0||n===1,c=a?6:9;if(n%2===0){for(let l=0;l<7;l++)Ce(i,e,t,l*ce/7,()=>{Ge([-.074,.127,.139],[.076,.127,.139],[.124,.341,.224],[-.109,$(.295,.416),.219],l%2?14588260:16563588,.549)});O(i,e+.178,t,.183,.035,14238022,.593,.198,14);for(let l of[-1,1]){let h=[i,e+.171,t+.206];dn(h,[l*.098,.037,.018],[0,.041,0],[0,0,.033],16733022,.734,0,!0),dn(h,[l*.053,-.096,.015],[.018,0,0],[0,0,.019],14955848,.633)}C(i,e+.175,t+.208,.026,.025,.018,16745328,.734)}else{v(i,e+.119,t+.171,.145,.077,.015,b0,.627);for(let l=0;l<2;l++)v(i-.012*l,e+.135-l*.029,t+.18,.089-l*.025,.009,.006,Sl,.31)}for(let l=0;l<c;l++){let h=l*2.4+n,d=Math.sin(h),f=Math.cos(h),p=Math.sqrt(l/c),g=(a?.121:.079)*$(.78,1.11),x=i+.248*p*d,m=t+.191*p*f,u=e+$(.596,.66)-p*p*.15-.048*f;D([i,e+.098,t],[x,u,m],.015,4750904,.41,.007,5,s);for(let _ of[-1,1]){let y=h+.85*_,M=Math.sin(y),A=Math.cos(y);dn([i+(x-i)*.53,e+.303,m*.53+t*.47],[M*.158,$(.057,.195),A*.168],[A*.059,0,-M*.059],[0,.065,0],tt(Rf),$(.447,.692),s)}Ce(x,u,m,$(-.73,.73),()=>$x(0,0,0,g,n,s))}}function Kx(i,e,t,n){D([i,2.083,.226],[i,e,t],.009,6398280,.476);for(let s=0;s<n;s++){let r=s%2?1:-1,o=i+$(-.032,.032),a=e-$(.072,.141);D([i,e,t],[o,a,t+.011],.007,8096825,.38,.007,4);let c=r*(1-s*.054);dn([i,e,t],[c*.124,-.127,.062],[.046,c*.047,0],[0,0,.038],tt(Rf),.531),D([i,e,t+.007],[i+c*.062,e-.064,t+.071],.004,9356897,.611,.002,4),i=o,e=a,t+=.011}}function S0(i,e){let t=[];return Tt.forEach(([n,s,r,o,,a],c)=>{if(n!=="leaf")return;let l=new Oe,h=new Oe,d=new Oe,f=new Oe;l.position.set(s,r,o),l.rotation.y=a,l.add(h,d,f),i.add(l),h.position.set(0,.072,-.355),dn([0,0,0],[0,-.188,.552],[.218,0,0],[0,.074,0],3323267,.628);let p=[0,-.016,.276];D([0,.005,0],p,.007,8965478,.653,.005),D(p,[0,-.188,.552],.005,9951847,.648,.002);for(let x of[-1,1]){for(let m=0;m<3;m++){let u=m===0?[0,-.004,.064]:m===1?[0,-.008,.18]:[0,-.03,.3],_=[x*[.173,.218,.139][m],[-.015,-.057,-.126][m],[.105,.254,.425][m]],y=[_[0]*.49,(u[1]+_[1])*.5+(m==1?.013:.002),(u[2]+_[2])*.5];D(u,y,.004,8051061,.65,.003,5),D(y,_,.003,8051061,.65,.0016,5)}C(x*.093,-.017,.183,.018,.013,.017,9231560,.82,8,5,6.25),C(x*.054,-.013,.138,.01,.009,.011,9231560,.82,8,5,6.25)}re(h,e),C(0,0,0,.018,.022,.018,8906495,.9,9,6,6.25),D([0,0,0],[0,.046,0],.016,11066623,.881,.001,7,6.25),re(d,e);for(let x=0;x<9;x++){let m=ce*x/9,u=.133+.052*Math.cos(3*m);C(Math.sin(m)*u,.072+.062*Math.cos(x*4),Math.cos(m)*u,.009,.013,.009,12777983,1.11,5,4)}re(f,e);let g=d.clone();h.add(g),t.push({id:c,leaf:h,drop:d,spray:f,bead:g})}),n=>{for(let{id:s,leaf:r,drop:o,spray:a,bead:c}of t){let l=n.zones[s],h=l?n.ctx.currentTime-l.struck:-99,d=Math.max(0,h+Math.sqrt(1.356/4.905));if(o.visible=h<0&&h>-.782,o.visible){o.position.y=1.356-4.905*d*d;let p=Math.min(1,(.782+h)*3.93);o.scale.set(p,p*(.72+1.21*d),p)}let f=h>=0&&h<1.4?.223*Math.sin(h*21)*Math.exp(-4.76*h):0;if(r.rotation.x=f,c.visible=h>=0&&h<.602,c.visible){let p=Math.min(1,h/.341),g=Math.max(0,h-.341);c.position.set(.021,-.053-.12*p*p-4.905*g*g,.355+.196*p*p+.42*g),c.scale.set(.92,.423+2.13*g,.899)}if(a.visible=h>=0&&h<.264,a.visible){let p=h/.264;a.position.y=-.355*Math.sin(f),a.scale.set(.059+p,4*p*(1-p),.059+p)}}}}function w0(){let[i,,e]=In(0,0,0),t=Math.round(i+2*e+63)%6;en(i*45+e*117,()=>{v(.89,1.515,-.793,4.149,2.042,.095,1586745,.317);for(let s=0;s<19;s++)v(-1.08+.217*s,1.51,-.708,.023,1.96,.052,Sl,.421,5);for(let s=0;s<6;s++){let r=-.787+.672*s;v(r,.392,.197,.639,.613,.076,Sl,.387,5),v(r,.379,.241,.546,.469,.021,6434867,.284,5),v(r,.526,.26,.17,.061,.033,ho,.48),v(r,.525,.286,.089,.021,.033,4401201,.359)}for(let s=0;s<2;s++){let r=.719+.776*s,o=.008-.429*s;v(.899,r,o,4.126,.076,.541,Sl,.34,5),v(.899,r-.054,o+.248,4.119,.021,.032,16758874,1.19);for(let a=0;a<6;a++)If(-.787+.672*a,r+.04,o,(a+t+s*2)%6,s?6.47:6.43)}for(let s of[-1,1]){let r=.888+1.88*s;for(let o of[-1,1])D([r,2.461,.243],[r+.143*o,2.059,.243],.008,ho,.42);Cf(r,1.896,.243,.209,.17,13988677);for(let o=0;o<3;o++)Kx(r+.116*(o-1),2.139,.414,4+Math.floor($(0,6)));Ue(r,1.618,.224,16757590,.53,1.846)}for(let s=0;s<3;s++){let r=2.6-s*.59,o=.581;Cf(r,0,o,.378,.213,s===1?5608838:12478024);for(let a=0;a<10;a++){let c=a*2.4,l=Math.cos(c),h=Math.sin(c);dn([r,.349,o],[.369*h,$(.034,.419),.354*l],[.106*l,0,-.106*h],[0,.15,0],tt(Rf),.51)}}let n=2.01;D([n,.317,.581],[n,1.046,.507],.022,3638099,.412,.012,7),D([n,2.574,.345],[n,2.498,.862],.031,12086341,.45),O(n,2.426,.862,.034,.161,ho,.42,.052),We("leaf",n,.974,.862,5.13),Ue(n,.947,.989,7403735,.399,1.77)})}var Tl=[];function E0(i,e,t){let[n,,s]=i,r=e[0]-n,o=e[2]-s,a=s<-23,c=n>26,l=c?Math.atan2(n-50.5,s+4):a?Math.atan2(n-.42,28.75):Math.atan2(-r,-o);Tl.push({x:n,z:s,fx:r,fz:o,width:t,yaw:l,pitch:c?.326:a?.267:.097,water:a,dock:c})}function T0(i){for(let e of Tl){let{x:t,z:n,fx:s,fz:r,width:o}=e,a=i.x-t,c=i.z-n,l=a*s+c*r,h=a*r-c*s;if(l<.27||l>1.83||Math.abs(h)>o*.5+.281)continue;if(a*Math.sin(i.yaw)+c*Math.cos(i.yaw)>-.25||l<.85)return e}}var Qx=i=>i*i*(3-2*i),wl=class{constructor(e,t,n,s){Nn(this,"seated",!1);Nn(this,"motion",null);Nn(this,"ready",!1);this.p=e,this.button=t,this.text=t.querySelector("span"),this.mobile=n,this.audio=s}hint(e){this.state!==e&&(this.state=e,e&&(this.text.textContent=e),this.button.hidden=!e)}toggle(){if(this.motion)return;let e=this.p,t=this.seated?this.seated:T0(e);if(!t)return;let n=!this.seated;n&&(this.anchor={...e,y:1.61},this.seated=t,this.ready=!1);let s=n?{x:t.x+t.fx*.078,y:1.186,z:t.z+t.fz*.078,yaw:t.yaw,pitch:t.pitch}:{...this.anchor,yaw:e.yaw,pitch:e.pitch},r=s.yaw-e.yaw;this.motion={from:{...e},target:s,turn:Math.atan2(Math.sin(r),Math.cos(r)),time:0,enter:n},this.hint(""),document.body.classList.toggle("resting",n),this.audio.shift?.()}update(e,t,n){if(this.motion){let s=this.motion,r=this.p,o=Math.min(1,(s.time+=e)/(s.enter?.785:.493)),a=Qx(o);for(let c of["x","y","z","pitch"])r[c]=s.from[c]+(s.target[c]-s.from[c])*a;return r.yaw=s.from.yaw+a*s.turn,o>=1&&(this.motion=null,s.enter||(this.seated=!1),this.hold=2.78),!0}return this.seated?(t||(this.ready=!0),t&&this.ready?this.toggle():this.hint(this.mobile||(this.hold-=e)>0?"Stand":""),!0):(this.hint(n||(T0(this.p)?"Sit":"")),!1)}};var pi=2368307,A0=1380381,pn=12374234,Ls=10579525,Pf=16770745;function El(i,e,t,n,s,r,o,a,c=0,l=ce){let h=d=>[i+n*Math.cos(d),e+n*Math.sin(d),t];for(let d=0;d<a;d++)D(h(c+(l-c)*d/a),h(c+(l-c)*(d+1)/a),s,r,o,s,5)}function C0(i,e,t,n=12253165){Ce(i,0,e,t,()=>{for(let s of[-1,0,1])Ke(.59*s,0,.59,s==1?.51:.27);for(let s of[-1,1]){let r=.538*s;El(r,.34,0,.318,.026,A0,.02,26),El(r,.34,.002,.295,.009,pn,.19,24),El(r,.34,.004,.359,.018,n,.17,15,.23,s<0?ve+.25:2.84),D([r,.34,-.065],[r,.34,.065],.034,pn,.1);for(let o=0;o<12;o++){let a=ce*o/12;D([r,.34,o%2?.038:-.038],[r+Math.cos(a)*.294,.34+Math.sin(a)*.294,0],.004,pn,.14,.004,3)}for(let o of[-1,1]){let a=[r,.34,o*.044];D(a,[s<0?-.24:.39,.782,0],.019,n,.22),s<0&&D(a,[-.075,.3,.021*o],.014,n,.25),D(a,[r+s*.14,.668,0],.007,pn,.12)}}D([-.1,.3,0],[-.26,.885,0],.024,n,.25),D([-.26,.885,0],[-.28,.962,0],.018,pn,.23),D([-.114,.32,0],[.392,.762,0],.031,n,.25),D([-.187,.558,0],[.384,.807,0],.015,n,.24),D([.414,.709,0],[.344,1.033,0],.022,pn,.21),D([.345,1.028,-.216],[.345,1.028,.216],.015,pn,.23);for(let s of[-1,1]){D([.345,1.028,s*.193],[.197,1.065,s*.264],.024,8930353,.23),Jt([.27,1.03,s*.19],[.516,.545,s*.031],.15,.006,A0),v(-.285,.954,s*.03,.209,.048,.108,8011560,.19),v(.585,1.075,.157*s,.33,.024,.021,pn,.14),v(.585,.856,.122*s,.267,.016,.014,pi);for(let r=-2;r<=2;r++)D([.585+r*.06,.855,.122*s],[.585+r*.077,1.075,.157*s],.006,pn,.11);v(-.585,.737,.07*s,.454,.018,.02,pn,.23),D([-.72,.731,.069*s],[-.538,.34,.048*s],.009,pn,.18),v(.585+.153*s,1.075,0,.02,.024,.329,pn,.16);for(let r=-2;r<=2;r++)D([.585+.13*s,.855,r*.06],[.585+.154*s,1.075,r*.077],.006,pn,.11)}v(.585,.858,0,.262,.032,.249,pi),v(-.817,.692,0,.043,.061,.076,16721702,.7),El(-.091,.32,.073,.106,.012,pn,.21,13),D([-.536,.36,.059],[-.084,.42,.059],.015,n,.21),D([-.536,.303,.059],[-.084,.22,.059],.008,pi,.21),D([-.091,.32,.084],[-.033,.183,.084],.013,pn,.17),v(-.036,.179,.126,.054,.026,.118,pi),D([-.24,.331,.04],[-.281,.009,.192],.012,pn,.1),O(.451,.802,.04,.064,.083,pi),v(.513,.81,.04,.025,.056,.067,16770220,1.1)})}function Ds(i,e,t=1.58){E0(In(i,0,e),In(i,0,e+1),t),Ke(i,e,t,.46);for(let n=0;n<4;n++)v(i,.466,e-.175+n*.115,t,.062,.1,Ls,.07,5);for(let n=0;n<3;n++)v(i,.681+n*.106,e-.205,t,.086,.054,Ls,.05,5);for(let n of[-1,1]){let s=i+n*(t*.5-.155);v(s,.247,e+.148,.072,.494,.074,pi),v(s,.465,e-.156,.072,.93,.074,pi),v(s,.394,e,.09,.076,.43,pi)}}function R0(i,e){Ce(i,0,e,-.22,()=>{Ke(0,0,1.03,.59);for(let t of[-1,1])for(let n of[-1,1])v(t*.423,.36,n*.188,.056,.72,.052,pi);v(0,.69,0,1.06,.106,.534,Ls,0,5);for(let t=-1;t<=1;t++){let n=.469*t;v(n,.826,0,.046,.213,.54,Ls)}for(let t of[-1,1])for(let n=0;n<5;n++){let s=[9130619,11456730,14371454,1320001,16098631][n];v(t*.242,.922+n*.031,.196-.067*n,.388,.379,.027,s,.18),n||Le(t*.242,.925,.216,.375,.375,t>0?21:31,.69)}v(0,.76,.276,.973,.12,.029,Ls),Le(0,.526,.247,.688,.214,29,.85),Ue(0,.97,.4,16729780,.6,2.3)})}function ev(i){Ke(i,.939,.446,.424),O(i,.69,.939,.181,.094,13581352,.14,.181,12),O(i,.69+.051,.939,.181,.018,16609597,.2,.001,12),O(i,.69-.068,.939,.168,.063,pi,.13);for(let n of[-1,1]){for(let s of[-1,1])D([i+.141*n,.006,.939+.141*s],[i+.095*n,.639,.939+.095*s],.019,12822400,.12);v(i,.233,.939+n*.128,.264,.029,.022,Ls,.1),v(i+n*.128,.233,.939,.022,.029,.264,Ls,.1)}}function Lf(i,e,t=!1){let n=[7411238,1123660,1392714][e],s=e===1?-1:1;Ce(i,t?1.218:1.114,t?.154:.455,0,()=>{v(0,-.01,0,.496,.02,.324,5312791,.11);for(let r of[-.156,.156])v(0,.003,r,.495,.011,.012,11808279,.11);for(let r of[-1,1])v(r*.241,.003,0,.012,.011,.321,11808279,.11);O(0,.01,0,.071,.023,n,.16,.071,20),O(0,.075,0,.068,.116,n,.12,.142,24);for(let r of[0,1])O(0,.114+r*.017,0,.131+r*.011,.005,Pf,.18,.134+r*.011,24);for(let r=0;r<14;r++){let o=ce*r/14;C(.121*Math.sin(o),.097,.121*Math.cos(o),.006,.008,.006,16037993,.22,5,3)}C(0,.127,0,.138,.009,.138,e===1?13192723:12149281,.19,20);for(let r=0;r<3;r++){let o;for(let a=0;a<=14;a++){let c=ce*a/14+r*.37,l=.049+.016*r+.008*Math.sin(5*c+r),h=[-.018*s+l*Math.cos(c),.138+.003*Math.cos(3*c),l*Math.sin(c)];a&&D(o,h,.004,15115841,.23,.004,4),o=h}}for(let r of[-1,1])Ce((.028+r*.03)*s,.176,-.085,s*r*.41,()=>v(0,0,0,.066,.108,.009,1060387,.09));for(let r=0;r<=e;r++){let o=(r*.035-.084)*s,a=.031-r*.045;C(o,.142+r*.004,a,.045,.016,.04,11420195,.12),C(o,.152+r*.004,a,.038,.01,.035,14977121,.17)}C(.063*s,.148,.04,.041,.026,.056,16774090,.21,14),C(.063*s,.167,.05,.025,.011,.027,16745735,.39);for(let r=0;r<15;r++)v(.029*Math.sin(5*r),.146+.006*(r%3),.069+.021*Math.cos(7*r),.014,.012,.01,r%3?5019684:10077509,.23);if(t){di(0,.135,-.046,.708);return}v(.19,.017,.048,.049,.03,.021,Pf,.13);for(let r of[-1,1])D([.19+.009*r,.011,-.121],[.19+.011*r,.047,.149],.004,10439458,.09,.007);di(0,.137,0,.482+e*.023)})}function I0(){Ke(.622,.456,3.67,.38),v(.62,1.033,.382,3.706,.127,.519,Ls,.16,5),v(.62,.979,.646,3.72,.047,.037,14577966,.22),v(.62,.95,.587,3.42,.031,.046,16748329,1),Ue(.405,.884,.621,16739624,.77,2.67);for(let[i,e]of[-.674,.31,1.24].entries())ev(e),Lf(e,i);for(let i=0;i<2;i++){let e=-.238+i*.976;O(e,1.181,.315,.051,.156,2889492,.19,.057,7);for(let t=0;t<5;t++)D([e,1.195,.32],[e+.035*Math.cos(3*t),1.381+t*.007,.324+.025*Math.sin(t)],.006,Pf,.26);O(e+.106,1.177,.315,.039,.143,5645096,.14),O(e+.106,1.263,.315,.041,.031,16007715,.23,.022,8)}O(1.838,1.269,.398,.212,.32,9205120,.14,.207,15),O(1.838,1.417,.398,.223,.046,16767670,.21,.221,15);for(let i of[-1,1])v(1.838+i*.243,1.344,.404,.085,.045,.047,pi);di(1.838,1.428,.397)}var mi=14194247,gi=16770759,es=1906473,Df=1266772,Uf=13113666,Nf=[.867,1.301],L0;function Ff(i,e,t,n,s=1,r=gi){let o=[i,e+n,t];for(let a=1;a<=9;a++){let c=ve*a/9,l=[i+s*1.1*n*Math.sin(c),e+n*Math.cos(c),t];D(o,l,.008,r,.31,.008,6),C(...l,.008,.008,.008,r,.31,6,4),o=l}}function P0(i,e,t,n,s){O(i,e+.006,t,n*.57,.012,gi,.29,n*.57,18),O(i,e+.72*n,t,n*.586,1.3*n,gi,.3,n,20),O(i,e+1.32*n,t,n,.007,mi,.42,n,20),Ff(i+.8*n*s,e+.73*n,t,.41*n,s),C(i,e+1.3*n,t,n*.96,.004,n*.96,6894617,.22,18)}function tv(){v(-.41,1.65,-.762,1.18,1.369,.044,1650791,.59);for(let e of[-1,1])v(-.41+.578*e,1.65,-.726,.016,1.36,.02,mi,.65),v(-.41,1.65+.665*e,-.726,1.15,.018,.02,mi,.65);C(-.34,2.054,-.732,.169,.169,.021,16760917,1.02,28,18),C(-.285,2.094,-.707,.154,.154,.013,1650791,.59,28,18);for(let e=0;e<15;e++){let t=-.91+e%5*.212+.043*Math.cos(e*3),n=1.53+.226*Math.floor(e/5)+.129*Math.sin(e*9);if(Math.hypot(t+.34,n-2.054)<.211)continue;let s=.022+.011*Math.sin(e*5);for(let r of[-1,1])for(let[o,a]of[[s,0],[0,s*1.6]])D([t,n,-.707],[t+o*r,n+a*r,-.707],.009,16764536,.93,.001,5)}Ce(.31,1.021,-.108,-.25,()=>{C(0,.009,0,.18,.017,.155,Df,.39,22),O(0,.089,0,.066,.137,14042666,.29,.132,22),O(0,.15,0,.133,.014,gi,.38,.133,22),Ff(.109,.098,0,.046,1,14964520),C(0,.155,0,.13,.01,.13,7811607,.27,20),C(0,.166,-.008,.103,.081,.088,13479302,.22,18,11);for(let t of[-1,1])D([.059*t,.21,-.016],[.083*t,.261,-.028],.034,13479302,.28,.004,9),C(.051*t,.169,.079,.028,.022,.026,13479302,.31),C(.06*t,.184,.064,.013,.007,.007,15826537,.45),D([.017*t,.206,.074],[.032*t,.201,.074],.0036,es,.19),D([.032*t,.201,.074],[.047*t,.206,.066],.0036,es,.19);C(0,.19,.079,.009,.005,.005,7939359,.22),di(-.054,.216,-.063,.201)})}function nv(){Ce(2.365,1.022,-.137,0,()=>{v(0,.021,0,1.094,.039,.431,Df,.26),v(0,.037,.215,1.091,.014,.015,mi,.55);for(let i of[-1,1]){for(let e of[-1,1])O(i*.532,.209,e*.191,.011,.381,mi,.43);v(i*.532,.401,0,.024,.022,.43,mi,.45)}v(0,.407,0,1.101,.029,.439,Df,.31),v(0,.384,.181,1.051,.018,.035,16757601,1.15);for(let i of[-1,0,1])Ce(i*.347,.058,0,0,()=>{if(C(0,0,0,.159,.02,.147,gi,.27,20),i){let e=i<0?11417625:5803829;for(let t=0;t<5;t++)v(0,.036+.029*t,0,.183,.029,.176,t%2?e:gi,.32);for(let t of[-1,0,1])C(.052*t,.187,0,.042,.029,.053,gi,.39),C(.052*t,.222,0,.03,.039,.031,i<0?Uf:7550018,.44);C(.027,.259,0,.046,.009,.017,4820279,.4)}else{O(0,.084,0,.113,.131,16757827,.37,.086,20),C(0,.151,0,.09,.016,.091,9842964,.32,20);for(let e=0;e<3;e++)C(0,.161+e*.017,0,.048-.009*e,.021,.045-.009*e,gi,.41);C(.025,.221,0,.031,.03,.03,Uf,.47),D([.025,.244,0],[.011,.298,-.016],.003,3547417)}})})}function D0(){tv(),nv(),L0=Tt.length,We("espresso",1.084,1.268,.159,5.21),v(1.083,1.268,-.449,.964,.463,.32,8267056,.29),v(1.083,1.217,-.283,.94,.284,.038,3416116,.14),v(1.083,1.461,-.261,.99,.183,.592,11676713,.31);for(let i of[1.379,1.542])v(1.083,i,-.248,.996,.026,.595,mi,.44);v(1.083,1.061,-.117,.973,.074,.412,es,.23);for(let i=0;i<24;i++)v(.632+.039*i,1.097,-.116,.02,.003,.381,11375504,.23);v(1.083,1.076,.086,.971,.015,.009,mi,.52);for(let i of[-1,1]){let e=Nf[i<0?0:1];O(e,1.34,-.092,.089,.066,14062153,.52,.097,16),O(e,1.305,-.092,.079,.039,es,.27,.087,16),O(e,1.274,-.092,.019,.041,12092777,.44),D([e,1.314,-.029],[e+i*.144,1.322,.088],.014,mi,.42),D([e+i*.052,1.317,.012],[e+i*.154,1.322,.097],.019,es,.27,.026),P0(e,1.098,-.092,.066,i);for(let n=0;n<2;n++){P0(e,1.554+n*.061,-.254,.061,i);let s=e+n*.084-.04;D([s,1.465,.031],[s,1.465,.063],.027,es,.23,.026,12),C(s,1.465,.061,.017,.017,.008,n?16755494:6488063,n?.94:.73)}let t=1.083+i*.402;D([t,1.457,.024],[t,1.457,.073],.059,es,.19,.051,15),v(t,1.457,.074,.014,.065,.007,mi,.54)}C(1.083,1.46,.042,.081,.081,.018,mi,.43,18,12),C(1.083,1.46,.061,.065,.065,.009,gi,.37,18,12);for(let i=-4;i<5;i++)C(1.083+.052*Math.sin(i*.49),1.46+.052*Math.cos(i*.49),.069,.005,.005,.003,es,.2);D([1.083,1.46,.072],[1.055,1.502,.072],.006,Uf,.3,.002),C(1.083,1.46,.072,.01,.01,.005,es),O(1.717,1.12,-.08,.099,.192,6915993,.35,.078,18),C(1.717,1.214,-.08,.078,.01,.076,gi,.35,16),Ff(1.796,1.125,-.08,.043,1,12826286),D([1.553,1.398,-.211],[1.704,1.34,-.072],.012,gi,.3),D([1.704,1.34,-.072],[1.717,1.179,-.08],.013,11704982,.31),di(1.718,1.225,-.08,.653,!0)}function U0(i,e){let t=new Oe,n=new Oe,s=new Oe;t.position.set(-3.5,0,10),t.rotation.y=ve/2,i.add(t),t.add(n,s),n.position.y=1.263;for(let r of Nf)D([r,0,-.092],[r,-.087,-.092],.009,13265185,.4,.006,7),C(r,-.077,-.092,.042,.009,.044,16757067,.46,13);re(n,e);for(let r of Nf)C(r-.04,1.465,.066,.022,.022,.009,3473260,1.21);return re(s,e),r=>{let o=(r.ctx?.currentTime||0)-(r.zones[L0]?.struck??-99);return s.visible=o>=0&&o<5.11,n.visible=o>.61&&o<5.19,n.visible&&(n.scale.y=Math.min(1,(o-.61)*7,(5.19-o)*8)),Math.max(0,Math.min(1,(o-5.42)*3,(7.74-o)*1.3))}}var Dt=1381160,ns=12616515,ts=8864045,ti=14072479,N0=4712447,Al=16729989;function F0(i,e,t){O(i,(2.55+e)/2,t,.011,2.55-e,Dt),O(i,e+.062,t,.141,.126,8668712,.24,.054),O(i,e,t,.14,.02,16756034,1.14),C(i,e-.025,t,.07,.063,.07,16768921,1.18),ht(i,e-.05,t,16756048,.77,.42),Ue(i,e-.12,t,16749636,.92,1.87)}function iv(i){v(.92,1.46,-.887,4.2,2.15,.04,8405300,.25,5);for(let e=0;e<17;e++)v(-1.13+e*.25,1.51,-.844,.034,2.1,.04,12023107,.22);v(-.41,1.62,-.798,1.18,1.34,.054,3589838,.61,1),v(.9,.826,-.34,4.2,.382,.749,ts,.17,5),v(.9,.982,-.313,4.22,.077,.869,13535049,.27,5),v(.91,.912,.073,4.19,.039,.05,N0,.78);for(let e of[-.86,.37,2.51])F0(e,2.095,-.19);for(let e of[.693,1.36])v(e,1.819,-.769,.639,.89,.069,ns,.35),Le(e,1.819,-.73,.582,.835,e<1?48:25,.87);if(i)D0();else{v(1.085,1.209,-.398,.894,.377,.344,10695216,.19),v(1.085,1.379,-.329,.937,.144,.488,13869423,.29),v(1.085,1.063,-.184,.931,.08,.27,Dt);for(let e of[.878,1.292]){O(e,1.279,-.172,.069,.08,Dt),v(e+.08,1.259,-.091,.185,.023,.045,Dt),O(e,1.15,-.133,.064,.094,ti,.32,.08);for(let t=0;t<3;t++)v(e-.09+.079*t,1.391,-.08,.041,.04,.02,t?Dt:16732199,t?0:1.1);for(let t=0;t<2;t++)O(e,1.49+t*.06,-.32,.068,.083,ti,.38,.081)}}for(let e=0;e<2;e++){let t=1.145+e*.536;v(2.3,t,-.599,1.247,.057,.372,ts,.25,5),v(2.3,t-.036,-.52,1.16,.021,.053,16756816,.95);for(let n=0;n<4;n++){let s=1.884+n*.275,r=$(.205,.319);O(s,t+.028+r/2,-.579,.099,r,tt([4531767,9319464,1336695]),.21),O(s,t+.039+r,-.579,.108,.046,ns,.51),Le(s,t+.045+r/2,-.475,.128,.101,52+(n+e)%4,.79)}}i||Le(-.416,1.607,-.354,.88,.88,0,.88)}function sv(i){v(.87,1.62,-.835,4.28,1.79,.086,i?2381427:16361840,.51,3),v(.87,1.182,-.371,4.16,.132,.79,ts,.24);let e=(t,n)=>{v(t,1.816,-.555,n,.09,.62,ts,.23),v(t,1.766,-.505,n-.08,.02,.154,16764534,1.3)};if(i){e(-.785,.924),e(2.23,1.457);for(let t of[-.65,2.046])F0(t,2.068,-.242);for(let t=0;t<8;t++){let n=t<3?-.995+t*.216:1.655+(t-3)*.24,s=.15+.037*(t%3);O(n,1.861+s*.5,-.469,.088,s,[2718579,7483433,14846774][t%3],.51),O(n,1.872+s,-.469,.094,.039,ns,.55);for(let r=0;r<3;r++)v(n,1.888+s*.5-r*.025,-.378,r?.041:.085,.012,.003,ti,.74)}v(.657,2.136,-.739,1.93,.045,.05,ns,.46);for(let t=0;t<6;t++){let n=.759+.127*t;v(n,2.063-.015*(t%3),-.728,.101,.151+.033*(t%3),.015,ti,.41),Le(n,2.066-.015*(t%3),-.714,.092,.121,30,.89),v(n,2.129,-.704,.018,.062,.026,Dt,.14)}Lf(1.052,0,!0),Ue(1.039,1.772,.32,16757340,.292,1.75),v(.84,1.122,.323,4.19,.018,.029,ns,.5);for(let t of[-.383,1.711]){O(t,1.312,.126,.075,.228,Dt,.32,.079,14),O(t,1.411,.126,.081,.019,ns,.58,.081,14);for(let n=0;n<9;n++)D([t,1.208,.126],[t+.083*Math.cos(n*2.51),1.55+n*.008,.126+.078*Math.sin(n*2.51)],.005,ti,.39,.009)}}else e(.87,4.23);for(let t=0;t<9;t++){let n=-.943+t*.4-(i&&t===8?.05:0);if(!(i&&t>=2&&t<=5))if(t<3||t>6)for(let s=0;s<t%3+3;s++)O(n,1.305+s*.052,-.26,.079,.118,ti,.38,.167,10),O(n,1.363+s*.052,-.26,.173,.018,3941696,.16,.173,10);else for(let s=0;s<2;s++){let r=n+.172*s,o=$(.16,.298);O(r,1.25+o*.5,-.392,.068,o,4005925,.11,.064),O(r,1.267+o,-.392,.064,.054,4923673,.21,.03),O(r,1.337+o,-.392,.031,.09,s?15479844:2235948,.31),Le(r,1.238+o*.5,-.321,.109,.132,40+(t+s)%4,.84)}}}function rv(){for(let i=0;i<3;i++){let e=-.598+1.054*i,t=[Al,N0,16755761][i];Ce(e,0,0,(1-i)*.082,()=>{v(0,1.341,-.523,.976,1.969,.509,Dt,.19);for(let n of[-1,1])v(n*.46,1.511,-.418,.057,1.622,.595,4794738,.26),v(n*.462,1.511,-.113,.028,1.621,.019,t,.87);v(0,2.135,-.282,.905,.282,.335,t,.28),Le(0,2.141,-.109,.868,.219,-2,1,t,10.25+i),We("arcade",0,1.963,.143,7.525,i),v(0,1.639,-.265,.856,.65,.004,6505092,.37),v(0,1.639,-.263,.824,.611,.003,1052195,.07);for(let n of[-1,1]){for(let s=0;s<6;s++)v(n*(.177+.033*s),1.963,-.217,.015,.038,.099,1183010,.04);v(n*.317,1.274,-.257,.193,.017,.02,t,.66)}Le(0,1.636,-.261,.797,.586,-2,1,t,10+i),ht(0,1.64,-.148,t,1.08,.22),v(0,1.147,-.23,.939,.143,.657,4403558,.33),v(0,1.149,.107,.928,.04,.009,t,1),v(0,1.219,-.072,.858,.009,.286,1381939,.29);for(let n=0;n<3;n++)v(-.094+n*.034,1.225,-.022,.02,.004,.063,t,.79);O(-.245,1.23,-.029,.08,.019,1577764,.29,.073,14),O(-.245,1.24,-.029,.065,.008,t,.61,.065,14),O(-.245,1.247,-.029,.053,.01,Dt,.21),O(-.245,1.263,-.029,.015,.103,10528705,.42),C(-.245,1.324,-.029,.046,.046,.046,16726338,.79),C(-.259,1.344,.006,.011,.009,.01,ti,1.1,7,4);for(let n=0;n<3;n++){let s=.075+n*.111,r=n===1?-.054:-.013;O(s,1.228,r,.051,.013,6308463,.54),C(s,1.236,r,.04,.023,.04,n===1?16724581:t,.84,10,4)}for(let n of[-1,1])for(let s=0;s<2;s++)O(.394*n,1.225,.033-.209*s,.013,.009,9800620,.59);v(-.155,.957,-.061,.281,.101,.02,Dt);for(let n=0;n<3;n++)v(-.155,.929+n*.027,-.047,.246,.009,.011,7955095,.34);v(0,.897,-.23,.851,.324,.315,2366019,.19),v(.135,.946,-.068,.094,.108,.037,16734516,.72),v(.135,.946,-.044,.018,.079,.018,Dt)})}Le(2.516,1.589,-.513,.719,1.198,49,.99)}function ov(){v(.874,1.52,-.822,4.206,2.101,.087,3939888,.411);for(let t=0;t<23;t++)v(-1.09+t*.15,1.55,-.702,.075,1.786,.096,ts,.36,5);v(.576,.747,-.051,3.47,.087,.626,ts,.41,5),v(.576,.791,.248,3.47,.022,.034,16695925,.877);for(let t of[-.909,1.985]){v(t,1.418,-.118,.445,1.239,.493,ts,.34,5),v(t,1.418,.134,.396,1.191,.022,Dt,.32);for(let n of[-.169,.169])for(let s of[-.556,.556])v(t+n,1.418+s,.157,.022,.022,.021,ns,.59);for(let[n,s]of[[1.128,.367],[1.542,.367],[1.857,.198]])Le(t,n,.159,s,s,-2,1,ti,14.43);v(t,.892,.154,.213,.039,.011,13793859,.573),v(t,.892,.164,.19,.021,.011,Dt);for(let n=-2;n<=2;n++)v(t+.034*n,.892,.173,.007,.02,.009,ns,.43);Ue(t,2.104,.128,16750654,.47,1.63)}for(let t=0;t<2;t++){let n=.857+t*.594;v(1.143,n,-.242,1.175,.053,.741,ts,.47,5),v(1.143,n,.135,1.176,.014,.023,Al,.925);for(let s=0;s<2;s++){let r=.858+s*.566;v(r,n+.292,-.141,.521,.528,.066,Dt),Le(r,n+.292,-.101,.51,.507,[[31,20],[23,21]][t][s],.875)}}v(1.143,2.181,-.13,1.178,.304,.319,Dt,.18),Le(1.143,2.181,.037,1.117,.245,-2,1,Al,14),v(-.058,1.757,-.189,1.184,1.178,.26,13793859,.43,5),Le(-.058,1.757,-.052,1.139,1.131,-2,1,Al,13),C(-.058,1.757,-.024,.039,.039,.049,ns,.65),C(.414,2.204,-.018,.091,.091,.099,Dt,.26),C(.414,2.204,.043,.062,.062,.067,16695925,.63),D([.414,2.204,.073],[.359,1.753,.073],.019,ti,.69),D([.359,1.753,.073],[.241,1.618,.053],.019,ti,.69),D([.26,1.641,.053],[.198,1.588,.04],.037,13793859,.86,.037,6),D([.205,1.592,.052],[.205,1.592,-.049],.01,Dt,.47),v(-.058,.979,-.015,1.183,.358,.313,Dt,.18),v(-.058,.967,.15,1.143,.286,.021,7558490,.52),Le(-.148,.988,.17,.719,.198,-2,1,16695925,14.3);for(let t of[-.574,.291,.433])C(t,.981,.183,.062,.062,.055,Dt,.31),C(t,.981,.218,.053,.053,.044,ti,.559),v(t,1.006,.261,.008,.035,.008,Dt);for(let t=0;t<3;t++){let n=-.953+t*1.046;v(n+.474,.445,.192,1.038,.491,.043,Dt);for(let s=0;s<18;s++){let r=tt([15222095,10001358,2651034,4666962,13669210,3630727]);v(n+s*.054,.433,.224,.048,$(.324,.412),.041,r,.52),v(n+s*.054,$(.446,.527),.249,.038,.015,.014,ti,.413)}v(n+.474,.223,.244,1.03,.033,.065,ts,.47)}}function O0(i,e,t){en(8247+101*i+e,()=>{for(let n of[-1.212,3.006])v(n,1.561,-.419,.117,2.21,.969,Dt,.1);switch(v(.91,2.461,-.363,4.134,.133,.991,Dt,.08),i){case 0:sv(t);break;case 1:iv(e);break;case 2:ov();break;case 4:w0();break;case 5:rv()}})}function B0(i,e,t,n){let r=.06760000000000001;e=Math.max(-31.275,Math.min(31.28,e)),t=Math.max(-28.17,Math.min(27.31,t));for(let[o,a,c,l]of n){let h=Math.max(0,a-i.z,i.z-l);if(h>=.26||e<o-.26||e>c+.26)continue;let d=Math.sqrt(r-h*h);i.x<=o?e=Math.min(e,o-d):i.x>=c&&(e=Math.max(e,c+d))}for(let[o,a,c,l]of n){let h=Math.max(0,o-e,e-c);if(h>=.26||t<a-.26||t>l+.26)continue;let d=Math.sqrt(r-h*h);i.z<=a?t=Math.min(t,a-d):i.z>=l&&(t=Math.max(t,l+d))}i.x=e,i.z=t}function Of(i,e){return Math.min(Math.abs(i-21*Math.round(i/21)),Math.abs(e+4-21*Math.round((e+4)/21)))}var da=[[-.59,12.43,0],[-1.34,-3.273,1],[-1.39,-14.992,2],[-10.57,16.382,2],[11.48,17.312,0],[-12.192,-4.416,1],[10.876,-3.428,1],[-20.21,7.62,2],[21.19,6.451,1],[-21.412,-12.41,0],[20.391,-14.662,2],[-11.07,-26.372,2],[11.07,-26.372,1]];function pa(i,e){let t=.56*Math.sin(i*2.37+e*1.86)+.32*Math.sin(e*4.13-i*1.12)+.23*Math.cos(i*3.71-e*.72);return Math.min(1,Math.max(0,(t-.219)*1.48))}function fo(i,e){return da.some(([t,n])=>(i-t)**2+(e-n)**2<.47**2)?"iron":i<-24.41?"tile":i>24.47?"wood":e>20.35?"stone":e<-24.83||Of(i,e)>2.18?"tile":pa(i,e)>0?"puddle":"street"}function z0(i,e,t,n,s){let r=1/(Math.abs(t)<1e-6?1e-6:t),o=1/(Math.abs(n)<1e-6?1e-6:n);for(let[a,c,l,h]of s){let d=(a+.06-i)*r,f=(l-.06-i)*r,p=(c+.06-e)*o,g=(h-.06-e)*o;if(Math.max(0,Math.min(d,f),Math.min(p,g))<Math.min(1,Math.max(d,f),Math.max(p,g)))return!0}return!1}var Gn=i=>{let e=Math.min(1,Math.max(0,i));return e*e*(3-2*e)};function Rl(i){return .795+.179*Math.sin(.153*i+.41)+.092*Math.sin(.309*i-1.1)+.044*Math.cos(.711*i)}function Cl(i){return Gn((i-19.34)/3.53)}function Bf(i,e){return Gn((-23.696-i)/3.316)*Gn((e+28.32)/1.478)*Gn((21.13-e)/1.99)}var ma=1.813,Ii=2.763,Il=`float fabric(vec2 p){
  vec2 q=vec2(abs(p.x),abs(p.y-10.));
  return smoothstep(${ma-.025},${ma+.025},q.x)*(1.-smoothstep(3.54,3.61,q.x))*(1.-smoothstep(${Ii-.025},${Ii+.025},q.y));
}
// The two piers share a canopy footprint. The audio uses a softer falloff at its lip.
float pierRoof(vec2 p){
  return smoothstep(26.84,26.94,p.x)*(1.-smoothstep(28.41,28.52,p.x))*(1.-smoothstep(7.03,7.135,abs(abs(p.y+4.)-10.5)));
}`;function zf(i,e){let t=Math.abs(i);return Gn((t-ma+.18)/.38)*Gn((3.72-t)/.23)*Gn((Ii+.14-Math.abs(e-10))/.38)}function k0(i,e){if(i<-24.2)return .87*Bf(i,e);if(i>24.42)return Gn((28.538-i)/1.511)*Gn((7.12-Math.abs(Math.abs(e+4)-10.5))/.81);let t=Of(i,e),n=Math.max(zf(i,e),Gn((t-1.82)/1.376)),s=Gn((e-24.48)/2.653)*Gn((Math.abs(i)-3.76)/3);return(1-Cl(e))*n+Cl(e)*(.14+.49*s)}function Pl(i,e){let t=i-[0,.42,.17][e];return Gn((Math.sin(1.34*t+.51*Math.sin(.47*t))+.21*Math.sin(2.45*t+.6)-.27)*1.31)}var Hn=3.5-ma,kf=2824747,V0=11692605,G0=[];function H0(i){let e=i?864329:8130856,t=i?1542295:14564132,n=i?5174783:16755525,s=Ii/9,r=o=>[2.683-.067*o-.197*o*o,.541+(Hn-.541)*o];for(let o=0;o<18;o++){let a=o*s-Ii,c=o%2?e:t;for(let h=0;h<4;h++){let d=r(h/4),f=r((h+1)/4);Ge([a,...d],[a+s,...d],[a+s,...f],[a,...f],c,.32,5)}let l=h=>[a+s*h,2.328-.071*Math.sin(ve*h),Hn+.011];for(let h=0;h<5;h++){let d=l(h/5),f=l((h+1)/5);Ge([d[0],2.42,Hn],[f[0],2.42,Hn],f,d,c,.36),D(d,f,.006,16765076,.54,.006,4)}if(o%2===0){let h=a+s*.5;C(h,2.343,Hn+.018,.021,.021,.006,16768938,.62,6,4)}}v(0,2.415,Hn-.012,2*Ii+.012,.039,.046,kf,.23),v(0,2.421,Hn+.014,2*Ii,.012,.011,n,.84),v(0,2.381,Hn-.056,2*Ii,.013,.027,n,.9);for(let o of[-1,0,1]){let a=o*(Ii-.039);if(D([a,2.63,.561],[a,2.394,Hn],.018,kf,.22),o){v(a,2.944,.391,.101,.153,.09,kf,.26),D([a,2.953,.413],[a,2.421,Hn],.008,6307381,.17),C(a,2.421,Hn,.033,.033,.033,V0,.4);for(let c=0;c<4;c++){let l=r(c/4),h=r((c+1)/4),d=[a,2.536-.054*c,l[1]],f=[a,2.482-.054*c,h[1]];Ge([a,...l],[a,...h],f,d,e,.37,5),D(d,f,.009,16765076,.57,.009,5)}}}Ue(0,2.266,Hn-.12,n,.32,2.33),We("awning",0,2.408,1.122,4.38);for(let o of[-7.5,.5,7.5]){let a=o*s,c=Hn+.038,l=2.201;D([a,l+.082,c-.021],[a,l+.019,c],.04,V0,.49,.018,9),D([a,l+.023,c],[a,l+.012,c],.025,16764282,.48,.025,9),G0.push(Tt.length),We("drip",a,l,c,4.67)}}function W0(i,e,t){let n=G0.map((s,r)=>{let[,o,a,c]=Tt[s],l=new Oe,h=new Oe;l.position.set(o,a,c),h.position.set(o,0,c),i.add(l,h);let d=o<0?7132414:16760197;C(0,0,0,.013,.016,.013,d,.78,9,7,6.25),D([0,.006,0],[0,.036,0],.012,d,.62,.001,8,6.25),re(l,e);for(let f=0;f<7;f++){let p=.109+.046*Math.sin(f*1.63),g=f*ce/7+r;C(Math.sin(g)*p,.079+.052*Math.cos(2.23*f),Math.cos(g)*p,.009,.014,.009,d,1.08,6,4)}return re(h,e),t[r].set(o,c,-99),{id:s,drop:l,spray:h,y:a,fall:Math.sqrt(2*a/9.81)}});return s=>{for(let r=0;r<n.length;r++){let{id:o,drop:a,spray:c,y:l,fall:h}=n[r],d=s.zones[o],f=d&&d.serial?s.ctx.currentTime-d.struck:-99;if(t[r].z=f,a.visible=f<0&&f>-h-.34,c.visible=f>=0&&f<.292,a.visible){let p=Math.max(f+h,0),g=Math.min(1,1+(f+h)*2.94);a.position.y=l-4.905*p*p,a.scale.set(g,g*(.67+2.5*p),g)}if(c.visible){let p=f/.292;c.scale.set(.04+p,4*p*(1-p),.04+p)}}}}var Hf=["Neko cola","Wave soda","Green tea","Yuzu fizz","Peach soda","Moon coffee"],av=[15675976,40940,2462575,16751891,16089252,5321579],Us="#fff2cd",ga="#251d3c",Vf="#ffb63d",Gf="#287657",xa=11979746;function X0(){let i=document.createElement("canvas");i.width=1152,i.height=432;let e=i.getContext("2d"),t=(a,c,l,h)=>{e.fillStyle=h,e.beginPath(),e.arc(a,c,l,0,7),e.fill()},n=(a,c)=>{e.fillStyle=a,e.fill(new Path2D(c))},s=(a,c,l,h,d,f)=>{e.textAlign="center",e.font="900 "+h+"px Arial,sans-serif",e.fillStyle=f,e.fillText(a,c,l,d)},r=(a,c,l,h)=>{e.save(),e.translate(a,c),e.rotate(l),n(h,"M0 0 Q-32 -25 1 -56 Q20 -31 0 0"),n("#bdd661","M0 0L-3 -36L4 -9Z"),e.restore()};for(let a=0;a<6;a++){let c="#"+av[a].toString(16).padStart(6,"0");e.save(),e.translate(a%3*384,Math.floor(a/3)*216),e.fillStyle=c,e.fillRect(0,0,384,216),e.fillStyle=Us;for(let h of[6,12,201,207])e.fillRect(0,h,384,2);e.globalAlpha=.4;for(let h=0;h<61;h++)t(h*139%384,19+h*73%179,h%4+1,Us);e.globalAlpha=1;for(let h=0;h<13;h++)e.fillRect(41,32+h*11,42+h*11%19,3);for(let h=0;h<22;h++)e.fillRect(289+h*3,117,1+h%2,51);if(e.translate(192,0),t(0,75,49,Us),a)if(a===1)t(15,57,17,"#fd6442"),n("#1753c4","M-56 99 Q-27 91 -31 63 Q-26 38 2 52 Q-21 82 12 86 Q45 92 55 68 Q43 121 -4 118 Q-26 117 -56 99"),n("#59e8fa","M-56 99 Q-26 89 -19 62 Q-20 113 47 92 Q-4 134 -56 99");else if(a===2)r(0,95,-.94,Gf),r(-1,96,.55,"#24815d"),r(-1,107,1.17,"#68a446");else if(a===3){t(0,78,36,"#ff7510");for(let h=0;h<8;h++){let d=h*Math.PI/4;e.beginPath(),e.moveTo(0,78),e.lineTo(37*Math.sin(d),78+37*Math.cos(d)),e.strokeStyle=Us,e.lineWidth=3,e.stroke()}r(-3,47,1.19,Gf)}else a===4?(r(1,63,-.84,Gf),r(0,63,.86,"#74be64"),n("#fc4473","M0 110 Q-54 87 -34 61 Q-19 44 0 61 Q24 40 37 67 Q42 91 0 110"),t(-22,70,7,"#ffae92")):(t(0,75,43,ga),t(-4,72,32,Vf),t(7,61,28,ga),n(Us,"M7 47L12 59L25 59L16 67L20 81L7 74L-6 81L-2 67L-11 59L2 59Z"));else{n(Vf,"M-35 75L-32 32L-11 47H11L32 32L35 75Z"),n("#ff7586","M-28 62L-27 43L-14 57H14L27 43L28 62Z"),t(0,78,36,Vf);for(let h of[-1,1])t(h*10,91,12,Us),t(h*15,76,4.5,ga),t(h*25,85,4,"#ff696d");t(0,86,4,ga),n("#c45728","M-14 48L-10 60L-6 48L0 65L6 48L10 60L14 48Q0 38 -14 48")}let l=["NEKO","WAVE","TEA","YUZU","PEACH","MOON"][a];s(l,1,164,40,114,ga),s(l,0,160,40,114,Us),s(["C O L A","S O D A","G R E E N","F I Z Z","S O D A","C O F F E E"][a],0,188,17,97,Us),e.restore()}let o=new Yi(i);return o.flipY=!1,o.anisotropy=4,o}function Wf(i,e=!1){let n=i===5?.059:.072;y0(.047,n*2,i);for(let r of[-1,1])D([0,n*r,0],[0,r*(n+.011),0],.047,xa,.49,.04,16),O(0,r*(n+.011),0,.042,.005,15726591,.69,.042,16),Ri(0,r*(n+.013),0,.04,xa,.42,16);let s=n+.014;C(0,s-.002,0,.042,.004,.042,xa,.45,16,4),e?(C(0,s+.002,-.017,.014,.002,.012,4543343,.28),C(0,s+.003,-.017,.012,.002,.01,1450297,.27)):v(0,s+.002,.007,.016,.003,.029,xa,.61)}function q0(){C(0,0,.009,.011,.0025,.019,15855603,.71,14,4),C(0,.002,.015,.006,.0014,.008,4675439,.29),C(0,.003,0,.004,.0019,.004,xa,.49)}var Pn=1053737,Mr=5726599,Ll=5828095,Y0=16745300,Dl=15268863,j0=[],qf=i=>(i-2.5)*.153,J0=i=>1.112+.283*i,$0=(i,e,t)=>(i+2*e+(t?0:1))%6;function K0(i,e){let t=e===14361403;Ce(i,0,.613,0,()=>{Ke(0,0,1.07,.74);let[n,,s]=In(0,0,.462),[r,,o]=In(0,0,1.462);j0.push({cx:n,cz:s,s:r-n,c:o-s,id:Tt.length,red:t}),We("vending",0,.721,.439,4.8,t?1:0),v(0,1.023,0,1.142,1.94,.726,e,.16),v(0,1.493,.364,1.043,.942,.059,Pn,.11),v(0,1.493,.397,.963,.871,.012,t?9485785:6989549,.534),v(0,1.976,.03,1.168,.043,.759,e,.34),v(0,.064,0,1.079,.126,.625,Pn);for(let a of[-1,1])v(a*.502,1.494,.433,.037,.93,.118,Mr,.32),v(a*.481,1.484,.452,.008,.864,.061,Ll,.86),v(a*.546,1.015,.367,.011,1.834,.013,Pn),Ce(a*.574,1.39,0,a*Math.PI/2,()=>{Le(0,0,0,.454,.435,a>0?56:57,.56),v(0,-.83,0,.546,.22,.015,Pn),Le(0,-.83,.009,.501,.181,45,.43),v(.251,.012,0,.02,1.102,.018,t?16767858:1881854,.47)});for(let a=0;a<3;a++){let c=J0(a),l=a?Ll:Y0;v(0,c,.449,.965,.069,.122,Pn,.13),v(0,c+.033,.453,.966,.009,.124,Dl,.57),v(0,c+.253,.416,.957,.01,.03,a?Dl:16763249,1.03);for(let h=0;h<6;h++){let d=$0(h,a,t),f=qf(h);Ce(f,c+(d===5?.109:.122),.462,0,()=>Wf(d)),v(f,c,.51,.124,.047,.013,Mr,.43),v(f,c,.517,.116,.039,.011,Pn,.22),v(f,c,.523,.081,.019,.009,l,.889),v(f+.052,c,.525,.008,.01,.005,13107045,.97)}}v(-.152,.782,.372,.657,.3,.025,Pn,.14),Le(-.153,.781,.387,.621,.264,46,.94),v(.332,.779,.377,.245,.405,.078,Pn,.19),v(.332,.912,.419,.204,.067,.017,Mr,.31),v(.332,.912,.43,.172,.053,.013,Pn,.25);for(let a=0;a<3;a++){let c=.293+a*.043;for(let l of[-1,1])v(c+l*.014,.912,.439,.005,.035,.004,9240526,1),v(c,.912+l*.017,.439,.027,.004,.004,9240526,1)}for(let a of[.287,.387])D([a,.801,.412],[a,.801,.443],.043,Mr,.54,.043,14),C(a,.801,.443,.039,.039,.006,a<.3?16736820:Dl,.47);v(.387,.801,.452,.008,.057,.008,Pn),D([.287,.802,.449],[.254,.773,.478],.011,Y0,.71),v(.332,.672,.424,.174,.052,.02,Mr,.32),v(.332,.672,.435,.15,.023,.007,Pn);for(let a=0;a<5;a++)v(-.16,.565+a*.011,.369,.518,.005,.011,Pn);v(0,.362,.366,.856,.289,.015,Pn,.08),v(0,.378,.379,.731,.19,.009,460826);for(let a of[-1,1])v(a*.415,.362,.432,.039,.258,.122,Mr,.31),v(0,.362+a*.123,.429,.865,.036,.144,Mr,.27);v(0,.455,.492,.757,.012,.013,Ll,.83),v(0,.281,.491,.809,.056,.017,Pn,.21),Ue(0,1.34,.615,6933247,1.04,3.1),ht(0,1.55,.58,Ll,1.54,.13)})}function Z0(i){for(let e of j0){let t=i.x-e.cx,n=i.z-e.cz,s=t*e.s+n*e.c;if(s<.05||s>1.84||Math.abs(t*e.c-n*e.s)>1.416)continue;let r=Math.sin(i.yaw),o=Math.cos(i.yaw),a=r*e.s+o*e.c;if(a<.39)continue;let c=s/a,l=(t-c*r)*e.c-(n-c*o)*e.s,h=i.y+c*Math.tan(i.pitch);if(Math.abs(l)>.479||h<1.065||h>1.947||c>2.01)continue;let d=Math.min(5,Math.max(0,Math.round(l/.153+2.5))),f=Math.min(2,Math.max(0,Math.round((h-1.217)/.283)));return{m:e,i:d,j:f,kind:$0(d,f,e.red)}}}function va(i){return i=Math.max(0,Math.min(1,i)),i*i*(3-2*i)}var Xf=i=>i.ctx?.currentTime??performance.now()*.001;function Q0(i,e){let t=new Oe,n=new Oe,s=new Oe,r=new Oe;i.add(t,n);for(let f of[-1,1])v(f*.065,0,0,.007,.053,.01,16772715,1.16),v(0,f*.025,0,.13,.005,.01,16772715,1.16);v(0,0,.004,.083,.021,.008,16775627,1.17),re(t,e);let o=Hf.map((f,p)=>(Wf(p,!0),re(n,e)));q0(),re(s,e),n.add(s,r);for(let f=0;f<18;f++){let p=.0015+.001*Math.sin(f*5);C(0,0,0,p,p*1.41,p,Dl,.88,6,4),re(r,e)}let a=new V,c=new Jn,l=new Jn,h=new $n;return{count:0,age:99,show:!1,option(f){return this.hover=this.age>3.88&&Z0(f),this.hover?"Take "+Hf[this.hover.kind]:""},use(f,p){let g=this.age>3.88&&Z0(f);return g?(this.order=g,this.started=Xf(p),this.age=0,this.count++,p.ctx&&p.vend(g.m.id,g.kind,this.started+.013),!0):!1},update(f,p){let g=this.age=this.order?Xf(p)-this.started:99,x=g<1.02?this.order:this.hover;if(t.visible=!!x,x){let{m:P,i:k,j:N}=x;t.position.set(P.cx+P.c*qf(k)+.074*P.s,J0(N),P.cz-P.s*qf(k)+.074*P.c),t.rotation.y=Math.atan2(P.s,P.c),t.scale.setScalar(1+.052*Math.sin(Xf(p)*7)),g<1.02&&(t.visible=Math.sin(22*g)>-.35)}if(n.visible=this.show=g>=.5&&g<3.67,!this.show)return;let{m,kind:u}=this.order;o.forEach((P,k)=>P.visible=k===u);let _=u===5?.075:.088;s.position.y=_+.002,s.rotation.x=-1.21*(va((g-1.86)/.108)-.82*va((g-1.969)/.163));let y=va((g-1.01)/.685),M=va((g-.88)/.61),A=va((g-3.014)/.64),w=Math.max(0,g-.5),R=Math.max(0,.1-4.905*w*w,.012-4.905*(w-.193)**2),L=.007+.23*M;n.position.set(m.cx+L*m.s,.327+R,m.cz+L*m.c);let S=innerWidth<innerHeight;c.setFromEuler(h.set(f.pitch,f.yaw,0,"YXZ")),a.set(S?.047:.108,-.082-.46*A+.004*Math.sin(5*g),-.353),a.multiplyScalar(.338).applyQuaternion(c),a.x+=f.x,a.y+=f.y,a.z+=f.z,n.position.lerp(a,y),n.scale.setScalar(1-.662*y),n.rotation.set(0,Math.atan2(m.s,m.c),1.57+.25*R-.082*Math.sin(47*w)*Math.exp(-7*w),"YXZ"),l.setFromEuler(h.set(.313+.07*Math.sin(g*4),-.224,.126+.075*Math.sin(g*3),"YXZ")),n.quaternion.slerp(c.multiply(l),y);let b=g-1.965;r.visible=b>0&&b<.92,r.visible&&r.children.forEach((P,k)=>{let N=(b-k%6*.066)*1.93;P.visible=N>=0&&N<1,P.position.set(Math.cos(k*3.9)*N*.064,_+N*(.182+.021*Math.sin(17*k)-.142*N),-.012+Math.sin(k*3.9)*N*.068),P.scale.setScalar(1-N*N)})}}}function uo(i,e,t,n,s,r,o,a){let h=Math.abs(a*11+Math.round(s))%3;Ce(i,e,t,0,()=>{for(let d=0;d<4;d++)Ce(0,0,0,d*ve/2,()=>Le(0,s*.5,(d%2?n:r)*.5,d%2?r:n,s,-2,s,o,-1-h*.25));if(v(0,s-.072,0,n+.08,.176,r+.08,1316402,.41,7),a%2===0){v(-.04*n,s+.513,0,n*.67,1.019,r*.68,2503765,.44,7),v(-.04*n,s+1.076,0,n*.69,.119,r*.71,h===2?o:1316402,.664,7);for(let d=-1;d<2;d++)v(-.04*n,s+.54+d*.232,r*.34,n*.431,.112,.06,1316402,.46,7)}if(a%3===1||a%3===-2||s>26){let d=2.48+.563*(Math.abs(a)%5),f=.19*n;D([f,s,0],[f,s+d,0],.09,2503765,.37,.038,5,7),v(f,s+d,.01,.157,.248,.157,16720182,1.42,8);for(let p=0;p<3;p++)v(f,s+d-.48-p*.491,0,.68-.11*p,.061,.077,2503765,.58,7)}h===0&&s>10&&(v(0,s-1.46,0,n+.051,.06,r+.051,o,.79,7),v(0,s-1.623,0,n+.051,.071,r+.051,o,.47,7))})}var Pi=7611938,Ns=15675674,It=1513513,Fs=6779013,Os=4539228,Mn=15046975,_a=16766068,Yf=16771777,Ul=16746526,ip=4910802,sp=16742559;function ya(i,e,t,n,s=16732188){let r=n*2.72;O(i,e,t,n,r*.59,s,.96,n,10,2);for(let o of[-1,1])D([i,e+o*r*.294,t],[i,e+o*r*.462,t],n,s,.91,n*.73,10,2),O(i,e+o*r*.465,t,n*.73,n*.29,It,.06,n*.72);Ri(i,e-r*.465-n*.145,t,n*.73,It),ht(i,e,t,s,n*5.4,.42)}function cv(){for(let t of[-1,1]){let n=t*2.092;Ke(n,21.51,.87,.865),v(n,.104,21.51,.922,.21,.923,Os,.11,3),O(n,.219,21.51,.44,.162,Fs,.16,.37,8),D([n,.27,21.51],[t*1.879,4.405,21.51],.288,Ns,.55,.241,14);for(let[s,r,o]of[[.29,.334,It],[.73,.307,It],[.95,.305,Mn],[3.81,.261,Mn],[4.064,.326,It],[4.18,.354,Ns]])O(n-t*.05*s,s,21.51,r,s<.8?.422:.096,o,o==Mn?.62:.29,r,12);Ue(n*.93,1.92,21.51-.568,16727319,1.054,3.153);for(let s of[-1,1]){let r=n+s*.136;D([r,.968,21.51-.257],[r-t*.143,3.391,21.51-.219],.007,8197398,.37,.009,5)}Ue(n*.95,3.77,21.51-.697,16740897,1.25,3.72),O(n*1.24,3.131,21.51,.016,.63,It),ya(n*1.24,2.842,21.51,.229,16735771),Ue(n*1.24,2.803,21.51,Ul,.85,2.37)}v(0,3.535,21.51,5.837,.225,.248,Ns,.66),v(0,3.469,21.51,5.909,.038,.262,It,.23),v(0,3.871,21.51,.427,.583,.28,Pi,.33);let e=t=>4.25+.378*(Math.abs(t)/3.26)**4;for(let t=-10;t<10;t++){let n=(s,r,o)=>[s*.325,e(s*.325)+r,21.51+o];for(let[s,r,o,a,c]of[[-.068,.167,.248,Ns,.68],[.167,.329,.351,It,.35],[.316,.349,.363,Mn,.77]]){for(let l of[-1,1])Ge(n(t,s,l*o),n(t+1,s,l*o),n(t+1,r,l*o),n(t,r,l*o),a,c);if(Ge(n(t,r,-o),n(t+1,r,-o),n(t+1,r,o),n(t,r,o),a,c),Ge(n(t,s,-o),n(t+1,s,-o),n(t+1,s,o),n(t,s,o),a,c),t===-10||t===9){let l=t<0?t:t+1;Ge(n(l,s,-o),n(l,s,o),n(l,r,o),n(l,r,-o),a,c)}}}v(0,3.842,21.51,.623,.693,.572,Mn,.56);for(let t of[-1,1])Ce(0,3.842,21.51+t*.298,t<0?ve:0,()=>Le(0,0,0,.562,.627,9,.96));Jt([-1.91,3.447,21.51],[1.91,3.447,21.51],.385,.061,14918738);for(let t=-3;t<=3;t++){let n=t*.425,s=3.061+.385*(n/1.91)**2;if(t%2===0)for(let r=0;r<4;r++){let o=n+r%2*.099,a=s-r*.089;Ge([o,a,21.51-.047],[o+.069,a,21.51-.048],[o-.006,a-.123,21.51-.073],[o-.075,a-.123,21.51-.075],Yf,.66)}else O(n,s-.13,21.51,.064,.266,13206833,.32,.018,8),O(n,s-.068,21.51,.045,.019,Ns,.38)}}function ep(i,e,t,n,s){let r=(o,a,c)=>{let l=Math.pow(Math.abs(o),4)*.525*e/5;return[o*e*(1-a*.46),i+l*(1-a)+t*a*a,n+c*s*(1-a)]};for(let o of[-1,1]){for(let a=-12;a<12;a++){let c=a/12,l=(a+1)/12;for(let f=0;f<4;f++){let p=f/4,g=(f+1)/4;if(Ge(r(c,p,o),r(l,p,o),r(l,g,o),r(c,g,o),a%2?2306371:3753820,.36),a%3||D(r(c,p,o),r(c,g,o),.042,Fs,.32,.034,5),a===-12||a===11){let x=Math.sign(a);Ge(r(x,p,o),r(x,p,0),r(x,g,0),r(x,g,o),3424858,.31),D(r(x,p,o),r(x,g,o),.092,Mn,.55)}}let h=r(c,0,o),d=r(l,0,o);D(h,d,.125,It,.26,.125,6),D([h[0],h[1]-.114,h[2]],[d[0],d[1]-.114,d[2]],.034,Mn,.83)}for(let a of[-1,1])D(r(a,0,o),r(a,0,0),.113,It,.28)}v(0,i+t,n,e*1.16,.188,.311,It,.34);for(let o of[-1,1])C(o*e*.568,i+t+.084,n,.138,.195,.152,Mn,.73)}function lv(){for(let e=0;e<4;e++)v(0,.108+e*.197,31.19,8.729-e*.269,.214,7.396-e*.486,Fs,.19,3);v(0,2.229,31.19,7.938,3.217,5.42,Pi,.34,5);for(let e=-3;e<=3;e++){let t=e*1.046;v(t,2.113,28.43,.963,2.601,.079,e?16751424:16767349,e%2?.66:.84,1);for(let n=-2;n<=2;n++)v(t+n*.178,2.103,28.353,.037,2.58,.058,Pi,.36);for(let n=0;n<4;n++)v(t,1.16+.611*n,28.319,1.04,.039,.057,Pi,.27);v(t,1.075,28.312,1.052,.607,.096,7744544,.33,5)}for(let e=-2;e<=2;e++){let t=e*1.878;O(t,2.314,28.05,.173,3.161,Ns,.53,.154);for(let n of[1.017,3.472])O(t,n,28.05,.19,.105,Mn,.61)}v(0,3.63,28.052,8.466,.328,.433,Ns,.55),v(0,3.876,28.093,8.675,.143,.581,Mn,.41);for(let e=-11;e<=11;e++){let t=e*.399;D([t,3.781,28.313],[t,4.058,27.276],.084,Pi,.47,.09,4),v(t,4.057,27.263,.14,.154,.132,Yf,.69)}ep(4.249,5.278,2.08,31.19,4.245),v(0,4.167,31.19,8.68,.529,6.02,It,.31);for(let e of[-1,1]){for(let t of[1.03,2.81])O(e*t,3.63,27.663,.016,.69,It),ya(e*t,3.073,27.663,.271,t>2?16740643:16725017),Ue(e*t,2.95,27.563,Ul,1.39,4.3);for(let t=0;t<3;t++){let n=e*(.853+.277*t);D([n,1.975,27.89],[n,1.011,27.89],.035,Pi,.31),v(n,1.82,27.864,.216,.174,.043,Mn,.49)}}O(0,3.592,27.312,.053,.994,Mn,.55),v(0,.843,27.151,1.522,.87,.677,9323058,.35,5),v(0,1.222,27.151,1.662,.153,.735,Mn,.5);for(let e=-5;e<=5;e++)v(e*.133,1.308,27.151,.089,.081,.633,5382939,.33);Ke(0,27.151,1.65,.729),We("bronze",0,2.8,27.312,12.5);for(let e=0;e<3;e++){let t=6.67+e*2.984,n=3.91-e*.522;v(0,t+.49,31.19,n*1.224,2.277,n*1.101,Ns,.54,5);for(let s=-3;s<=3;s++)v(s*n*.16,t+.344,31.19-n*.553,n*.116,1.108,.095,_a,.89,1),v(s*n*.16,t+.344,31.19-n*.57,.057,1.115,.077,It,.26);ep(t+1.619,n,1.335,31.19,n*.823),v(0,t+1.434,31.19,n*1.69,.261,n*1.354,It,.23)}O(0,17.022,31.19,.08,3.114,Mn,.76,.038);for(let e=0;e<8;e++)O(0,15.751+.262*e,31.19,.425-e*.04,.127,Mn,.93,.329-e*.034);C(0,18.601,31.19,.117,.225,.128,_a,1.31)}function tp(i,e,t){Ce(i,0,e,0,()=>{Ke(0,0,.638,.638),v(0,.101,0,.621,.209,.621,Os,.22,3),O(0,.548,0,.179,.751,Fs,.24,.123,8),O(0,.251,0,.247,.172,Os,.18,.154,8),v(0,.961,0,.605,.139,.606,Fs,.26),v(0,1.26,0,.398,.493,.398,t,1.18,1);for(let n of[-1,1])for(let s of[-1,1])v(n*.218,1.258,s*.218,.055,.539,.056,Os,.18);v(0,1.536,0,.692,.072,.692,Os,.31),Ce(0,0,0,ve/4,()=>O(0,1.671,0,.491,.212,Fs,.27,.155,4)),C(0,1.827,0,.096,.116,.096,Fs,.34),Ue(0,1.239,0,t,1.334,3.334),ht(0,1.281,0,t,1.521,.46)})}function np(i,e,t,n,s){for(let r=0;r<n;r++){let o=i+$(-t,t),a=e+$(-.7,.7),c=$(3.27,8.1),l=$(-.88,.88),h=tt([4162406,4491120,2642770,4353366]);D([o,.01,a],[o+l,c,a],.074,h,.34,.036,6);for(let d=1;d<8;d++){let f=o+l*d/8,p=c*d/8;if(O(f,p,a,.081-d*.004,.04,6920827,.44,.079-d*.004,6),d<3)continue;let g=$(0,ce),x=f+Math.cos(g)*.646,m=a+Math.sin(g)*.476;D([f,p,a],[x,p+.42,m],.018,h,.37,.006,4);for(let u=-2;u<=2;u++){let _=g+u*.587,y=Math.cos(_),M=Math.sin(_),A=$(.295,.581),w=[x+y*A,p+$(.12,.65),m+M*A];Ge([x,p+.416,m],[x+y*.18-M*.076,p+.47,m+M*.18+y*.076],w,[x+y*.21+M*.089,p+.392,m+M*.208-y*.089],tt([s,3709027,3846810]),$(.21,.49))}}}Ue(i,1.39,e-.4,s,1.046,4.568)}function hv(i){Ke(i,22.917,14,.226),v(i,1.591,22.855,13.99,3.21,.16,8282717,.17,5),v(i,.421,22.938,14,.836,.185,Os,.21,3),v(i,3.319,23.122,14.035,.26,.927,It,.24);for(let e=-7;e<=7;e++)if(v(i+e*.974,1.614,22.973,.121,3.211,.169,5318952,.22),!(e%2)){v(i+e*.974,1.974,22.962,1.693,1.704,.068,16748612,.48,1);for(let t=-4;t<=4;t++)v(i+e*.974+t*.186,1.943,23.008,.047,1.772,.072,Pi,.127);v(i+e*.974,1.996,23.029,1.784,.056,.046,It,.255)}for(let e=-2;e<=2;e++){let t=i+e*2.531;v(t,7.46,22.932,.143,9.077,.195,Os,.155);for(let n=0;n<5;n++)v(t+1.15,4.834+n*2.72,22.831,1.774,1.52,.052,n===2||e===1?8607845:3946583,.31,1)}for(let e of[-1,1]){let t=i+e*4.096;v(t,1.471,23.058,1.715,2.961,.14,It,.29,5);for(let n of[-1,1]){let s=t+n*.412;v(s,1.482,23.14,.777,2.827,.057,7421747,.26,5),v(s,1.684,23.184,.641,2.139,.046,16761463,.39,1);for(let r=1;r<=6;r++)v(s,.592+r*.329,23.219,.69,.044,.037,Pi,.18);v(s,1.696,23.228,.033,2.234,.052,Pi,.29)}for(let n=-2;n<=2;n++)v(t+n*.361,2.525,23.328,.344,.684,.039,2959694,.38,5),n%2===0&&Le(t+n*.361,2.525,23.354,.269,.269,40+((e>0?1:0)+n+4)%4,.72);Ue(t,1.283,23.467,16751953,.657,2.631),Ke(t,23.192,1.727,.326),ya(t-.989,2.122,23.289,.184,16737819),O(t-.989,2.782,23.289,.013,.879,It)}Ds(i,23.347,1.727)}function fv(i){hv(i*10.5);let e=i<0?ip:sp;v(i*14.316,.398,27.894,20.114,.799,.508,Os,.21,3),v(i*14.316,.803,27.851,20.114,.132,.544,Fs,.25),v(i*24.494,1.129,24.25,.356,2.31,7.611,3358805,.28,3);for(let t of[5.84,10.46,15.13,19.43,23.186]){let n=i*t;tp(n,26.967,t<7?_a:e),uv(n,i)}for(let t=0;t<5;t++){let n=i*(6.088+t*4.37);(i<0||t%2===0)&&np(n,29.08,2.041,i<0?12:8,e);for(let s=0;s<10;s++){let r=n+$(-2,2),o=$(28.34,29.42);C(r,.746,o,$(.362,.861),$(.409,1.277),.593,tt([3896162,2837845,3035456,2649451]),.334,7,4)}}for(let t=0;t<2;t++){let n=i*(6.975+t*7.014);Jt([n-3.491,4.377,25.561],[n+3.491,4.377,25.561],.828,.022);for(let s=-3;s<=3;s++){let r=n+s*.887,o=4.377-.828*(1-(s*.887/3.491)**2);ya(r,o-.224,25.561,.157,s%2?Ul:e),s%2&&Ue(r,o-.251,25.561,e,.515,3.681)}}for(let t of[3.52,10.5,17.5])D([i*t,4.379,22.932],[i*t,4.379,25.669],.044,It,.18),D([i*t,3.471,22.934],[i*t,4.379,24.183],.043,It,.18);for(let t of[2.611,18.281,23.231])tp(i*t,23.771,t<3?_a:e);for(let t of[0,1,2]){let n=21.594+t*2.334,s=2.507+t*.071;v(i*24.264,1.344,n,.141,2.73,.164,Pi,.369),v(i*24.022,s,n,.721,.081,.103,It,.36),O(i*23.806,s-.141,n,.012,.298,It),ya(i*23.806,s-.508,n,.189,t%2?Ul:e)}np(i*23.406,29.058,1.45,10,e),i<0?We("bamboo",-17.931,2.3,27.5,11.543):(O(17.5,3.818,25.565,.015,1.172,It),We("chimes",17.5,3.067,25.565,11.543)),We("leaves",i*10.43,2.46,28.45,10.652)}function uv(i,e){v(i,1.499,28.241,.13,1.42,.14,6701870,.28);for(let t of[1.204,1.956])v(i+e*.09,t,28.241,4.692,.063,.079,9458482,.19)}function rp(i,e){en(17285,()=>{cv(),lv(),re(i,e);for(let t of[-1,1])fv(t),re(i,e);for(let t=-8;t<=8;t++){let n=t*5.93+$(-1.1,1.1),s=$(42,50),r=$(12,29);if(!(Math.abs(n)<5)){uo(n,0,s,6.12,r,6.31,[sp,_a,ip,Yf][(t+8)%4],t);for(let o=0;o<45;o++)$(0,1)<=.43&&$(0,1)}}re(i,e)})}var op=[[7.74,-9.1,12.6,0],[8.99,-4.7,10.1,1],[10.31,10.39,12.28,2],[11.06,15.26,10.4,0],[23.91,16.28,11.86,1],[25.37,8.44,10.41,0],[26.28,-7.36,11.6,2]],ap=-46,cp=(i,e)=>(i+36-e)%36;function lp(i){let e=new Rt,t=[],n=[],s=[];for(let o=0;o<104;o++){let a=1-(o+.5)/52,c=o*2.399963,l=Math.sqrt(1-a*a),h=o%3?3.68+.34*Math.sin(72*o):2.31;for(let d=0;d<=14;d++){let f=t.length/3;for(let p of[-1,1])t.push(h*l*Math.cos(c),h*a,h*l*Math.sin(c)),n.push(d/14,p);d&&s.push(f-2,f,f-1,f-1,f,f+1)}}e.setAttribute("position",new dt(t,3)),e.setAttribute("uv",new dt(n,2)),e.setIndex(s);let r=op.map(([o,a,c,l])=>{let h={value:0},d=new pt(e,new Et({transparent:!0,blending:Ji,depthWrite:!1,side:Wt,uniforms:{age:h,accent:{value:new V(...[[1.32,.156,.369],[.109,1.17,1.23],[1.36,.707,.169]][l])}},vertexShader:" uniform float age;uniform vec3 accent;varying vec3 light;varying float edge;void main(){float seed=sin(position.x*57.+position.y*102.);float t=max(0.,age-uv.x*(.44+.14*seed));float a=exp(-2.87*t);vec3 p=position*(1.-a);p.y-=1.22*t*t;p.x+=t*t*.22;vec3 speed=position*(2.87*a)+vec3(.44*t,-2.44*t,0.);vec4 v=modelViewMatrix*vec4(p,1.);vec2 d=(mat3(modelViewMatrix)*speed).xy;float tip=exp(-uv.x*14.);float fade=smoothstep(.013,.118,t)*(1.-smoothstep(.78,1.69+.25*seed,age));float width=(.053+.101*tip)*(.52+.48*fade);v.xy+=uv.y*normalize(vec2(-d.y,d.x)+.00001)*width;vec3 hue=mix(accent,vec3(1.31,.913,.589),length(position)<3.?.89:.073);float spark=.68+.32*sin(39.*age+seed*44.);light=fade*(1.-uv.x)*(1.06+.61*spark)*mix(hue,vec3(1.5,1.29,.919),tip*.53);light*=1.-smoothstep(24.,48.,length(v.xyz));edge=uv.y;gl_Position=projectionMatrix*v;}",fragmentShader:" varying vec3 light;varying float edge;void main(){gl_FragColor=vec4(light*(1.-abs(edge)),1.);}"}));return d.material.forceSinglePass=!0,i.add(d),d.position.set(a,c,ap),f=>{let p=cp(f,o);d.visible=p<1.96,h.value=p}});return o=>{for(let a of r)a(o)}}function hp(i){return op.map(([e,t,n])=>{let s=-1,r;return(o,a,c,l,h,d)=>{let f=t-o,p=ap-a,g=Math.hypot(f,p,n),x=cp(h,e)-g/343;if(!(x<0||x>2.6||g>38)){if(x<.12&&d>s){let m=(1-(g-18)/20)**2;r??(r=i.pan(i.locals,0)),i.burst(r,d,157,.472*m,1.51,.76),i.burst(r,d+.091,674,.226*m,1.08),i.tone(r,113,d,.063*m,1.54,.49);for(let u=0;u<19;u++)i.burst(r,d+.36+.058*u,1650+1617*Math.random(),.073*m,.162);s=d+3}r&&r.pan.setTargetAtTime((f*c-p*l)*.96/g,d,.039)}}})}var Ol=-38.9,Zf=-28.42,Nl=13.8;function jf(i){let e=Math.floor((i+11)/22),t=i-22*e,n=e%2?-1:1;return{x:t*10.1*n,dir:n,pass:e,z:Ol}}function Jf(i){let e=Math.floor((i+12.5)/44),t=e%2?-1:1;return{x:(i-9.5-44*e)*3.65*t,z:-35.5,dir:t}}var Fl=class{constructor(e){this.mix=e,this.echoes=hp(e),this.nodes=[],this.joints=Array(5).fill(-1),this.shore=e.gain(e.locals,0),this.motor=e.pan(e.locals,0),this.ferry=e.gain(this.motor,0),this.lap=0,this.bank=[-1,1].map(t=>{let n=e.pan(this.shore,0);return e.hiss(n,482,.115,1.17+.12*t),e.hiss(n,2343,.039,.73-.07*t),n});for(let t=-2;t<=2;t++){let n=e.pan(e.locals,0),s=e.gain(n,0),r=e.hiss(s,318,.252,1.1+t*.021),o=e.hiss(s,1504,.064,.78-t*.027),a=e.ctx.createOscillator();a.type="triangle",a.frequency.value=102,a.connect(e.gain(s,.035)),a.start();let c=e.ctx.createOscillator();c.type="triangle",c.frequency.value=373,c.connect(e.gain(s,.016)),c.start(),this.nodes.push({pan:n,level:s,note:a,axle:r,whirr:o,traction:c})}}rest(){let e=this.mix.ctx.currentTime;for(let t of[this.ferry,...this.nodes.map(n=>n.level)])t.gain.setTargetAtTime(0,e,.128)}update(e,t,n,s,r){let{mix:o,nodes:a}=this,{x:c,dir:l,pass:h}=jf(s),d=c-e,f=Ol-t,p=Math.cos(n),g=Math.sin(n);if(t<-8)for(let R of this.echoes)R(e,t,p,g,s,r);let x=Math.max(0,1-(t-Zf)/13);if(x||this.shore.gain.value>1e-5)for(let R=0;R<2;R++)this.bank[R].pan.setTargetAtTime(.717*g+(R?1:-1)*p*(.31+.249*x),r,.094);this.shore.gain.setTargetAtTime(x*(.58+.24*Math.sin(r*1.44)+.13*Math.sin(r*.78)),r,.17);let m=0,u=0;for(let R=0;R<5;R++){let{pan:L,level:S,note:b,traction:P}=a[R],k=d+l*(R-2)*Nl,N=Math.hypot(k,f,3.5),H=Math.max(0,1-(N-10)/29)**2,j=(p*k-g*f)/N*.91;if(m+=j*H,u+=H,H>0||S.gain.value>1e-5){L.pan.setTargetAtTime(j,r,.054),S.gain.setTargetAtTime(H*.84,r,.089);let Y=1-l*.031*k/N;b.frequency.setTargetAtTime(102*Y+R%2*.37,r,.076),P.frequency.setTargetAtTime((371+R*.61)*Y,r,.085);let K=Math.floor((c+(R-2)*l*Nl)/6.66);K!==this.joints[R]&&H>.023&&(o.burst(S,r+.001,208,.62,.243),o.burst(S,r+.118,315,.52,.19),o.tone(S,86,r,.062,.352,.58),o.tone(S,122,r+.118,.051,.25,.69),o.burst(S,r+.005,1343,.217,.16),o.burst(S,r+.12,1093,.16,.159)),this.joints[R]=K}}let _=Jf(s),y=_.x-_.dir*1.86-e,M=_.z-t,A=Math.hypot(y,M),w=Math.max(0,1-(A-7)/17)**2*Math.min(x*2.5,1);if(w>0||this.engine){let R=this.ferry;if(!this.engine){this.engine=[o.hiss(R,617,.136,1.21),o.hiss(R,2193,.057,.757)];for(let[b,P]of[[79,.04],[160,.02],[241,.009]]){let k=o.ctx.createOscillator();k.frequency.value=b,k.connect(o.gain(R,P)),k.start(),this.engine.push(k)}}let L=.826*(y*p-M*g)/Math.hypot(A,2.94);this.motor.pan.setTargetAtTime(L,r,.064),R.gain.setTargetAtTime(w*(.768+.061*Math.sin(s*17.53)+.034*Math.cos(s*31)),r,.127);let S=1-.011*_.dir*y/A+.006*Math.sin(s*2.61);for(let b=2;b<5;b++)this.engine[b].frequency.setTargetAtTime((81*(b-1)-2)*S,r,.053);if(w>.022&&r>this.lap){let b=Math.random();o.burst(R,r+.01,416+b*346,.35,.537),o.burst(R,r+.176,2197,.092,.455),o.tone(R,325+b*235,r+.13,.014,.103,1.44),this.lap=r+.362+b*.417}!w&&R.gain.value<1e-5&&(this.engine.forEach(b=>b.stop()),this.engine=null)}return{pass:h,center:c,dir:l,power:u,pan:m/(u+1e-4),shore:x,boat:_.x,hull:w}}};var bt=1253432,Ut=4808823,dv=7900065,ba=16757353,po=16767646,Ma=6355711,$f=16725617;function pv(i,e,t){let n=e>1.63?2959428:4404296,s=1511202,r=1.485,o=e-.132;O(i,(1.132+o)/2-.036,r,.166,o-1.132,n,.27,.143,10),O(i,o-.039,r,.156,.078,n,.22,.073,10),O(i,o,r,.056,.123,4532024,.24,.052,8);let a=i+.024*t;O(a,e-.049,r,.064,.099,3743800,.16,.095,10),O(a,e+.025,r,.098,.076,s,.24,.095,10),O(a,e+.085,r,.094,.052,s,.22,.041,10),O(a+.082*t,e-.018,r,.026,.035,3221304,.24,.014,5),e<1.64?(O(a-t*.075,e+.016,r,.056,.17,s,.21,.051,7),D([i-.124*t,o-.033,r],[i-.167*t,o-.289,r],.051,n,.25,.045)):(D([i-.087*t,o-.038,r],[i-.219*t,e+.038,r],.043,n,.22,.034),D([i-.219*t,e+.038,r],[i-.149*t,1.91,r],.034,n,.22,.022))}function mv(i){let e=Math.abs(i)==2,t=Math.sign(i);v(0,.6,0,13.54,1.19,2.76,11914974,.37),v(0,1.643,0,13.52,1.38,2.718,2109507,.3),v(0,2.475,0,13.54,.38,2.76,10863059,.42),v(0,2.738,0,13.22,.17,2.55,5862542,.21),v(0,-.205,0,12.77,.36,2.02,bt,.13);for(let s of[-1,1]){v(s*4.57,-.402,0,2.212,.38,2.29,2306379,.11),v(s*3.21,2.93,0,2.337,.268,1.88,Ut,.26),v(s*3.21,3.08,0,2.051,.051,1.527,bt,.21);for(let r of[-.81,.81]){let o=s*4.57+r;D([o,-.401,-1.176],[o,-.401,1.176],.34,bt,.14,.34,10),D([o,-.401,1.176],[o,-.401,1.191],.34,Ut,.19,.067,10)}}let n=1.396;v(0,.792,n,13.56,.276,.054,15086670,.76),v(0,.521,n,13.56,.056,.057,16757833,.92),v(0,2.421,n,13.46,.083,.051,9889279,.85);for(let s=-1;s<=1;s++){let r=s*4.19;v(r,1.248,n+.014,1.482,2.41,.064,7834789,.52);for(let o of[-1,1])v(r+o*.36,1.615,n+.046,.578,.995,.048,bt),v(r+o*.36,1.615,n+.076,.493,.913,.024,po,.97),v(r+o*.36,.792,n+.078,.689,.274,.028,15086670,.72);v(r,1.232,n+.053,.032,2.344,.041,bt),v(r,2.344,n+.066,.41,.05,.042,Ma,1)}for(let s of[-1,1])for(let r=0;r<3;r++){let o=r==2?1.351:1.135,a=s*[1.483,2.694,5.781][r];v(a,1.646,n-.01,o+.094,1.215,.059,bt,.1);let c=tt([16771767,16766874,12908543,16768168]);if(v(a,1.667,n+.034,o,1.048,.027,c,1.03,7),v(a,1.989,n+.055,o,.028,.034,Ut,.25),v(a,2.143,n+.059,o-.13,.06,.024,16776933,1.3),Ot()<.73){let l=a+$(-.29,.29),h=$(1.49,1.76);pv(l,h,s)}v(a+.294,1.653,n+.079,.021,1.046,.029,7760488,.44),v(a-.223,2.019,n+.077,.016,.235,.029,Ut,.41),v(a-.223,1.897,n+.08,.096,.025,.029,Ut,.42)}if(e){let s=t>0?16775111:16726055;Ce(t*6.802,0,0,t*ve/2,()=>{v(0,1.434,0,2.677,2.327,.184,bt,.25),v(0,1.825,.102,2.251,.862,.06,4817313,.68),v(0,2.379,.109,.927,.219,.057,15898951,.89),v(0,.829,.124,2.616,.342,.08,15348550,.85);for(let r of[-1,1])v(r*.91,.788,.174,.421,.16,.096,s,1.4),v(r*.92,1.81,.17,.049,.96,.034,bt,.15)}),v(t*6.53,.876,n+.048,.197,.091,.026,s,1.35)}if(i==0||i==-1){for(let s of[-.58,.58])D([.86,2.784,s],[-.192,3.353,s],.038,bt,.21),D([-.192,3.353,s],[.565,3.961,s],.032,bt,.21);v(.565,3.967,0,.166,.053,2.46,Ut,.32)}}function gv(){Ce(0,0,Ol,0,()=>{v(0,3.183,0,147,.573,4.8,5598089,.28),v(0,2.818,0,147,.436,3.822,2506582,.26);for(let i of[-1,1])v(0,3.581,i*.84,147,.246,.151,dv,.21),v(0,3.445,i*2.396,147,.148,.127,8640999,.53),v(0,2.951,i*2.116,147,.067,.057,2879981,.91);for(let i=-5;i<=5;i++){let e=i*13.32+6.66;v(e,1.484,0,1.265,3.032,3.182,Ut,.19,3),v(e,.327,0,1.636,.751,3.513,3688545,.22),v(e,2.397,0,1.964,.473,3.799,Ut,.26),v(e,2.153,1.618,.421,.133,.103,po,1.1),ht(e,2.184,1.79,ba,1.9,.48);for(let t of[-1,1])D([e+t*.52,1.65,1.417],[e+t*2.01,2.825,1.45],.215,Ut,.18,.281);v(e,6.424,-1.901,.194,6.24,.184,Ut,.23),v(e,9.139,-.744,.094,.134,3.011,Ut,.29),D([e,8.19,-1.894],[e,9.115,.489],.041,Ut,.29),v(e,8.673,0,.049,.989,.043,bt,.18),Jt([e,9.139,0],[e+13.32,9.139,0],.695,.02,bt);for(let t=0;t<6;t++){let n=e+t*2.22;v(n,3.884,2.09,.037,.894,.055,6654623,.35),v(n,3.22,2.436,.092,.48,.061,Ut,.43)}i%2===0&&v(e,9.566,-1.9,.142,.144,.142,$f,1)}v(0,8.263,0,147,.046,.046,bt,.13),v(0,4.297,2.1,147,.048,.058,9021373,.4),v(0,3.867,2.1,147,.024,.044,Ut,.34)})}function xv(i,e){Ce(i,0,e,0,()=>{let t=n=>.41+(1-n/26)**2*3.49;for(let n=0;n<13;n++){let s=n*2,r=t(s),o=t(s+2),a=n==9||n==8?16768721:16732973;for(let c of[-1,1]){v(0,s,c*r,r*2,.119,.121,a,.96,7),v(c*r,s,0,.122,.119,r*2,a,.86,7);for(let l of[-1,1])D([c*r,s,l*r],[c*o,s+2,l*o],.103,a,1,.093,5,7),D([c*r,s,l*r],[-c*o,s+2,l*o],.053,a,.94,.057,4,7)}}for(let n of[10.45,19.54]){let s=n>15?2.16:4.85;v(0,n,0,s,.758,s,bt,.26,7),v(0,n+.421,0,s+.046,.154,s+.046,ba,1.18,7),v(0,n-.431,0,s+.064,.105,s+.064,16725041,1.05,7);for(let r=-3;r<=3;r++)v(r*s/7.45,n,s*.51,s/9,.43,.029,po,1.22,7)}for(let n=0;n<6;n++)O(0,26+n*.638,0,.192,.66,n%2?16720665:16769486,1,.161,6,7);v(0,29.84,0,.296,.31,.296,16723731,1.6,8);for(let n=0;n<4;n++){let s=[2.5,8.2,14.5,19.63][n],r=t(s);for(let o of[-1,1])v(o*r,s,r,.161,.16,.16,16726302,1.49,8)}ht(0,29.84,0,16729122,3,.71)})}function vv(){for(let e=0;e<2;e++)for(let t=-11;t<=11;t++){let n=t*6.176+(e?2.45:0),s=-50-e*12-$(.4,5.02);if(Math.abs(n-.42)<5.69)continue;let r=$(4.1,7.3),o=e?$(13.66,38):$(5.5,16.1);Ot();let a=tt([Ma,12415999,$f,po]);uo(n,0,s,r,o,6.3,a,t+e*13),t%3===0&&(v(n,o,s,r+.13,.158,6.34,a,.92,7),v(n+r*.41,o*.59,s+3.189,.147,o*.79,.087,a,1,7));for(let c=o-1.28;c>.22;c-=1.436)for(let l=0;l<5;l++)Ot()>=.51&&(Ot(),Ot());if(!e){let c=tt([16757079,2355199,16075673]);v(n,1.434,s+3.26,3.9,.077,.118,c,.97,7);for(let l=-2;l<=2;l++)v(n+l*.69,.743,s+3.21,.513,.904,.129,ba,.78,7)}}xv(.42,-52.32),v(.42,1.671,-48.94,9.782,3.177,3.3,bt,.32,7),v(.42,3.15,-48.1,10.155,.32,3.31,Ut,.28,7),v(.42,3.018,-46.416,10.033,.078,.084,Ma,.88,7),Le(.42,2.391,-47.163,4.551,.86,38,1.03);for(let e=-5;e<=5;e++)v(.42+e*.789,1.129,-47.219,.659,1.4,.124,i(e),.83,7),v(.42+e*.789,1.567,-47.143,.675,.055,.081,bt,.3);v(0,.25,-45.77,150,.51,2.32,3690596,.37);function i(e){return e%3?16759409:16768159}}function _v(){let i=Zf;v(0,.084,i,50,.173,.392,9079958,.09,3);for(let e=0;e<3;e++)v(0,.379+e*.369,i,49.14,.052,.049,e==2?8818597:bt,.22);for(let e=-12;e<=12;e++){let t=e*2,n=e%3===0;if(v(t,.641,i,.078,1.057,.078,Ut,.25),v(t,.244,i,.196,.236,.192,bt,.19),n&&(v(t,1.171,i,.145,.172,.156,bt,.22),v(t,1.246,i,.16,.095,.154,po,.99),ht(t,1.32,i+.027,ba,1.2,.46)),e!=12)for(let s=1;s<5;s++)v(t+s*.4,.686,i,.026,.81,.024,bt,.22)}for(let e of[-21.5,-13.5,-5.5,5.5,13.5,21.5])Ce(e,0,-28.36,0,()=>{Ke(0,0,.35,.35),O(0,.298,0,.172,.596,Ut,.12,.138),O(0,2.055,0,.081,3.347,bt,.24,.063);for(let t of[.17,.581,2.844,3.032,3.723])O(0,t,0,.116,.108,12157516,.28);D([0,3.383,0],[0,3.848,.466],.049,Ut,.21),D([0,3.861,0],[0,3.861,.906],.055,Ut,.2),O(0,3.728,.867,.044,.282,bt,.26),O(0,3.591,.867,.271,.176,Ut,.28,.076),O(0,3.352,.867,.106,.32,16767891,1.26,.191),O(0,3.185,.867,.141,.064,bt,.25);for(let t=0;t<4;t++){let n=Math.sin(t*ve/2),s=Math.cos(t*ve/2);D([n*.11,3.176,.867+s*.11],[n*.194,3.537,.867+s*.194],.014,bt,.28)}ht(0,3.389,1.05,16749124,3.66,.56),Ue(0,3.178,.897,16755801,1.49,6.3),Ue(0,.258,0,8309482,.58,2.9)});for(let e of[-17.1,-8.16,8.16,17.1])Ce(e,0,-23.57,ve,()=>{Ds(0,0,1.97),Ue(0,1.43,.47,7703793,.41,4.5)})}function fp(i){Ce(i*48.1,0,-35.5,0,()=>{v(0,2.759,0,13.452,.19,3.694,Ut,.49),v(0,1.326,-1.395,13.42,2.686,.171,bt,.22),v(0,1.326,1.51,13.421,2.686,.185,bt,.43,5),v(i*6.645,1.326,0,.15,2.686,2.973,bt,.16),v(0,2.639,1.786,13.45,.058,.044,Ma,.94),v(0,.413,1.781,13.43,.243,.412,Ut,.36);for(let e of[-1,1])v(-i*6.671,1.341,1.541*e,.248,2.657,.32,Ut,.59),v(-i*6.823,2.322,1.544*e,.109,.228,.23,e<0?6422527:$f,1.21);for(let e=-5;e<=5;e++)v(e*1.146,1.403,1.639,.875,1.27,.042,e%3?ba:Ma,e%4?.83:.43,7),v(e*1.146,1.618,1.684,.903,.056,.041,bt,.45),v(e*1.146,1.401,1.684,.04,1.31,.041,bt,.52),v(e*1.146,.491,1.989,.16,1.183,.184,bt,.38);Le(-i*3.078,2.125,1.831,3.63,.831,37,1.13)})}function yv(){for(let i=-24;i<=24;i++){let e=i*3.55+Math.sin(i*1.59)*.91,t=4.21+e*.002;Ce(e,0,-33.58+1.585*Math.cos(i*2.6+.157),i*1.927,()=>{let n=i%3?16746290:16725346,s=(r,o,a,c,l,h,d,f)=>v(r,o,a,c,l,h,d,f,t);s(0,.004,0,.653,.15,.655,9516586,.493),s(0,.313,0,.413,.496,.413,n,1.19);for(let r of[-1,1]){s(0,.315+.251*r,0,.46,.039,.46,12073255,.716);for(let o of[-1,1])s(.21*r,.31,o*.21,.022,.487,.022,11813931,.711);for(let o=0;o<5;o++){let a=o*1.257;C(.067*Math.sin(a),.318+.067*Math.cos(a),r*.209,.048,.048,.009,16773548,1.157,6,4,t)}}s(0,.588,0,.385,.017,.385,po,1.23)})}}function up(i,e){Ps(40236),vv(),re(i,e),gv(),_v(),fp(-1),fp(1),yv(),re(i,e);let t=new Oe;for(let n=-2;n<=2;n++)Ce(n*Nl,0,0,0,()=>mv(n)),re(t,e);return t}var mn=3617867,xi=1578532,dp=7684152,Mv=16721254,pp=2615039,mp=16745283,bv=16771263,Sv=[[16730676,16752982,8528697,15,1,4],[1631736,7855359,1193805,13,0,3],[16723091,14189311,4400210,17,21,7],[16743472,16761460,7680812,14,8,6],[2948042,11004101,1524799,18,22,62],[5271039,12674541,2696534,58,23,61],[16654690,15705209,9773378,12,9,2],[16746818,16759384,6698817,19,11,47]];function gp(i,e,t,n=.17,s=16728862){let r=n*2.9;O(i,e,t,n,r*.52,s,.92,n,12,2);for(let o of[-1,1])D([i,e+o*r*.26,t],[i,e+o*r*.41,t],n,s,.91,n*.84,12,2),D([i,e+o*r*.41,t],[i,e+o*r*.48,t],n*.84,s,.76,n*.6,12,2),O(i,e+o*r*.48,t,n*.64,r*.094,xi,.02);Ri(i,e-r*.527,t,n*.64,xi),O(i,e+r*.7,t,.009,r*.48,xi,0,.009,4),ht(i,e,t+n,s,n*6,.43)}function mo(i,e,t,n,s,r,o){v(i,t,e,.145,s+.094,n+.094,xi),v(i,t,e,.16,s+.036,n+.036,o,.41);for(let a of[-1,1])Ce(i+a*.084,t,e,a*ve/2,()=>Le(0,0,0,n,s,r,1.12)),v(i,t+a*s*.36,e*.46,.09,.105,e,mn),ht(i+a*.18,t,e,o,n*2,.16);Ue(i,t,e,o,1.05,4.9)}function wv(i,e,t,n){let[s,r,o,a,c,l]=Sv[i],h=tt([2563376,3482428,1383219]),d=n||t&&(e===1||[1,2,4,5].includes(i));v(0,1.75,d?-1.055:-.86,6.97,3.51,d?.21:.6,o,0,3),v(0,1.53,d?-.914:-.54,5.94,2.32,.06,r,d?.3:.44,1),d&&O0(i,e,n),v(0,.22,-.1,6.92,.42,.55,dp,0,5),d||v(0,1.55,-.012,6.9,.13,.13,xi);for(let f=-5;f<=5;f++){let p=f*.61;d&&f>=-2||(v(p,1.62,-.045,f%3==0?.113:.047,2.63,.095,xi),f%3==0&&v(p,2.57,-.34,1.08,.046,.127,r,1))}v(-1.84,1.4,.016,1.14,2.35,.07,h,.08),Le(-1.84,1.7,.056,.92,1.49,45,.18),Le(-1.84,1.64,.063,.59,.245,[24,25,29,26,28,27,24,26][i],1.05),v(-1.46,1.09,.09,.05,.33,.07,10188105),v(-1.84,.08,.145,1.4,.16,.54,5654617);for(let f of[-1,1])v(f*3.28,1.64,.01,.46,3.4,.56,mn,0,3);if(v(0,2.98,.065,6.96,.96,.6,xi),v(0,2.65,.27,6.86,.19,.92,o,0,5),v(0,2.54,.66,6.83,.105,.093,o,.27),v(0,2.525,.29,6.55,.035,.053,r,1.3),Le(-.34,3.07,.374,4.51,.694,a,.97),v(0,3.515,.06,6.96,.156,.89,mn),Ue(.1,2.14,.49,r,1.07,4.8),Ue(-1.15,3.2,.76,s,1,4.7),ht(.18,2.43,.5,r,3.9,.13),i==0||i==3||i>=6){for(let f=0;f<8;f++){let p=-1.17+f*.506,g=n&&f>1&&f<6?.192:0;v(p,2.16+g,.2,.48,.668-g*2,.03,f<3?2503248:o,.11,5),(f==1||f==4||f==6)&&Le(p,2.17+g,.222,g?.22:.336,g?.22:.336,40+(f+i)%4,.46)}for(let f=0;f<5;f++)gp(n?[-2.68,-1.59,-.486,1.61,2.735][f]:-2.68+f*1.26,2.136,.705,.156,f%2?16750658:16724503);for(let f=0;f<29;f++)v(-1.09+f*.143,.62,.064,.072,1.04,.122,dp,0,5);v(.84,1.147,.14,4.19,.102,.38,10708805),Le(2.99,1.51,.31,.56,.9,30,.8),n?(v(.84,.756,-.028,4.19,.812,.053,3480617,.27,5),v(.84,1.086,.094,4.154,.024,.115,16090168,.66),Ke(.84,.165,4.19,.33),We("noodles",1.052,1.42,.338,7.8)):t&&We("kitchen",.8,1.5,.32)}else{for(let f=0;f<2;f++){d||v(.96,.73+f*.65,-.267,3.91,.08,.39,mn);for(let p=0;p<12;p++){let g=$(.18,.41),x=tt([o,h,r,xi]);d||v(-.75+p*.31,.91+f*.65,-.31,.16,g,.13,x,.11)}}if(v(.74,.39,.075,4.22,.65,.212,o,0,3),i!==2&&i!==4||!d)for(let f=0;f<4;f++)Le(-.18+.58*f,.48,.186,.44,.53,32+(f+i)%4,.31);v(.06,2.35,.058,5.87,.048,.045,s,1.35),t&&(i==2&&We("music",0,1,.62,12),i==1&&We("cafe",-1.34,1.65,.5,8.5),i==4&&We("chimes",.95,2.28,.59,9.6),e===2&&We("chimes",-1.031,2.28,.578,5.43))}e&&H0(e===2),e===1?(mo(.55,1.13,4.013,1.235,2.72,2,Mv),mo(-1.9,1.605,3.645,1.35,1.35,1,mp),I0()):e===2?(mo(-1,1.32,4.165,1.77,1.77,0,pp),mo(2.64,1.1,5.75,1.17,3.3,3,pp)):(mo(2.67,1.083,$(3.94,5.75),1.03,$(2.38,3.86),l,s),(i%2==0||t)&&mo(-2.44,1.14,3.43,1.22,1.26,c,s)),t&&Tv(i,e,s)}function Tv(i,e,t){if(e==1||i==5)K0(2.685,e?14361403:11264238);else if(i==1)Ds(1.678,.724),Bl(2.842,.588,.87),Ke(2.842,.588,.44,.44),e==2&&(C0(-2.164,1.218,-.5,16757573),Ue(-2.31,.92,.527,3855103,.81,2.71));else if(i==2)R0(1.76,.782),Bl(2.84,.55,.84),Ke(2.84,.55,.39,.39);else{for(let n=0;n<3;n++)Bl(2.6-n*.59,.57,$(.44,.95),i===4);Ke(2,.54,1.68,.61)}if(e==2||i==4||i==3){for(let n=0;n<3;n++)Bl(-2.92+n*.4,.476,$(.4,.89));Ke(-2.53,.49,1.22,.47)}Ce(e==1?-1.208:e==2?.55:i==5?-2.327:-.96,0,.876,e==2?-.62:.48,()=>{Ke(0,0,.62,.49),v(0,.638,0,.606,1.006,.231,xi);for(let n of[-1,1])v(.328*n,.589,0,.046,1.156,.26,mn),v(0,.63,.127*n,.626,.93,.023,t,.29),Ce(0,0,n*.14,n>0?0:ve,()=>Le(0,.65,0,.51,.85,[30,48,51,30,50,49,30,30][i],i==1?1.04:.76));Ue(0,.51,.02,t,.51,2.3)})}function Bl(i,e,t,n=!1){if(n){for(let s=0;s<20;s++)Ot();return}O(i,.165,e,.151,.33,10375233,0,.221,8),O(i,.31,e,.238,.064,9193783);for(let s=0;s<10;s++){let r=s*2.4,o=$(.48,1)*t,a=.28*Math.sin(r),c=.26*Math.cos(r),l=tt([3244626,2256996,6663772]);D([i,.27,e],[i+a,.27+o,e+c],.06,l,.05,.012,4)}}function Ev(i,e,t){let n=tt([7827585,6183791,4733268,5327201,6437706]),s=i*2.93;v(0,3.5+s*.5,-.662,6.989,s,1.26,n,0,3),v(0,3.52+s,-.7,7.01,.178,2.19,mn);for(let r=0;r<i;r++){let o=5.061+r*2.93;for(let a=0;a<3;a++){let c=a*2.114-2.114,l=Ot()<.32;v(c,o,-.016,1.51,1.59,.106,xi),Le(c,o,.046,1.37,1.424,-1,l?$(.33,.73):.07,l?tt([bv,mp,8824575,11897577]):1712704,1),v(c+.237,o,.062,.065,1.522,.058,mn),v(c,o-.821,.041,1.65,.119,.245,mn)}if(r==0&&e&&!t){v(0,o-.95,.25,5.98,.111,.92,mn),v(0,o+.05,.66,5.97,.054,.055,mn);for(let a=-15;a<=15;a++)v(.195*a,o-.462,.66,.026,.995,.026,mn);v(1.816,o-.584,.353,.976,.65,.38,10197936),Le(1.672,o-.59,.55,.598,.598,44,.11)}}if(e){O(-3.08,(s+3.5)*.5,.322,.067,s+3.5,mn);for(let r=0;r<5;r++)O(-3.08,.64+r*2.24,.321,.09,.082,6838130);v(-3.145,1.2,.39,.47,.68,.28,mn),Le(-3.145,1.19,.535,.38,.54,32+Math.floor(Ot()*4),.21)}}function zl(i,e,t,n,s,r=0){Ce(i,0,e,r,()=>{Jt([-3.5,t,0],[3.5,t,0],n,.023);for(let o=1;o<s;o++){let a=o/s,c=-3.5+7*a,l=t-n*4*a*(1-a),h=o%2?16724764:16755799;gp(c,l-.344,0,.139,h),o%2&&Ue(c,l-.34,0,h,.38,2.8)}})}function Av(){for(let i of[-18.35,-2.84,2.89,18.22])for(let e=0;e<4;e++){let t=e===0?-22.55:-28.5+e*14.2+(i>0?1.3:0);O(i,4.86,t,.119,9.72,mn,0,.072,8),Ke(i,t,.24,.24);for(let n of[6.52,7.72,9.09])v(i,n,t,1.32,.064,.103,mn),e<3&&Jt([i+.46,n,t],[i+.46,n,e?t+14.2:-14.3+(i>0?1.3:0)],$(.7,1.8),.021);if(i<0)for(let n=0;n<3;n++)Jt([i,7.48+n*.39,t],[i+5.73,6.46+n*.51,t+1.3+n*.5],$(.5,1.38),.022);v(i,2.56,t,.312,.67,.22,mn);for(let n=0;n<6;n++)O(i,1.04+n*.114,t,.129,.116,n%2?xi:16755753,n%2?0:.174,.129,10)}}var Cv=[[3146509334,143633457,653647912],[1789477315,4060266580,2303794442],[1606967140,402004787,1361787572],[1532703366,2953029690,551780890]];function xp(i,e){for(let t=-1.5;t<=1.51;t+=1)for(let n=-.5;n<=1.51;n+=1){Ps(Cv[t+1.5][n+.5]);let s=t*21,r=n*21-4,o=Math.abs(t)>1,a=Math.abs(n)>1,c=$(10,15);if(a){if(o)continue;v(s,9.05,22.13,13.98,18.1,1.36,3550280,0,3),Ke(s,21.665,14,2.33)}else if(o){let l=Math.sign(t);Ps(l<0?n<0?2035675267:3754042326:n<0?4108095085:3212469631),v(l*26.119,9.06,r,1.384,18.12,13.992,3550280,.03,3),Ke(l*25.668,r,2.336,14)}else v(s,c/2,r,11.91,c,11.91,3550280,0,3),Ke(s,r,14,14);for(let l of[-1,1])for(let h of[0,1]){if(o&&!h||a&&h||(h?o:a)&&(h?t:n)*l>0)continue;let d=h?l*ve/2:l==1?0:ve,f=s+(h?l*7:0),p=r+(h?0:l*7),g=h?!a:!o;Ce(f,0,p,d,()=>{for(let x of[-1,1])Ce(x*3.5,0,0,0,()=>{let m=0,u=Math.floor(Ot()*8);h&&n==.5&&Math.abs(f)==3.5&&(x*l<0?(m=f>0?1:2,u=m-1):u=f>0?5:6),h&&n==-.5&&Math.abs(f)==3.5&&(u=x*l<0?f>0?2:3:f>0?4:1),!h&&Math.abs(p+4)==3.5&&t==-.5&&(u=l>0?x>0?2:4:x>0?3:5),wv(u,m,g,u===0&&f===10.5&&p===-21.5&&x===1),Ev(o||a?5:m?2:tt([2,3,4,5]),g,m)})}),re(i,e)}}return Ps(3271776453),Av(),zl(0,6.87,7.28,1.093,10),zl(0,1.42,5.64,.802,9),zl(0,-10.7,6.1,1.32,8),zl(-7.63,-4,6.21,1.27,9,ve/2),re(i,e),rp(i,e),up(i,e)}function vp(){let e=document.createElement("canvas");e.width=384*3,e.height=384;let t=e.getContext("2d"),n="#67738c",s="#101322",r="#fab871",o="#ff8986",a="#ffe0ac";function c(g,x,m){g&&(t.fillStyle=g,t.fill()),x&&(t.lineWidth=m,t.strokeStyle=x,t.stroke())}function l(g,x,m,...u){t.beginPath(),t.arc(g,x,m,0,ce),c(...u)}function h(g,x,m=s,u=4){let _=new Path2D(g);x&&(t.fillStyle=x,t.fill(_)),t.lineWidth=u,t.strokeStyle=m,t.stroke(_)}function d(g,x){t.save();for(let m=0;m<g;m++)x(m),t.rotate(ce/g);t.restore()}function f(g,x,m){t.save(),t.translate(g,x),t.scale(m,m),d(5,()=>{h("M0 0Q-43 -40 -9 -65L0 -56L9 -65Q43 -40 0 0Z",o),h("M0 -12L0 -37",null,a,3),l(0,-36,3,a)}),l(0,0,12,r,s,4),l(0,0,4,s),t.restore()}for(let g=0;g<3;g++){t.save(),t.translate((g+.5)*384,384/2),t.lineCap=t.lineJoin="round",l(0,0,192,"#090b14");for(let[x,m,u]of[[181,n,9],[177,"#a8b4cd",2],[151,n,31],[166,"#a3acc5",3],[132,r,3],[125,n,3]])l(0,0,x,null,m,u);d(36,x=>{if(x%12===0)l(0,-151,12,s),l(0,-152,9,"#a5acb5"),h("M-4 -147L4 -156",null,s,4);else for(let[m,u,_]of[[-149,"#b0bfcd",13],[-152,s,14],[-154,"#060812",8]])h("M-5 "+m+"h10",null,u,_)}),l(0,0,120,"#243954"),t.clip();for(let x=-118;x<162;x+=30)for(let m=-155+(x%60>1?0:31);m<181;m+=62)for(let u=30;u>3;u-=9)t.beginPath(),t.arc(m,x,u,Math.PI,ce),c("#163949",u===30?"#4298ad":"#367887",3);if(g)if(g===1){h("M40 -5Q88 12 92 -34Q60 -46 40 -5M41 2Q79 29 50 71L29 29Z",o),h("M-53 57C-7 77 78 34 57 -46Q23 -103 -25 -41Q-56 -9 -43 20Q-26 43 -53 57Z",a,s,6),h("M-47 46Q-71 22 -106 23Q-106 61 -71 65Q-76 94 -36 103Q-27 77 -40 55Z",o),h("M-16 -44Q20 -4 55 -31Q27 -99 -16 -44M-22 7Q8 -11 33 27Q19 50 -2 45Z",o),l(28,-60,9,s),l(30,-63,3,a),h("M-23 -34Q-71 -30 -85 -3Q-53 15 -20 -7Z",r);for(let x=0;x<3;x++)l(56-x*16,-82-x*9,7-x,null,a,3);f(-58,-67,.33)}else f(-25,4,1.16),f(62,-40,.55),f(46,62,.42),d(13,x=>{x%4&&l(0,-105,5,r)});else{h("M-73 3L-82 -87L-27 -56Q0 -61 27 -56L82 -87L73 3Q90 68 0 71Q-90 68 -73 3Z",a,s,8);for(let x of[1,-1])t.save(),t.scale(x,1),h("M45 -48L71 -69L67 -31Z",o),h("M17 7Q31 -14 48 7",null,s,8),h("M0 20Q11 42 25 24M47 23L94 12M47 30L96 41",null,s,5),h("M12 -54L31 -32L28 -52",s),t.restore();h("M-9 -55L0 -24L9 -55M-8 14L0 21L8 14Z",s),h("M-45 67Q0 81 45 67",null,o,9),l(0,81,19,r,s,5),l(0,86,5,s),h("M-13 77H13"),f(-87,-41,.31)}t.restore()}let p=new Yi(e);p.flipY=!1,p.anisotropy=4;for(let[g,x,m]of da)We("runoff",g,.02,x,4.16,m);return p}function _p(i,e){let t=[],n=[],s=[],r=[],o=[];for(let h=0;h<12;h++){r.push(new Mt(0,0,-100,0)),o.push(new Mt);for(let d=0;d<=32;d++){let f=n.length/3;for(let[p,g]of[[-1,-1],[1,-1],[1,1],[-1,1]])n.push(p,g,h),t.push(d,(d*37+h*5)%57/57,(d*11+h*9)%41/41);s.push(f,f+1,f+2,f+2,f+3,f)}}let a=new Rt;a.setAttribute("position",new dt(n,3)),a.setAttribute("seed",new dt(t,3)),a.setIndex(s);let c=new pt(a,new Et({uniforms:{...e,sole:{value:r},stride:{value:o}},transparent:!0,depthWrite:!1,side:Wt,vertexShader:" uniform vec4 sole[12],stride[12];uniform float clock;uniform highp sampler3D lightmap;varying vec2 q,site;varying vec4 tint;attribute vec3 seed;void main(){int i=int(position.z);vec4 shoe=sole[i],dir=stride[i];float age=clock-shoe.z;gl_Position=vec4(2.,2.,2.,1.);if(age<0.||age>7.8)return;float spray=length(dir.zw);vec2 p=shoe.xy;q=position.xy;if(seed.x<.5){if(shoe.w==0.)return;site=p+vec2(dir.y,-dir.x)*q.x*.087+dir.xy*q.y*.182;q.x*=sign(shoe.w);float fade=1.-smoothstep(.63,7.8,age);tint=vec4(0.,0.,0.,-abs(shoe.w)*fade);gl_Position=projectionMatrix*viewMatrix*vec4(site.x,.002,site.y,1.);return;}if(age>.66||seed.z>spray+.073)return;float t=age-.092*seed.y;if(t<0.)return;float a=seed.x*2.4+shoe.z;vec2 ray=vec2(cos(a),sin(a));float lift=(.81+seed.z*1.26)*(.35+.65*spray);float hit=lift/4.905;float flight=min(t,hit);site=p+ray*vec2(.039,.049)-dir.xy*(.16*seed.y-.052)+flight*(dir.zw*.52+ray*(.44+.72*seed.y)*(.28+.72*spray));vec3 light=texture(lightmap,(vec3(site.x,.29,site.y)+vec3(32.,1.,36.))/vec3(64.,20.,64.)).rgb;float radius=(.0033+.006*seed.y)*(.6+.4*spray);vec3 col=vec3(.449,.571,.817)+light*1.53;if(t>hit){float settle=t-hit;if(settle>.127||seed.y<.44)return;site+=q*(.009+settle*.261);tint=vec4(col,1.+.54*(1.-settle/.127));gl_Position=projectionMatrix*viewMatrix*vec4(site.x,.003,site.y,1.);}else{vec4 view=viewMatrix*vec4(site.x,radius+t*(lift-4.905*t),site.y,1.);view.xy+=q*radius*vec2(.74,1.+abs(lift-9.81*t)*.62);tint=vec4(col,.93-.39*seed.y);gl_Position=projectionMatrix*view;}}",fragmentShader:" uniform sampler2D grit,mirrored;uniform vec2 pixelSize;varying vec4 tint;varying vec2 q,site;void main(){if(tint.a>0.){float r=length(q);float a=tint.a>1.?(tint.a-1.)*(1.-smoothstep(.04,.261,abs(r-.69))):tint.a*(1.-smoothstep(.42,.99,r));gl_FragColor=vec4(tint.rgb,a);return;}vec3 g=texture2D(grit,site*.734).rgb;float arch=smoothstep(-.284,.179,q.y);vec2 toe=vec2(q.x-.175*q.y-.217*arch,q.y+.382);vec2 heel=vec2(q.x-.073,q.y-.504);vec2 pad=max(abs(toe)-vec2(.11,.177),0.);vec2 grip=max(abs(heel)-vec2(.132,.128),0.);float d=min(length(pad*vec2(1.844+.52*arch,3.09)),length(grip*vec2(2.88,4.74)));d=min(d,length(vec2((q.x-.315)*5.88,(q.y-.126)*4.127)));d+=(g.g-.5)*.149;if(d>=1.16)discard;float edge=1.-smoothstep(.911,1.083,d);float bands=abs(fract(q.y*7.77+.71*abs(q.x)+.21*q.x)-.5);float tread=smoothstep(.049,.197,bands)*smoothstep(.008,.047,abs(abs(q.x)-.214));tread=mix(tread,.737,smoothstep(.78,.95,d));float rim=(1.-smoothstep(.0,.136,abs(d-.905)))*smoothstep(.28,.722,g.g);vec2 uv=gl_FragCoord.xy*pixelSize;vec3 refl=texture2D(mirrored,vec2(uv.x,1.-uv.y)+.011*(g.rg-.5)).rgb;vec3 water=vec3(.024,.031,.069)+refl*.677;water+=(vec3(.209,.242,.3)+refl*.29)*(.58*tread+.57*rim)*(.31+1.36*g.g);float opacity=.25+.66*tread+.284*rim;gl_FragColor=vec4(water,edge*opacity*sqrt(-tint.a)*(.554+.682*g.r));}"}));c.material.forceSinglePass=!0,c.frustumCulled=!1,c.renderOrder=110,i.add(c);let l=0;return(h,d,f,p,g,x,m,u)=>{if(!p.spray)return;let _=l++%r.length,y=g-x*.954;r[_].set(h,d,f,Math.sign(x)*p.film),o[_].set(Math.sin(y),Math.cos(y),m*p.spray,u*p.spray)}}var br=4532536;function Rv(){let i=document.createElement("canvas"),e=256;i.width=i.height=2*e;let t=i.getContext("2d");function n(s,r,o,a,c,l){t.fillStyle=l,t.beginPath(),t.ellipse(s,r,o,a,c,0,ce),t.fill()}for(let s=0;s<4;s++){t.save(),t.translate(s%2*e+128,Math.floor(s/2)*e+128);let r=[];for(let o=0;o<26;o++){let a=o*2.402,c=$(.64,1.1)*Math.sqrt(o/26);r.push([Math.cos(a)*c*81,Math.sin(a)*c*(s%2?63:94)])}for(let[o,a]of r){t.beginPath(),t.strokeStyle="#713b5d",t.lineWidth=1.65,t.moveTo(0,42),t.lineTo(o,a),t.stroke();for(let c=0;c<5;c++)n(o+$(-15,15),a+$(-14,14),$(5,12),$(3,6),$(-2,2),tt(["#a04475","#873c60","#613251","#ac476d"]))}for(let[o,a]of r.sort((c,l)=>l[1]-c[1]))for(let c=0;c<(s<2?9:6);c++){let l=o+$(-21,21),h=a+$(-15,16),d=$(3.6,9.5),f=$(0,ce),p=tt(h>6?["#ec8caa","#dd7da8","#c05384","#ffbfd7"]:["#fff0ef","#ffbfd4","#f883a7","#ffd3dc"]);if(!(Math.abs(l)+d*1.5>124||Math.abs(h)+d*1.5>124)){for(let g=0;g<5;g++){let x=f+g*ce/5;n(l+Math.cos(x)*d*.57,h+Math.sin(x)*d*.55,d*.71,d*.445,x,p)}n(l,h,d*.27,d*.24,0,tt(["#d94b7b","#f79cab","#ffdfa1"]))}}t.restore()}return new Yi(i)}var Iv=" varying vec2 tc;varying vec3 col,wp;attribute vec3 shade;uniform float clock;void main(){tc=uv;col=shade;wp=position;float sway=sin(wp.z*1.26+wp.x*.4+clock*1.3)+.43*sin(clock*2.18+wp.y+wp.z);wp.x+=.033*sway;wp.y+=.019*sin(5.*position.x+clock*1.49);gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}",Pv=" varying vec2 tc;varying vec3 col,wp;uniform sampler2D blossoms;uniform highp sampler3D lightmap;void main(){vec4 f=texture2D(blossoms,tc);if(f.a<.41)discard;vec3 light=texture(lightmap,(wp+vec3(32.,1.,36.))/vec3(64.,20.,64.)).rgb*2.8;vec3 flower=f.rgb*col*(vec3(.82,.81,1.)+light*.495);float d=distance(cameraPosition,wp);gl_FragColor=vec4(mix(flower,vec3(.202,.194,.382),1.-exp(-d*.012-d*d*.00052)),1.);}";function Lv(i,e,t){let n=[],s=[],r=[],o=[];for(let[l,h,d,f,p]of t){let g=$(0,ce);for(let x=0;x<4;x++){let m=g+x*1.464,u=$(-.48,1.42),_=$(.68,1.19)*f,y=[Math.cos(m)*_,0,Math.sin(m)*_],M=[Math.sin(m)*Math.sin(u)*f,Math.cos(u)*f,-Math.cos(m)*Math.sin(u)*f],A=l+$(-.39,.39)*f,w=h+$(-.24,.24)*f,R=d+$(-.39,.39)*f,L=n.length/3,S=Ot()<.5?0:.5,b=Ot()<.5?0:.5,P=p*$(.78,1.084),k=bl(tt([16763113,16770543,16762087,16766207]));for(let[N,H]of[[-1,-1],[1,-1],[1,1],[-1,1]])n.push(A+y[0]*N+M[0]*H,w+y[1]*N+M[1]*H,R+y[2]*N+M[2]*H),s.push(S+.25+N*.245,b+.25+H*.245),r.push(...k.map(j=>j*P*(1+H*.18)));o.push(L,L+1,L+2,L+2,L+3,L)}}let a=new Rt;a.setAttribute("position",new dt(n,3)),a.setAttribute("uv",new dt(s,2)),a.setAttribute("shade",new dt(r,3)),a.setIndex(o);let c=new pt(a,e);c.renderOrder=3,i.add(c)}function Dv(i,e,t,n,s=!1){let r=[],o=s?.66:1;if(s)Ke(i,e,.475,.475),O(i,.312,e,.208,.628,6570064,.11,.29,11),O(i,.59,e,.306,.071,9327440,.16,.306,11);else{Ke(i,e,1.08,1.07),v(i,.135,e,1.085,.278,1.08,5329254,.12,3),v(i,.288,e,.921,.038,.921,2498091,.07);for(let f of[-1,1])v(i+f*.504,.298,e,.084,.116,1.076,8615302,.14),v(i,.298,e+f*.503,.937,.116,.083,8615302,.14);for(let f=0;f<17;f++){let p=i+$(-.385,.385),g=e+$(-.392,.392),x=tt([5603169,6335092,2979437]);D([p,.305,g],[p+$(-.144,.144),$(.398,.678),g+$(-.182,.182)],.048,x,.2,.004,4)}Ue(i,.52,e,16745132,.68,2.69)}let a=$(-.22,.22),c=$(-.25,.25),l=[i,0,e],h=[i+a*.39,t*.316,e+c*.49],d=[i+a,t*.52,e+c];D(l,h,.218*o,br,.12,.145*o,9,5),D(h,d,.151*o,br,.15,.119*o,9,5);for(let f=0;f<7;f++){let p=f*2.4+a,g=Math.cos(p)*n,x=Math.sin(p)*n*(s?.57:.84),m=f===6?.813:$(.565,.714),u=[i+a+g*.36,t*m,e+c+x*.35],_=f%3?d:h,y=_.map((R,L)=>R*.61+u[L]*.39);y[0]-=.105*o*Math.sin(p),y[2]+=.114*o*Math.cos(p),D(_,y,o*$(.065,.105),br,.15,.078*o,7,5),D(y,u,.079*o,br,.16,.052*o,7,5);let M=f===6?.41:$(.59,.88),A=[i+a+g*M,t*(m+.145),e+c+x*M],w=[.52*u[0]+.48*A[0],.6*u[1]+.4*A[1],.42*u[2]+.58*A[2]];w[0]+=.098*o*Math.sin(p*3),D(u,w,.055*o,br,.16,.048*o,6,5),D(w,A,.048*o,br,.15,.036*o,6,5);for(let R=0;R<5;R++){let L=p+(R-2)*.916,S=$(.157,.34)*n,b=[A[0]+S*Math.cos(L),A[1]+$(-.069,.114)*t,A[2]+S*Math.sin(L)];D(A,b,.028*o,br,.17,.006*o,5,5),r.push([...b,$(.229,.383)*n,.39+Math.max(0,b[1]/t-.61)*.95])}}return Ue(i,t*.65,e,16740764,s?1.2:.65,3.7),r}function Uv(i,e,t){let n=[],s=[],r=[];for(let[c,l,h,d,f]of t)for(let p=0;p<(f?46:155);p++){let g=Ot(),x=p%3===0?0:$(.107,.238),m=$(.013,.027),u=$(0,ce),_=d*$(.27,1.26),y=c+Math.cos(u)*_,M=l+Math.sin(u)*_;for(let[A,w]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])n.push(y,h*.81,M),s.push(g,x,m),r.push(A,w)}let o=new Rt;for(let[c,l,h]of[["position",n,3],["seed",s,3],["uv",r,2]])o.setAttribute(c,new dt(l,h));let a=new pt(o,new Et({uniforms:e,side:Wt,vertexShader:" attribute vec3 seed;varying vec2 coord;varying float tone;uniform float clock;void main(){float cycle=fract(seed.x+clock*seed.y);float turn=seed.x*72.384+clock*seed.y*11.;vec2 offset=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*uv;vec3 pos=position;tone=seed.x*.28+.54;coord=uv;if(seed.y==0.){pos.y=.006;pos.xz+=offset*seed.z;tone*=.53;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}else{pos.y*=1.-cycle;pos.x+=.37*sin(turn*1.52)+cycle*.74;pos.z+=.34*cos(turn*1.18);vec4 view=viewMatrix*vec4(pos,1.);view.xy+=offset*vec2(.83,.61+.37*cos(turn*2.19))*seed.z;tone*=.82+.18*sin(turn);gl_Position=projectionMatrix*view;}}",fragmentShader:" varying vec2 coord;varying float tone;void main(){if(length(coord*vec2(1.25,1.))>.92)discard;gl_FragColor=vec4(vec3(1.,.541,.782)*tone,1.);}"}));a.frustumCulled=!1,i.add(a)}function yp(i,e,t){Ps(682314);let n=new Et({uniforms:{...t,blossoms:{value:Rv()}},vertexShader:Iv,fragmentShader:Pv,side:Wt}),s=[[-3.79,-27.64,5.16,1.929],[3.855,-27.64,5.19,1.936],[-11.07,-23.74,5.19,1.97],[11.07,-23.74,5.26,2.05],[-18.58,-27.61,5.32,2.18],[18.58,-27.61,5.14,1.98],[-2.946,13.566,4.179,.933,!0],[7.872,28.283,5.187,2.18],[12.488,28.413,5.542,2.613],[16.971,28.328,4.896,2.214],[21.557,28.391,5.169,2.622]];for(let r of s){let o=Dv(...r);re(i,e),Lv(i,n,o)}Uv(i,t,s)}var Sr=10371367,vi=2430505,go=1059140,Mp=2722458,Kf=16768400,xo=16397091,is=16773075,Sa=16365902;function Nv(){let i=[[-4.14,.688,.62,.41],[-3.58,.89,.531,.12],[-2.75,.952,.49,.05],[1.61,.952,.49,0],[2.74,.817,.551,-.121],[3.62,.554,.68,-.31],[4.466,.021,.935,-.794]];for(let e of[-1,1]){let t=([s,r,o,a],c)=>[s+a*(1-c),o*c-.192*(1-c),e*r*(.722+.278*c)];for(let s=1;s<i.length;s++){let r=i[s-1],o=i[s];for(let[l,h,d,f]of[[0,.343,go,.45],[.343,.407,xo,.83],[.407,.769,Mp,.54],[.769,.853,is,.92],[.853,1,Sr,.61]])Ge(t(r,l),t(o,l),t(o,h),t(r,h),d,f);let a=t(r,1),c=t(o,1);Ge(a,c,[c[0],c[1],0],[a[0],a[1],0],Sr,.39),D(a,c,.036,Sa,.72)}let n=i[0];Ge(t(n,0),t(n,1),[n[0],n[2],0],[n[0]+n[3],-.192,0],go,.4);for(let s=0;s<2;s++){let r=-3.826+s*.835,o=(s?.891:.73)*e;D([r,.54,o],[r,.834,o],.024,is,.75)}Jt([-3.826,.834,.73*e],[-2.991,.834,.891*e],.092,.021,is);for(let s of[-2.38,-.592,1.381]){let r=.971*e;D([s,.326,r],[s,.624,r],.015,Sa,.5),C(s,.299,r,.081,.213,.084,go,.61),O(s,.387,r,.079,.039,is,.83)}}for(let e of[2.79,3.58]){let t=e<3?.75:.49,n=e<3?.549:.69;for(let s of[-1,1])D([e,n,t*s],[e,n+.31,t*s],.021,Sa,.78)}for(let e of[-1,1])D([2.303,.84,.83*e],[2.79,.858,.75*e],.023,is,.62),D([2.79,.858,.75*e],[3.58,1,.49*e],.023,is,.62),D([3.58,1,.49*e],[4.32,1.211,.028*e],.023,is,.62);O(4.318,1.101,0,.042,.546,vi,.52),C(4.318,1.412,0,.086,.117,.086,is,1.51),v(-3.625,.684,0,.57,.239,1.103,go,.54)}function Fv(i,e,t){let n=t===2?1.305:1.24,s=t%2?6693688:2893382,r=i+.029*e,o=.737;O(i,.977,o,.163,.351,s,.5,.122,10),C(i,1.115,o,.15,.093,.083,s,.42),O(r,1.157,o,.044,.154,vi,.57),C(r,n,o,.1,.12,.086,5514279,.47),C(r-.026*e,n+.037,o,.117,.113,.092,vi,.51),C(r+.091*e,n-.019,o,.024,.021,.036,5383474,.51),(t===1||t===3)&&(C(r-.102*e,n+.126,o,.057,.058,.061,vi,.51),D([r-.152*e,n+.169,o+.055],[r-.061*e,n+.094,o+.055],.009,xo,.87)),D([i,1.103,o+.052],[i+.142*e,.95,o+.056],.057,s,.51),D([i+.142*e,.95,o+.056],[i+.21*e,t===2?1.22:1.068,o+.046],.048,s,.5,.029),t===2&&O(i+.21*e,1.246,o+.051,.034,.073,vi,.54,.042)}function Ov(){v(-.251,.772,0,5.298,.577,1.668,Sr,.49,5),v(-.251,1.342,0,5.291,1.119,1.296,go,.63);for(let i=0;i<6;i++){let e=-2.45+.88*i;v(e,1.283,.653,.819,.915,.052,i===5?8515307:i%2?16760680:Kf,1.07);for(let t of[1.572,1.681])v(e,t,.707,.83,.018,.027,Sr,.52);i!==0&&Fv(e+.133*(i%2?1:-1),i%2?-1:1,i);for(let t=0;t<3;t++)v(e-.283+t*.284,1.629,.711,.019,.222,.022,vi,.49);if(i===0||i===4){for(let t=-2;t<=2;t++)v(e+t*.141,1.212,.825,.019,.766,.024,Sr,.43);for(let t=0;t<4;t++)v(e,.971+t*.164,.824,.812,.016,.025,Sr,.53)}v(e,.822,.868,.873,.094,.073,Sa,.76),v(e,.646,.835,.814,.162,.032,4530744,.55)}for(let i=0;i<=6;i++){let e=-2.89+i*.88;v(e,1.253,.759,.088,1.34,.203,vi,.61),O(e,1.875,.943,.011,.313,vi,.54);let t=i%3===1?Kf:xo;C(e,1.698,.943,.131,.188,.131,t,1.145,14,10,2);for(let n of[-1,1])O(e,1.697+n*.168,.943,.077,.04,vi,.68,.077)}for(let i of[-1,1])Ce(-.25+i*2.66,0,0,i*ve/2,()=>{v(0,1.274,0,1.653,1.101,.062,vi,.58);for(let e=-1;e<=1;e++)v(e*.498,1.318,.039,.439,.745,.04,i===1?8048606:Kf,.89);v(0,1.484,.066,1.555,.038,.047,Sr,.59)});v(-.25,1.872,0,5.732,.095,2.113,vi,.59),v(-.25,1.928,0,5.766,.046,2.127,xo,.93);for(let i of[-1,1]){let e=(n,s)=>[n,2.344-.614*s+.238*s*s+.138*Math.max(0,Math.abs(n+.25)-2.512),1.084*i*s];for(let n=0;n<26;n++){let s=n*.221-3.123,r=s+.221;for(let o=0;o<4;o++){let a=e(s,o*.25),c=e(s,o*.25+.25);Ge(a,c,e(r,o*.25+.25),e(r,o*.25),o%2?go:2244710,.66),D(a,c,.021,4290195,.66,.021,5)}}D([-3.157,2.097,1.09*i],[2.648,2.097,1.09*i],.033,Mp,.89);let t=i>0?2.411:-2.921;C(t,2.234,.989,.04,.051,.041,i>0?6619127:xo,1.35)}D([-3.24,2.384,0],[2.741,2.384,0],.058,2114157,.71),v(-.25,2.154,1.126,.508,.508,.052,Sa,.86),Le(-.25,2.154,1.156,.469,.469,63,1.17);for(let i=0;i<16;i++){let e=t=>[-3.503+.226*Math.cos(ce*t/16),.85+.226*Math.sin(ce*t/16),.874];D(e(i),e(i+1),.053,i%4===0?is:xo,.93,.053,7)}}function bp(i,e){Nv(),Ov();let t=re(i,e),n=t.geometry.attributes.maps.array;for(let s=2;s<n.length;s+=3)n[s]+=50;return t}function Sp(i,e){let t=new Oe,n=new Oe,s=new Oe,r=new Oe,o=3355467,a=12888470,c=1511204,l=16744572,h=16226585;t.position.set(-3.721,1.087,10.51),t.rotation.y=ve/2,i.add(t),C(.047,-.063,-.001,.481,.018,.321,7685430,.3,20),C(.045,-.021,-.004,.444,.059,.291,13580371,.39,20),C(.043,-.005,.008,.433,.051,.292,16232019,.44,20),C(.043,.006,.008,.427,.053,.284,11151173,.47,20),C(.019,.055,.021,.309,.029,.215,6627398,.19,16),C(.043,.242,-.052,.214,.257,.181,o,.28,18,11),C(.012,.261,.068,.144,.202,.104,a,.35,14,9);for(let f of[-1,1])C(.186*f+.029,.151,-.009,.115,.119,.155,o,.31,14),C(f*.094,.177,.117,.061,.148,.07,o,.24),C(f*.094,.086,.16,.071,.047,.092,a,.34);O(.005,.358,.019,.176,.046,16202309,.65,.164,18),C(0,.322,.187,.042,.042,.038,h,.78),C(.012,.338,.221,.009,.009,.007,a,1.22),C(0,.313,.229,.007,.007,.003,c,.31),D([0,.31,.227],[0,.287,.211],.0021,c),re(t,e),t.add(n),n.rotation.order="YXZ",n.position.set(0,.523,.041),C(0,0,0,.229,.181,.174,o,.34,22,14);for(let f of[-1,1]){D([f*.121,.085,-.007],[f*.191,.246,-.018],.092,o,.33,.006,9),D([f*.132,.101,.054],[f*.186,.224,.001],.055,l,.54,.002,8),C(.05*f,-.068,.145,.077,.051,.043,a,.43,12);for(let p=0;p<3;p++)D([f*.093,-.068+p*.014,.171],[f*(.24+.024*p),-.093+.034*p,.149],.0026,a,.62,.0011,4)}C(0,-.039,.194,.022,.014,.012,l,.72),D([0,-.05,.19],[0,-.07,.19],.0033,c);for(let f of[-1,1])D([0,-.07,.19],[.025*f,-.077,.188],.0035,c);re(n,e),n.add(s),s.position.set(0,.017,0);for(let f of[-1,1])C(.09*f,0,.151,.052,.057,.018,c,.34,14,9),C(.09*f,0,.157,.046,.049,.018,h,.71,14,9),C(.09*f,0,.17,.025,.045,.012,c,.3,12),C(.09*f-.014,.021,.183,.011,.012,.004,a,1.26);re(s,e),t.add(r),r.position.set(.188,.097,-.083);let d=[0,0,0];for(let f=1;f<=11;f++){let p=f*.215,g=[Math.sin(p)*.269,(1-Math.cos(p))*.182,Math.sin(p*.86)*.072];D(d,g,.045,f<9?o:a,.35,.045,9),C(...g,.045,.045,.045,f<9?o:a,.35,9,5),d=g}return re(r,e),(f,p,g,x=1.61)=>{let m=Math.max(0,Math.min(1,(5.4-Math.hypot(t.position.x-f,t.position.z-p))*.43)),u=Math.atan2(t.position.z-p,Math.max(f-t.position.x,.24));n.rotation.x=m*Math.min(.64,Math.atan2(1.61-x,Math.hypot(t.position.x-f,t.position.z-p))),n.rotation.y=m*Math.min(.81,Math.max(-.81,u))+.092*Math.sin(g*1.17),n.rotation.z=.058*Math.sin(g*.97)+m*.095*Math.cos(g*1.51),n.position.y=.522+.004*Math.sin(g*3.1)+.021*n.rotation.x,n.position.z=.041+.217*n.rotation.x,s.scale.y=1-.97*Math.exp(-(((g+1.41)%4.72-.23)**2)/.0055),r.rotation.y=-.18+.39*Math.sin(g*1.92),r.rotation.z=.124+.092*Math.sin(g*2.1)}}var vo=1576737,_i=15520435,wr=15540546,Bv=15430700,wa=1519956,Qf=16758322,Tr=i=>(i=Math.min(1,Math.max(0,i)),i*i*(3-2*i));function wp(i,e){let t=Tt.findIndex(w=>w[0]==="noodles"),[,n,,s,,r]=Tt[t],o=new Oe;o.position.set(n+1.052,0,s+.338),o.rotation.y=r,i.add(o);let a=(w,R,L,S,b,P=.38)=>C(w,R,L,S,S,S,b,P);C(.074,1.2,.125,.151,.002,.112,7154472,.16,16),C(1.052,1.221,.154,.109,.002,.087,4263978,.18,16),C(.406,1.304,-.315,.301,.373,.218,wa,.33,18,10);for(let w of[-1,1])D([.411+w*.162,1.537,-.143],[.404-w*.06,1.26,-.095],.032,_i,.5),D([.411+w*.172,1.521,-.14],[.404-w*.051,1.247,-.086],.012,wr,.61);O(.404,1.506,-.262,.195,.062,wr,.58,.187,18),a(.41,1.449,-.05,.052,Qf,.73),C(.41,1.435,.002,.009,.01,.003,vo,.44),D([.21,1.414,-.279],[.07,1.267,.092],.114,wa,.36,.095,12),C(.079,1.279,.118,.118,.09,.114,_i,.43,16,9);for(let w=-1;w<=1;w++)C(.081+w*.061,1.252,.198,.04,.044,.036,_i,.49);re(o,e);let c=new Oe;o.add(c),c.rotation.order="YXZ",C(0,0,0,.321,.254,.235,_i,.44,26,16);for(let w of[-1,1]){let R=w<0?Bv:4338249;D([.179*w,.126,-.044],[w*.269,.355,-.041],.131,R,.53,.011,12),D([.176*w,.127,.025],[w*.261,.317,-.019],.086,16745873,.67,.006,10),C(w*.16,.062,.029,.167,.168,.167,R,.51,20,12),C(w*.192,-.063,.187,.049,.02,.013,16023410,.69,12),C(.061*w,-.095,.208,.087,.064,.047,16772558,.55,12,8);for(let L=-1;L<=1;L++)D([w*.162,-.09+L*.017,.199],[w*(.364+L*.026),-.083+.052*L,.14],.0035,_i,.71,.0017,5)}C(0,-.058,.257,.028,.016,.014,10368326,.6),D([0,-.067,.253],[0,-.097,.255],.004,vo);for(let w of[-1,1])D([0,-.097,.255],[w*.032,-.111,.253],.0044,vo),D([w*.032,-.111,.253],[w*.058,-.1,.253],.0044,vo);O(0,.156,.013,.298,.077,wr,.59,.251,26),O(0,.13,.013,.292,.008,_i,.68,.29,26),C(0,.157,.295,.051,.039,.017,_i,.84,14,9),C(0,.158,.311,.022,.023,.006,wr,.68,12),a(-.289,.161,.054,.047,wr,.71);for(let w of[0,1])D([-.281,.172,.045],[-.43+.067*w,.242-.16*w,.021],.019,wr,.69,.045,6);re(c,e);let l=new Oe;c.add(l),l.position.y=.014;for(let w of[-1,1])C(w*.133,0,.204,.055,.062,.02,vo,.37,16,9),C(w*.133,0,.212,.046,.054,.02,Qf,.83,14,9),C(w*.13,.004,.224,.032,.048,.016,vo,.42,12,8),a(w*.13-.012,.024,.242,.012,16775391,1.19),a(w*.13+.014,-.019,.24,.005,_i,.97);re(l,e);let h=new V(.604,1.407,-.241),d=new V(0,1,0),f=new V,p=new V,g=new V,x=.334,m=.347;D([0,0,0],[0,x,0],.118,wa,.37,.102,12),a(0,x,0,.102,wa);let u=re(o,e);u.position.copy(h),D([0,0,0],[0,.218,0],.101,wa,.39,.086,12),D([0,.207,0],[0,.24,0],.09,wr,.62,.09,12),D([0,.233,0],[0,m,0],.082,_i,.43,.064,12);let _=re(o,e);C(0,0,0,.098,.092,.096,_i,.48,14,9);for(let w=-1;w<=1;w++)C(.034+.021*w,.037*w,.067,.044,.038,.039,_i,.53);for(let w of[-1,1])D([-.129,.07+w*.024,-.039],[.251,-.121+w*.008,.087],.011,7411233,.46,.006,8),D([-.107,.059+w*.023,-.032],[-.084,.048+w*.023,-.025],.012,Qf,.81,.012,8);for(let w=-3;w<=3;w++){let R=.217+.011*w,L=-.121-.005*w;D([R,L-.022,.094],[R,L+.014,.089],.0047,16767860,.71,.0047,5),D([R,L+.014,.089],[R,L-.021,.074],.0047,16766068,.69,.0047,5)}let y=re(o,e);for(let w=0;w<7;w++){let R;for(let L=0;L<=14;L++){let S=L/14,P=[(w-3)*.011+.006*Math.sin(11*S+w*.63)+.012*Math.sin(7*S)*(1-S),S,.013*Math.cos(w*2.32+S*4.84)];L&&D(R,P,.0047,w%2?16761936:16770956,.7,.0047,5),R=P}}let M=re(o,e);M.position.set(1.052,1.352,.154),C(0,0,0,.008,.015,.008,16764010,.93);let A=re(o,e);return(w,R,L,S)=>{if(o.visible=S<-20,!o.visible)return;let b=R.ctx?R.ctx.currentTime-R.zones[t].struck:-1,P=Tr((b-.37)/1.36)-Tr((b-2.92)/1.39),k=Math.max(0,1-Math.abs(b-.09)*11),N=.028+.385*P+.017*k,H=.065*P*Math.sin(5.2*b);M.scale.y=N,M.rotation.z=H,y.position.set(1.052-.217-N*Math.sin(H),1.473+N*Math.cos(H),.067);let j=Math.ceil((b-1.43)/.301),Y=b-1.43-j*.301;A.position.set(1.052-N*Math.sin(H)+.025*(j%2?1:-1),1.355+N-4.905*(Y+.284)**2,.185),A.visible=j>=0&&j<6&&Y>=-.284&&A.position.y>1.36,f.subVectors(y.position,h);let K=f.length(),X=(x*x-m*m+K*K)/(2*K);f.normalize(),p.set(.834,-.303,-.51).addScaledVector(f,-p.dot(f)).normalize(),g.copy(h).addScaledVector(f,X).addScaledVector(p,Math.sqrt(Math.max(0,x*x-X*X))),u.quaternion.setFromUnitVectors(d,f.subVectors(g,h).normalize()),_.position.copy(g),_.quaternion.setFromUnitVectors(d,f.subVectors(y.position,g).normalize());let se=Tr((b-.031)/.5)-Tr((b-1.18)/.95)+Tr((b-2.9)/1.1)-Tr((b-4.4)/.72);c.position.set(.409+.042*se,1.741-.049*se+.009*Math.sin(w*2.41),-.197+.034*se),c.rotation.y=.32*se+.089*P+Math.max(-.36,Math.min(.36,(6.59-L)*.29))*(1-se),c.rotation.x=.33*se+.081*P,c.rotation.z=-.077*P+.028*Math.sin(w*1.96),l.scale.y=1-.957*Tr((Math.sin(1.812*w+.63*Math.sin(1.122*w))-.982)*63)}}var Wn=104,_o=76,kl=3*Wn,zv=["0a0c27","1b1b4c","342464","572c8b","9341ad","eb427e","ff709c","ffb548","fff1a7","fffcf3","66f6f7","15cce6","2682c9","1a4294","6168ee","ba9cfb","c0205f","ff572f","931f58","ff9446","2fcdac","0c928f","096278","174668"].map(i=>4278190080|+("0x"+i.slice(4)+i.slice(2,4)+i.slice(0,2))),{sin:Ln,cos:Tp,floor:ni,round:bn,sqrt:Ep}=Math,kv={A:"7e0909097e",B:"7f49494936",C:"3e41414122",D:"7f4141413e",I:"41417f4141",K:"7f08142241",N:"7f0204087f",O:"3e4141413e",R:"7f09192946",S:"2649494932",T:"01017f0101",U:"3f4040403f",Y:"0304780403"};function Ap(){let i=new Uint32Array(kl*(_o+26)),e=new As(new Uint8Array(i.buffer),kl,_o+26);e.magFilter=ln,e.minFilter=kn,e.generateMipmaps=!0;let t=0;function n(p,g,x,m,u){p=bn(p),g=bn(g);let _=Math.max(0,p),y=Math.min(Wn,p+x);if(_>=y)return;let M=Math.min(_o+26-o,g+m);for(let A=Math.max(0,g);A<M;A++){let w=A*kl+t;i.fill(zv[u],w+_,w+y)}}function s(p,g,x,m,u){for(let _=-m;_<=m;_++){let y=bn(x*Ep(1-_*_/(m+.32)**2));n(p-y,g+_,2*y+1,1,u)}}let r=(p,g,x=8,m=2)=>{n(p-m,g,2*m+1,1,x),n(p,g-m,1,2*m+1,x),n(p,g,1,1,9)},o=_o;function a(p,g,x){n(0,0,Wn,26,0);for(let u of[0,1]){n(1,1+23*u,102,1,g);for(let _=0;_<3;_++)n(1+2*_,2+20*u+(u?-_:_),102-4*_,1,x)}let m=(Wn-12*p.length+8)/2;for(let u of p){if(u===" "){m+=6;continue}for(let _ of[1,0])for(let y=0;y<5;y++){let M=parseInt(kv[u].slice(2*y,2*y+2),16);for(let A=0;A<7;A++)M>>A&1&&n(m+y*2+_,6+A*2+_,2,2,_?2:A<3?9:g)}m+=12}r(4,13,g),r(99,13,g)}for(let p=0;p<3;p++)t=_o*kl+p*Wn,a(["DUSK RUN","STAR CAT","KOI BAY"][p],[6,10,7][p],[18,13,16][p]);function c(p,g){for(let m=0;m<6;m++)n(0,m*7,Wn,7,[2,3,4,5,6,7][m]);for(let m=0;m<21;m++)n((m*37+ni(p*3))%104,m*11%21,1,1,8);for(let m=-18;m<=17;m++){let u=bn(Ep(337-m*m));(m<0||m%4!==3)&&n(52-u,24+m,u*2+1,1,m<-6?8:m<0?7:m<7?19:6)}for(let m=0;m<Wn;m++){let u=bn(32+Ln(m*.29+p*.41)*2.2+7*Ln(m*.1-3)+Ln(m*.75)*.6);n(m,u,1,42-u,3),n(m,u,1,1,4)}for(let m=0;m<21;m++){let u=(m*5+ni(p*5))%105,_=m*7%11+3;if(u<29||u>73){n(u-2,42-_,5,_,1);for(let y=1;y<_-1;y+=3)n(u,42-_+y,2,1,m%2?5:11)}}n(0,42,Wn,34,0);for(let m=0;m<34;m++){let u=m+3,_=bn(1.7*u),y=bn(52+8*Ln(p*.94)*(1-m/34)**2),M=(116/u+p*3)%2>1;n(0,m+42,Wn,1,M?2:3),n(y-_,m+42,2*_,1,1);for(let A of[-1,1])n(y+A*_-1,m+42,2,1,M?5:6),M&&n(y+A*bn(u*.69),m+42,1+(m>>4),1,10)}for(let m of[-1,1])for(let u=0;u<3;u++){let _=((u/3+p*.556)%1)**2,y=52+m*(12+48*_),M=42+24*_,A=4+ni(_*44);n(y,M-A,1+ni(2*_),A,0),n(y-(m>0?3:0),M-A,4,2,10)}let x=bn(52+Ln(p*.94)*11);n(x-19,67,39,3,0);for(let m of[-1,1])n(x+m*14-3,61,7,7,0),n(x+m*14-2,69,5,g?7:3,g?10:16),n(x+m*14-1,69,3,g?4:2,g?9:5);for(let m=0;m<7;m++)n(x-10-m,49+m,21+2*m,1,6),m>0&&n(x-8-m,49+m,17+2*m,1,m<=2?14:2);n(x-18,55,37,10,16),n(x-19,56,39,2,6),n(x-18,59,37,5,0);for(let m of[-1,1])for(let u=0;u<3;u++){let _=x+m*(8+u*4);n(_-1,60,3,3,17),n(_-1,61,3,1,8)}n(x-3,61,7,3,9),n(x-15,65,31,1,5)}function l(p,g){n(0,0,Wn,_o,1);for(let _=0;_<5;_++)n(0,46+_*6,Wn,6,[13,3,14,4,5][_]);for(let _=0;_<66;_++){let y=103-(_*37+ni(p*(_%3+1)*7))%104,M=_*17%63;_%8===2?r(y,M,_%4?10:8,Ln(_+p*3)>0?2:1):n(y,M,1+(_%3===1),1,[14,9,11][_%3])}s(84,16,10,10,5),s(82,14,8,8,6);for(let _=-16;_<=16;_++){let y=16-.32*_;Math.abs(_)>9&&n(84+_,y-3,1,1,7),n(84+_,y+3,1,2,8)}s(17,22,7,7,8),s(20,19,6,6,1);let x=bn(49+Ln(p*1.33)*7),m=bn(34+3*Ln(p*3.1));for(let _=-2;_<=2;_++)n(x+5*_-1,m+18,3,6+bn(3*Tp(15*p+_)),_%2?11:8);s(x,m,22,21,10),s(x,m,21,20,13),s(x,m-1,19,18,12);let u=m-4;for(let _ of[-1,1])for(let y=0;y<10;y++){let M=x+_*(12-ni(y*.33));n(M-2-ni(y*.55),u-12+y,4+2*ni(y*.55),1,0),y>1&&n(M-1-ni(y*.55),u-12+y,2+2*ni(y*.55),1,y>4?6:7)}s(x,u+3,16,11,0),s(x,u+3,15,10,7);for(let _=-1;_<=1;_++)n(x+_*5-1,u-7+(_?1:0),3,_?4:5,17);s(x,u+10,12,5,9);for(let _ of[-1,1]){let y=x+_*7;p%3.6>.16?(n(y-2,u,5,6,0),n(y-1,u+1,2,2,9)):n(y-2,u+3,4,1,0),n(x+_*11-2,u+6,4,2,5),n(x+_*2-1,u+8,3,1,0),n(x+_*4,u+7,1,1,0)}n(x-1,u+6,3,2,0),s(x,m+15,26,6,0),s(x,m+15,25,5,12),n(x-23,m+12,47,4,10);for(let _=0;_<5;_++)n(x-19+9*_,m+13,3,2,(_+ni(p*9))%5===0||g?9:3);if(n(x-18,m-9,2,4,9),n(x-16,m-12,2,3,9),g){n(x+24,m-3,13,4,5);for(let _=0;_<6;_++)n(x+24+_,m+_,13-2*_,1,5);n(x+25,m-5,4,2,6),n(x+32,m-5,4,2,6),n(x+26,m-4,2,2,9)}}function h(p,g){for(let u=0;u<10;u++)n(0,u*8,Wn,8,[11,12,12,13,13,13,1,1,2,3][u]);for(let u=0;u<31;u++){let _=(u*31+ni(6*p))%114-10,y=u*11%16;n(_,y,4+u%9,1,u%2?10:11)}for(let u=0;u<12;u++){let _=u*9-1;s(_,73,8,5+u%4,0);for(let y=0;y<5+bn(3*Ln(u*2));y++)n(_+3*Ln(p*2+y*.5+u),70-3*y,4,4,22),n(_+4*Ln(p*2+y*.5+u)+2,70-3*y,2,2,20)}for(let u=0;u<11;u++){let _=u*41%100+2*Ln(p*3+u),y=68-(u*19+p*12)%66;s(_,y,2,2,11),s(_,y,1,1,13),n(_-1,y-1,1,1,9)}let x=bn(46+9*Ln(p*.95)),m=bn(37+5*Tp(p*2.5));for(let u=0;u<20;u++){let _=x-20-u,y=m+Ln(p*6+u*.1)*u*.42;for(let M of[-1,1])n(_,y+M*.39*u-3,1,7,u>13?8:17)}s(x-4,m-9,12,6,19),s(x-4,m+10,12,6,19),s(x,m,24,13,0),s(x,m,23,12,15),s(x+1,m-1,22,11,9),s(x+12,m-3,9,8,17),s(x-2,m-6,7,6,17),s(x-14,m,6,8,17),s(x+4,m+6,4,3,19);for(let u=0;u<3;u++)n(x-17+u*5,m-2,2,3,7);s(x+16,m-2,4,4,8),s(x+16,m-2,3,3,0),n(x+16,m-4,2,2,9),n(x+20,m+3,4,1,18),s(x-3,m+4,8,4,7),n(x-11,m+5,12,1,17);for(let u=0;u<3;u++){let _=(p*.87+u/3)%1,y=g?4:3,M=x+27+_*9,A=m+2-27*_;s(M,A,y,y,g?8:10),s(M,A,y-1,y-1,13),n(M-1,A-2,2,1,9)}}o=26;let d=-1;function f(p,g){let x=g.ctx?.currentTime??p;if(!(x>=d&&x-d<(g.inArcade?.046:.33))){d=x;for(let m=0;m<3;m++){t=m*Wn;let u=x-g.beats[m];[c,l,h][m](p,u>=0&&u<.64)}e.needsUpdate=!0}}return{texture:e,update:f}}var Bs=16750127,ks=16773071,Ta=3086130,tu=11617811,Vv=1235118,Gt=Math.sin,Dn=Math.cos,Vl=(i,e)=>Math.max(-e,Math.min(i,e)),os=i=>{let e=new Oe;return i.add(e),e},ss=1.318,zs=8.82,rs=ve*ss,Gl=2*(zs+rs);function eu(i){let e=(i+1.59)%Gl,t=0,n=ss,s=10.721;return e<rs?(t=e/ss,n=ss*Dn(t),s+=ss*Gt(t)):e<rs+zs?(t=ve,n=-ss,s-=e-rs):e<2*rs+zs?(t=(e-zs)/ss,n=ss*Dn(t),s+=ss*Gt(t)-zs):s+=e-Gl,{x:n+.243,z:s,yaw:-t}}function Gv(i,e){C(0,0,0,.155,.16,.343,Bs,1,20,14),C(0,-.041,.177,.149,.155,.148,ks,.51,16,10),O(0,.067,.207,.146,.057,Vv,.81,.14,18),C(0,.017,.344,.044,.048,.035,16760626,.82),C(0,.026,.378,.008,.007,.005,ks,1.4),C(.006,.002,.377,.008,.007,.006,Ta,.4),D([.006,.002,.377],[.006,-.023,.366],.003,Ta,.46),re(i,e);let t=os(i);t.position.set(0,.038,-.237);let n=[0,0,0];for(let s=1;s<=13;s++){let r=s/13,o=s>10?ks:s%3?Bs:tu,a=.054-.019*r,c=[.169*r*r,.383*(1-Dn(2.5*r))-.135*r,-.228*Gt(r*ve)+.032*r];D(n,c,a+.002,o,.52,a,9),C(...c,a,a,a,o,.52,9,5),n=c}return re(t,e),t}function Hv(i,e){let t=os(i),n=os(t),s=os(t);t.rotation.order="YXZ",t.position.set(0,.195,.252),C(0,0,0,.194,.158,.166,Bs,.53,24,14);for(let r of[-1,1]){D([r*.109,.085,-.017],[r*.159,.227,-.051],.081,Bs,.52,.005,10),D([r*.116,.101,.011],[r*.154,.202,-.021],.055,16749691,.57,.004,8),C(.047*r,-.05,.14,.072,.052,.041,ks,.62,14);for(let o=0;o<2;o++)D([r*.169,o*.032-.04,.061],[r*.121,o*.029-.052,.122],.015,tu,.41,.003),D([r*.078,-.062+o*.024,.169],[r*.232,-.092+o*.045,.127],.0024,ks,.74,.001,4)}for(let r=-1;r<=1;r++)D([r*.057,.128,.087],[r*.046,r?.079:.049,.16],.018,tu,.43,.002);C(0,-.033,.182,.02,.013,.012,9519946,.61),re(t,e);for(let r of[-1,1])C(r*.078,0,.142,.043,.049,.022,Ta,.34,14,9),C(r*.078,0,.148,.037,.042,.024,5365683,.71,14,9),C(r*.078,0,.16,.023,.038,.018,Ta,.35,12),C(r*.078-.009,.018,.177,.009,.009,.007,ks,1.15);return n.position.y=.021,re(n,e),C(0,0,0,.027,.023,.009,Ta,.29),C(0,-.012,.006,.017,.008,.005,16152717,.57),s.position.set(0,-.075,.167),re(s,e),{head:t,eyes:n,mouth:s}}function Wv(i,e){let t=[];for(let n of[-1,1])for(let s of[-1,1]){let r=os(i),o=os(i),a=os(i);C(0,-.047,0,.064,.104,n>0?.062:.081,Bs,.51),D([0,0,0],[0,-.18,0],.052,Bs,.47,.036,8),re(r,e),C(0,0,0,.041,.042,.041,Bs,.44),D([0,0,0],[0,-.114,0],.037,Bs,.49,.028,8),D([0,-.114,0],[0,-.18,0],.031,ks,.58,.032,8),re(o,e),C(0,0,.019,.043,.035,.062,ks,.56),re(a,e),t.push({s,f:n,hip:r,shin:o,paw:a,id:t.length,last:0})}return(n,s,r,o)=>{for(let a of t){let{s:c,f:l,hip:h,shin:d,paw:f}=a,p=(n/.596+(c>0?.5:0)+(l>0?.235:0))%1,g=Math.max(0,(p-.59)/.41),x=(g?g*g*(3-2*g)*.59-.295:.295-p)*.596*r,m=.035+.068*Gt(ve*g)**2*r,u=s-m,_=Math.atan2(x,u),y=l*Math.acos(Math.min(1,Math.hypot(u,x)/.36)),M=c*.091,A=l*.183;h.position.set(M,s,A),h.rotation.x=y-_,d.position.set(M,s-.18*Dn(h.rotation.x),A-.18*Gt(h.rotation.x)),d.rotation.x=-y-_,f.position.set(M,m,A+x),o(a.id,M,A+x+.019,m-.035,a.last>.59&&p<.4&&r>.2),a.last=p}}}function Cp(i,e,t,n,s){let r=os(i),o=os(r),a=Gv(o,e),{head:c,eyes:l,mouth:h}=Hv(o,e),d=Wv(r,e);r.traverse(R=>{if(!R.geometry)return;let{maps:L,position:S}=R.geometry.attributes;for(let b=0;b<S.count;b++)L.setXYZ(b,S.getZ(b),S.getY(b),28)});let f=Tt.length,p=eu(0);We("tabby",p.x,.41,p.z,6.7);let g=0,x=0,m=2.23,u=0,_=0,y=0,M=[rs-.128,rs+zs*.58,rs+zs+1.91,2*rs+zs+4.815,Gl],A=0,w=0;return(R,L,S,b,P=1.61,k=0,N=0)=>{let H=b.zones[f],j=b.ctx?.currentTime||0,Y=b.paused?0:Math.max(0,Math.min(.081,j-x));x=j;let K=w+M[A],X=K-g,{x:se,z:fe,yaw:de}=eu(g),Be=R-se,Xe=L-fe,J=Math.hypot(Be,Xe),we=(Be*Gt(k)+Xe*Dn(k))*Dn(N)+(.52-P)*Gt(N)>.52*Math.hypot(J,P-.52),he=P<1.08&&J<2.58&&we;y+=Vl((he?1:0)-y,Y*2.33);let De=he||J<1.35&&Be*Gt(de)+Xe*Dn(de)>.07||j<m?0:Math.min(1,Math.sqrt(X*6.7));u+=Vl(De-u,Y*4.2),g=Math.min(K,g+Y*u*.783),g>=K&&(A=(A+1)%M.length,A||(w+=Gl),m=j+2.64+A*.698);let{x:He,z:at,yaw:Ye}=eu(g),mt=ce*g/.596;r.position.set(He,0,at),r.rotation.y=Ye,o.position.y=.335+.009*u*Dn(mt*2)+.003*Gt(S*3.4),o.rotation.z=.052*u*Gt(mt),d(g,o.position.y,u,(st,Pe,I,T,G)=>{let ee=He+Pe*Dn(Ye)+I*Gt(Ye),ie=at+I*Dn(Ye)-Pe*Gt(Ye);s&&s[st].set(ee,ie,T),G&&n&&fo(ee,ie)==="puddle"&&n[st].set(ee,ie,S)});let U=Math.atan2(R-He,L-at)-Ye,Je=Math.max(0,Math.min(1,(5.83-J)*.57))*Math.min(1,(1+Dn(U))*1.86);_+=Vl(Je*Vl(Math.atan2(Gt(U),Dn(U)),1.06)-_,Y*4.34);let Te=(st=>Math.exp(-(((st-.222)/.208)**2)))(j-(H?.struck??-90));c.rotation.y=_+.072*Gt(S*1.65),c.rotation.x=-Je*Math.min(.61,Math.atan2(.815*(P-.52),J))-.094*Te+.03*Gt(S*1.87),c.rotation.z=.09*Gt(S*.938)+.16*Te+.125*y,l.scale.y=1-.967*Math.exp(-(((S+.722)%4.13-.29)**2)/.0041),l.scale.y*=1-.36*y*(.5+.5*Dn(S*2.78)),h.scale.y=.123+.86*Te,a.rotation.z=.37*Gt(2.007*S)+.184*u*Gt(mt),a.rotation.x=.161*Gt(1.43*S),t.set(He,at,Gt(Ye),Dn(Ye)),H&&(H.x=He,H.z=at,H.walk=g,H.calm=y)}}var yo=Math.PI*.814,Ip=4*23.18+2*yo,yi=(i,e,t)=>Math.max(e,Math.min(i,t));function Rp(i){let e=i%Ip;if(e<2*23.18)return[-23.18+e,.814,Math.PI/2];if(e<2*23.18+yo){let n=(e-46.36)/.814;return[23.18+.814*Math.sin(n),.814*Math.cos(n),Math.PI/2+n]}if(e<4*23.18+yo)return[3*23.18+yo-e,-.814,-Math.PI/2];let t=(e-4*23.18-yo)/.814;return[-23.18-.814*Math.sin(t),-.814*Math.cos(t),t-Math.PI/2]}function Pp(){let i=15.469999999999999,e=-7.71,t=.814,n=Math.PI/2,s=0,r=0,o=0,a=0,c=0,l=[23.18+13.94,3*23.18+yo+13.73],h=0,d=0,f=0,p=0,g,x,m=0;return(u,_,y)=>{p+=u,y+=4;let M=u&&g!=null?yi((_-g)/u,-2.02,2.02):0,A=u&&x!=null?yi((y-x)/u,-2.02,2.02):0,w=g==null;g=_,x=y;let R=Math.abs(A)>.83&&Math.abs(y-t+.68*A)<1.89&&Math.abs(_-e+.68*M)<2.09,L=l[h]+d-i;f=Math.max(0,f-u);let S=Math.abs(e-Rp(i)[0]);s+=yi((f||R||S>.63?0:Math.min(1.088,Math.sqrt(L*3.78)))-s,-u*2.48,u*2.22);let b=Math.min(L,s*u);i+=b,b===L&&(f=3.83,h&&(d+=Ip),h=1-h);let[P,k,N]=Rp(i),H=_-P,j=y-k,Y=Math.abs(H);Y>3.48||Math.abs(j)>2.61?c=0:!R&&!c&&Math.abs(j)<1.25&&(c=y>.09?-1:y<-.09?1:Math.sign(k)||1);let K=yi((3.48-Y)/2.51,0,1),X=c*yi(1.28+j*c,0,2.17)*K*K*(3-2*K);a+=yi(X-a,-1.62*u,1.62*u),R?m||(m=Math.sign(e-_-.37*M)||1):m=0;let se=m?yi(_+m*Math.max(1.23,(P-_)*m),-24.72,24.72):P,fe=yi(k+a,-1.29,1.29),de=w?1:Math.min(1,u*1.91/Math.max(1e-6,Math.hypot(se-e,fe-t))),Be=e+de*(se-e),Xe=t+de*(fe-t),J=Be-_,oe=Xe-y;if(Math.hypot(J,oe)<1.09){let He=Math.atan2(oe,J);Xe=yi(y+1.09*Math.sin(He),-1.29,1.29);let at=Math.sqrt(Math.max(0,1.09**2-(Xe-y)**2));Be=_+(Math.sign(J)||1)*at,Math.abs(Be)>24.93&&(Be=_-Math.sign(Be)*at)}let he=Math.hypot(Be-e,Xe-t),Ne=Math.atan2(Be-e,Xe-t),De=(he>u*.15?Ne:N)-n;return n+=yi(Math.atan2(Math.sin(De),Math.cos(De)),-u*3.91,u*3.91),u>0&&(r+=Math.min(he,u*2.52)),o+=yi(Math.min(1,he/Math.max(1e-4,u*.85))-o,-u*4,u*4),e=Be,t=Xe,{x:e,z:t-4,yaw:n,d:r,weight:o,clock:p,pause:f}}}var Hl=1905962,Mi=4857893,su=16742694,Xv=11745049,Sn=16773320,Lp=8532513,Dp=16729440,Wl=15406920,Up=10097714,Zt=16759858,Ea=1131104,Mo=236450,nu=1297854,iu=348772,{sin:rt,cos:Yt}=Math;function ii(i,e=0,t=0,n=0){let s=new Oe;return i.add(s),s.position.set(e,t,n),s}function Xn(i,e,t,n,s=.38){D(i,e,t,n,s,t,7)}function $t(i,e,t,n,s,r=.49){C(i,e,t,n,n,n,s,r)}function qv(i,e,t,n,s){for(let r=0;r<5;r++){let o=r*ce/5;C(i+rt(o)*n*.59,e+Yt(o)*n*.59,t,.412*n,.412*n,.004,s,.92,8,4)}$t(i,e,t+.004,n*.244,Zt,1)}function Yv(i,e){let t=ii(i,0,.683,.035),n=ii(t,0,.018,0);t.rotation.order="YXZ",C(0,0,0,.314,.27,.257,su,.51,28,18),C(0,-.109,.048,.289,.167,.217,Sn,.48,22,14);for(let s of[-1,1]){let r=(a,c,l)=>[s*a,c,l];D(r(.17,.135,0),r(.245,.346,-.042),.132,su,.43,.063,12),D(r(.245,.346,-.042),r(.274,.46,-.067),.065,Mi,.36,.009,12),$t(...r(.274,.459,-.067),.009,Mi),Ge(r(.111,.214,.096),r(.24,.397,-.009),r(.263,.39,-.013),r(.307,.16,.036),16756868,.59),Ge(r(.143,.221,.101),r(.247,.364,.023),r(.256,.36,.021),r(.282,.199,.067),11485508,.4),C(...r(.211,.201,.081),.06,.035,.031,Sn,.36),C(...r(.156,-.095,.144),.163,.106,.091,Sn,.48,16,10);for(let a=0;a<2;a++)D(r(.236,-.072-.055*a,.103),r(.375-.039*a,-.018-.111*a,.051),.083,Sn,.49,.005,10);C(...r(.058,-.074,.239),.104,.075,.099,Sn,.52,15,9),C(...r(.192,-.068,.238),.051,.022,.008,16745329,.48),D(r(.067,.116,.227),r(.153,.137,.188),.018,Sn,.51,.007);for(let a=0;a<2;a++)D(r(.213,.043-a*.037,.188),r(.269,.08-a*.045,.112),.012,Xv,.43,.004);let o=a=>r(.071*a,-.087-.018*rt(ve*a),.324+.013*rt(1.75*a));for(let a=0;a<5;a++)Xn(o(a/5),o((a+1)/5),.0048,Mi)}C(0,-.041,.332,.04,.025,.026,Hl,.11,14),C(-.011,-.03,.355,.011,.005,.003,Sn,.91),Xn([0,-.056,.344],[0,-.091,.328],.0045,Mi),Ge([-.027,.14,.22],[0,.187,.191],[.027,.14,.22],[0,.085,.249],Sn,.65),re(t,e);for(let s of[-1,1]){let r=s*.126;C(r,0,.23,.048,.063,.028,Mi,.22,16,10),C(r,0,.241,.039,.057,.023,Hl,.12,16,10),C(r,-.027,.258,.029,.018,.006,12739616,.49),$t(r-.012,.021,.264,.013,Sn,1.14),$t(r+.015,.002,.264,.005,Sn,.88)}return re(n,e),{head:t,eyes:n}}function Zv(i,e){let t=(a,c,l)=>[c*rt(a),l,c*.826*Yt(a)],n=[[.263,.014,Ea],[.282,.039,Zt],[.284,.054,Mo],[.215,.327,Mo],[.182,.399,nu],[.122,.452,Mo]];for(let a=0;a<28;a++)for(let c=1;c<n.length;c++){let l=a*ce/28,h=(a+1)*ce/28,[d,f,p]=n[c-1],[g,x]=n[c];Ge(t(l,d,f),t(h,d,f),t(h,g,x),t(l,g,x),p,.39)}C(0,.018,0,.263,.046,.218,Ea,.16),C(0,.378,-.107,.249,.128,.183,iu,.4,18,10),C(0,.426,-.115,.239,.097,.169,nu,.36,18,10);for(let a of[-1,1])C(.138*a,.176,.157,.066,.076,.033,iu,.39),D([.082*a,.215,.187],[.195*a,.212,.131],.014,nu,.55,.021),Xn([.131*a,.39,.145],[.093*a,.273,.176],.007,Sn),$t(.093*a,.271,.179,.016,Zt);Xn([0,.056,.237],[0,.388,.168],.012,iu);for(let a=0;a<3;a++)$t(0,.109+.102*a,.23-a*.019,.019,Zt,.66);C(0,.457,.021,.248,.072,.205,Up,.42,20),C(0,.477,.05,.24,.055,.203,Wl,.53,20),C(-.126,.436,.209,.048,.044,.046,Dp,.45),qv(-.126,.442,.251,.034,Sn);for(let a of[-1,1])C(.166*a,.344,-.04,.037,.095,.242,Lp,.28),Xn([.164*a,.392,-.13],[.178*a,.15,-.166],.018,Mi);C(0,.213,-.214,.204,.184,.103,Mi,.36,16,10),C(0,.257,-.235,.204,.12,.106,11421474,.36,16,10),Xn([0,.253,-.344],[0,.151,-.324],.024,14057783),$t(0,.198,-.346,.018,Zt,.72);for(let a of[-1,1]){let c=a<0?[-.393,.118,.139]:[.371,.342,.212],l=a<0?[-.287,.202,.022]:[.294,.213,.058];D([a*.166,.35,.018],l,.11,Mo,.38,.092,12),C(...l,.095,.091,.095,Mo,.4),D(l,c,.098,Mo,.36,.074,12);let h=c.map((d,f)=>d*.72+l[f]*.28);D(h,c,.086,Zt,.55,.076,12),$t(...c,.078,Mi,.22),$t(c[0]-a*.047,c[1]+.024,c[2]+.033,.036,Lp,.36)}re(i,e);let s=ii(i,0,.137,-.121),r=a=>[-.065*rt(a*ve),-.195*rt(a*ve)+.253*a*a,-.72*a],o=a=>.019+.142*rt(Math.PI*(.132+.865*a))**.81;for(let a=0;a<14;a++){let c=a/14,l=(a+1)/14,h=a>=9?Sn:a===8?15423010:su;D(r(c),r(l),o(c),h,.39,o(l),12),$t(...r(c),o(c),h,.42)}return re(s,e),s}function jv(i,e){let t=ii(i,-.393,.102,.139);for(let n of[-1,1])Xn([0,0,0],[.081*n,-.118,0],.008,Mi),O(0,-.257+.132*n,0,.085,.048,Hl,.27,.085,12),O(0,-.257+.126*n,0,.09,.014,Zt,1.09,.09,12);C(0,-.257,0,.134,.163,.134,16750639,1.57,22,14);for(let n=-3;n<=3;n++){let s=.136*Math.sqrt(1-(n*.209)**2);O(0,-.257+.034*n,0,s,.007,14706470,.67,s,22)}for(let n=0;n<8;n++){let s=n*ce/8,r=o=>[.136*Yt(o)*rt(s),-.257+.163*rt(o),.136*Yt(o)*Yt(s)];for(let o=0;o<8;o++)Xn(r(-1+o*.25),r(-.75+o*.25),.0033,Zt,.82)}for(let n=0;n<4;n++)Ce(0,-.253,0,ve*.5*n,()=>{C(0,-.023,.133,.043,.029,.012,6623788,.21,12,7);for(let s=-1;s<=1;s++)C(s*.036,.038-.017*s*s,s?.128:.133,.014,.02,.009,6623788,.19)});return $t(0,-.435,0,.019,Zt,1.03),O(0,-.479,0,.033,.087,Wl,.58,.012),re(t,e),t}function Jv(i,e){let t=ii(i,.371,.342,.212),n=[-.106,1.207,-.315],s=d=>n.map(f=>f*d);Xn(s(-.117),n,.013,10509092,.37),D(s(-.133),s(.045),.021,Mi,.36,.021),$t(...s(-.133),.028,Zt,.69);let r=ii(t,...n);re(t,e);let o=20,a=ce/o,c=(d,f,p=0)=>{let g=d*a,x=-.26*f**1.375-.023*f*rt(Math.PI*(d-Math.floor(d)))+p;return[rt(g)*f*.847,x,Yt(g)*f*.847]},l=[0,.18,.48,.71,.774,.893,.918,1];for(let d=0;d<o;d++){for(let f=1;f<l.length;f++){let p=l[f],g=l[f-1],x=f===6?Sn:f===4?Zt:f===1?Up:d%2?Wl:16006497;for(let m=0;m<2;m++){let u=d+m*.5,_=u+.5;Ge(c(u,p),c(_,p),c(_,g),c(u,g),x,f===6?.89:.51)}Xn(c(d,g,-.008),c(d,p,-.008),.007,9577026,.45)}for(let f=0;f<2;f++)Xn(c(d+f*.5,1),c(d+(f+1)*.5,1),.01,Zt,.86);if(Xn([.035,-.402,.105],c(d,.69,-.012),.0054,12548410,.39),$t(...c(d,1),.018,Zt,.91),d%2===0){let f=(p,g)=>c(d+.5+rt(p)*g*5.57,.58+Yt(p)*g,.003);for(let p=0;p<5;p++){let g=p*ce/5;Ge(f(g,.012),f(g+.427,.074),f(g,.129),f(g-.427,.074),Sn,.87)}$t(...f(0,0),.019,Zt,.98)}}O(0,.023,0,.051,.077,Mi,.52,.028),$t(0,.071,0,.029,Zt,.94),re(r,e);let h=ii(r,...c(13,1));return Xn([0,0,0],[0,-.164,0],.005,Zt,.94),$t(0,-.106,0,.027,Dp,.61),$t(0,-.163,0,.032,Zt,1.12),O(0,-.243,0,.042,.119,Wl,.65,.014),re(h,e),{stick:t,parasol:r,charm:h}}function $v(i,e){let n=[-1,1].map((s,r)=>{let o=ii(i),a=ii(i),c=ii(i);return O(0,-.133,0,.078,.257,Ea,.29,.088,12),re(o,e),$t(0,0,0,.078,Ea,.39),O(0,-.118,0,.059,.237,Ea,.37,.074,12),O(0,-.183,0,.076,.146,16744744,.57,.083,12),O(0,-.106,0,.089,.034,Zt,.68,.088,12),re(a,e),C(0,-.016,.041,.09,.078,.152,Zt,.61,16,9),C(0,-.054,.044,.093,.042,.155,Hl,.18,16,8),re(c,e),{i:r,s,thigh:o,knee:a,foot:c,prev:0}});return(s,r,o)=>{let{d:a,weight:c,yaw:l,x:h,z:d}=s;for(let f of n){let{i:p,s:g,thigh:x,knee:m,foot:u}=f,_=(a/.956+p*.5)%1,y=Math.max(0,(_-.6)/.4),M=(y?y*y*(3-2*y)*.6-.3:.3-_)*.956*c,A=.096+.107*rt(y*ve)**2*c,w=r-A,R=-Math.atan2(M,w),L=Math.acos(Math.min(1,Math.hypot(w,M)/.522)),S=g*.105;x.position.set(S,r,0),x.rotation.x=R-L,m.position.set(S,r-.261*Yt(x.rotation.x),-.261*rt(x.rotation.x)),m.rotation.x=R+L,u.position.set(S,A,M),u.rotation.x=.29*rt(y*ce)*c;let b=h+S*Yt(l)+(M+.042)*rt(l),P=d+(M+.042)*Yt(l)-S*rt(l);o(p,b,P,A-.096,f.prev>.6&&_<.4&&c>.31),f.prev=_}}}function Np(i,e,t,n){let s=ii(i),r=ii(s),o=Zv(r,e),{head:a,eyes:c}=Yv(r,e),l=jv(r,e),h=$v(s,e),{stick:d,parasol:f,charm:p}=Jv(r,e);s.traverse(y=>{let M=y.geometry?.attributes.maps;if(M)for(let A=0;A<M.count;A++)M.setZ(A,29)});let g=Tt.length,x=Pp(),m=new V,u=new V;We("fox",-7.71,.69,-3.186,9.73);let _=0;return(y,M,A,w)=>{let R=x(A,y.x,y.z),{x:L,z:S,d:b,yaw:P,weight:k,clock:N,pause:H}=R,j=w.zones[g],Y=Math.hypot(L-y.x,S-y.z);if(j&&(j.x=L,j.z=S,j.walk=b),s.visible=Y<37,!s.visible){t.fox.value.set(98,98,98,98),t.cap.value.set(98,98,98);return}s.position.set(L,0,S),s.rotation.y=P;let K=ce*b/.956,X=-Yt(K*2),se=.512+.019*k*X+.004*rt(3.07*N);r.position.set(.019*k*rt(K),se,0),r.rotation.z=.041*k*rt(K),r.rotation.y=.068*k*Yt(K),o.rotation.y=.223*rt(4*N)+.092*rt(K),o.rotation.x=.077*rt(2.2*N)+.091*k*rt(K*2-.317);let fe=Math.atan2(y.x-L,y.z-S)-P,de=Math.max(0,Math.min(1,(5.21-Y)*.51))*Math.min(1,(1+Yt(fe))*1.6),Be=de*Math.max(-1.16,Math.min(1.16,Math.atan2(rt(fe),Yt(fe))));_+=Math.max(-A*3.14,Math.min(A*3.14,Be-_)),a.rotation.y=_+.067*rt(N*1.67)-(1-de)*.93*rt(ve*H/3.83),a.rotation.x=-de*Math.atan2(y.y-1.21,Y)*.81+.023*k*rt(K*2+.4),a.rotation.z=.04*rt(N*1.98)-.056*_,c.scale.y=1-.962*Math.exp(-(((N+.13)%3.753-.79)**2)/.0061),d.rotation.x=.037*k*rt(K-.27)+.028*rt(N*2),f.rotation.x=-.102+.033*Yt(1.892*N),f.rotation.z=-.048+.042*rt(N*2.76),f.rotation.y=.068*rt(N*1.758),p.rotation.z=.17*rt(4.69*N)+.182*k*Yt(K),l.rotation.x=.24*k*rt(K-.621)+.063*Yt(2.7*N),l.rotation.z=-.133+.078*k*Yt(K),m.set(0,-.257,0),l.localToWorld(m),f.getWorldPosition(u),t.fox.value.set(L,S,m.x,m.z),t.cap.value.copy(u),h(R,se,(Xe,J,oe,we,he)=>{if(t.boots.value[Xe].set(J,oe,we),!he||Y>10.7)return;let Ne=fo(J,oe),De=Ne==="puddle"?.58+.42*pa(J,oe):0;De&&(t.bootWave.value[Xe].set(J,oe,M),n(J,oe,M,{spray:.67*De,film:0},P,Xe?1:-1,rt(P),Yt(P))),j&&w.pad(j,Ne,De)})}}var Fp=[[-1.46,7.564,6.943,2.094],[.191,6.798,6.817,1.725],[-1.397,6.692,6.866,1.203]];function Op(i,e,t){let n=[],s=[],a=new Float32Array(3);Jt([-3.6,10.074,5.01],[3.6,10.074,5.01],.47,.015,2102825);for(let[h,[d,f,p,g]]of Fp.entries()){let x=d-.312,m=x-.33,u=[x,f+.034,p],_=g*.133;D([m,9.604+.47*(m/3.6)**2,5.01],u,.008,16034150,.32);for(let y of[-1,1])D(u,[d,f+y*_,p],.009,16761214,.46);C(...u,.041,.048,.041,16752200,.94,8,4),h!==2&&We("silk",d+.342*g,f,p,8.48,h);for(let y=0;y<=32;y++)for(let M=0;M<24;M++){let A=n.length/3,w=M===23?A+1-24:A+1;n.push(y/32,ce*M/24,h),y&&s.push(A-24,w-24,A,A,w-24,w)}}re(i,e);let c=new Rt;c.setAttribute("position",new dt(n,3)),c.setIndex(s),c.boundingSphere=new Es(new V(0,7.37,6.62),2.6);let l=new pt(c,new Et({side:Wt,uniforms:{clock:t,breeze:{value:a},hoops:{value:Fp.map(h=>new Mt(...h))}},vertexShader:" uniform vec4 hoops[3];uniform float breeze[3],clock;varying vec4 cloth;varying vec2 tint;void main(){int i=int(position.z);vec4 ring=hoops[i];float u=position.x,v=position.y,id=position.z,f=breeze[i];float wave=4.22*clock-8.2*u-id*2.1;float tail=smoothstep(.71,1.,u);float rad=.133+.026*sin(5.83*u)-.049*smoothstep(.29,.815,u)+.083*tail;float bend=sin(wave)*(.033+.039*f)+sin(2.14*wave)*.009;float a=v+u*.223*cos(wave);float lift=u*(.069*f-.032+bend*.85);float sway=u*(.062+.073*f)*cos(.71*wave+id);vec3 p=ring.xyz+ring.w*vec3(u*(.969+.023*f)-tail*.137*(1.-abs(cos(v))),lift+rad*cos(a),sway+rad*sin(a)*(1.-.704*tail));float side=3.141593-abs(v-3.141593)-.5236;cloth=vec4(u,cos(side),id,sin(side));tint=vec2(.87+.12*sin(wave+v*2.)+.083*f,smoothstep(7.,37.,distance(cameraPosition,p)));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}",fragmentShader:" varying vec4 cloth;varying vec2 tint;float band(float x,float w){float a=fwidth(x)*.56+.001;return 1.-smoothstep(w-a,w+a,abs(x));}void main(){float u=cloth.x,y=cloth.y,id=cloth.z;vec3 ink=id<.5?vec3(1.,.096,.192):id<1.5?vec3(.046,.696,.881):vec3(1.,.566,.087);vec3 paper=vec3(1.,.922,.728),gold=vec3(1.,.694,.238),dark=vec3(.039,.046,.158);vec3 c=mix(ink,ink*.51+dark*.37,smoothstep(.08,1.,y));c=mix(c,paper,.78*smoothstep(.595,1.,-y));float gill=u+.057*y*y;if(gill>.307&&u<.791){vec2 q=vec2((u-.311)*10.98,y*1.92);float s=fract(q.y+.5*mod(floor(q.x),2.))-.5;float arc=fract(q.x)-.703+1.826*s*s;c=mix(c,ink*.34,.79*band(arc-.066,.164));c=mix(c,paper,.939*band(arc,.078));c=mix(c,gold,.68*band(arc+.234,.039));}if(u>.775)c=mix(ink*.78,paper,.829*band(sin(y*10.5+2.2*u),.26));c=mix(c,paper,band(u-.041,.016)+band(u-.773,.014)+band(gill-.288,.011));c=mix(c,gold,max(band(u-.014,.014),band(gill-.317,.009)));vec2 fin=vec2((u-.37)*11.,y+.334+(u-.37)*2.61);float edge=length(vec2(fin.x,fin.y*2.13));c=mix(c,gold,band(edge,.84));c=mix(c,ink*.61,band(edge,.662));c=mix(c,paper,.93*band(edge,.45)*band(fin.y,.057));vec2 eye=vec2((u-.166)*6.51,y-.142);float d=length(eye);c=mix(c,dark,band(d,.621));c=mix(c,paper,band(d,.536));c=mix(c,gold,band(d,.409));c=mix(c,dark,band(length(eye+vec2(.053,0.)),.319));c=mix(c,paper,band(length(eye-vec2(.058,.121)),.118));c*=tint.x*(.62+.495*abs(cloth.w));gl_FragColor=vec4(mix(c,vec3(.114,.106,.214),tint.y),1.);}"}));return i.add(l),h=>{for(let d=0;d<3;d++)a[d]=Pl(h,d)}}var ru=16767095,Xl=1776180,ql=16773575,Kv=12109397,Qv=5636081,ou=6478335,si=.388,Li=-.548,Ar=1.042,Er=i=>(i=Math.max(0,Math.min(1,i)),i*i*(3-2*i)),gn=(i,e,t,n,s=.498)=>D(i,e,t,n,s,t,10);function Vs(i,e,t,n){let s=r=>[i+Math.cos(r)*t,si+.009+.008*Math.cos(3*r),e+.79*t*Math.sin(r)];for(let r=0;r<12;r++){let o=r*.484;Ge([i,si+.01,e],s(o),s(o+.242),s(o+.484),r%2?2995844:4707210,.438)}if(n){for(let r=0;r<14;r++){let o=ce*(r+.5*Math.floor(r/7))/7,a=Math.cos(o),c=Math.sin(o),l=r<7?.848:.485;dn([i,si+.018,e],[a*t*l,t*(r<7?.419:.713),c*t*l],[-c*t*.276,0,a*t*.276],[0,-t*.144,0],r<7?16201598:16748718,.649,0,!0)}C(i,si+.082,e,.054,.052,.054,ru,1.017),ht(i,si+.112,e,16735620,.511,.176)}}function e_(){let i=e=>[e,2.016+.43*(1-(e/2.31)**2),-1.087+.22*Math.cos(1.1*e)];for(let e=-10;e<10;e++){let t=i(e*.231);gn(t,i((e+1)*.231),.026,7689522,.28);for(let a of[-1,1])dn(t,[.226*a,$(.022,.2),.064],[0,.079,-.026],[0,.032,.056],tt([3118948,4958057,7978345]),.475,0,!0);if(e%3===0)continue;let[n,s,r]=t,o=$(.27,.694);for(let a=0;a<13;a++){let c=a/13,l=.074-.047*c;C(n+l*.76*Math.sin(a*2.57),s-c*o,r+.044+l*.81*Math.cos(a*2.57),l,l*1.245,l*.956,tt([12424959,11299309,16231423,8545253]),.56+.266*c,6,4)}}}function t_(){Ke(0,0,3.806,1.332),v(0,.148,0,3.779,.298,1.281,5198443,.2,3),Ge([-1.789,si,-.5],[1.789,si,-.5],[1.789,si,.559],[-1.789,si,.559],ou,.67,-5.25);for(let i of[-1,1])v(0,.362,.587*i,3.8,.19,.153,5858936,.242,3),v(1.807*i,.36,0,.154,.186,1.141,5858936,.242,3),v(0,.414,i*.663,3.77,.022,.016,12887420,.537);for(let i=0;i<17;i++){let e=.223*(i-8);C(e,.456,.581,$(.128,.173),$(.047,.103),.108,tt([5462131,6517894,4409699]),.248,7,4),i%4===0&&C(e,.506,.572,.142,.045,.111,6334801,.413,8,4)}for(let i=0;i<24;i++){let e=$(-1.816,1.814);C(e,.51,-.401,.243,$(.189,.391),.226,tt([3557209,2518106,3760744]),.31,8,5);for(let t=-1;t<=1;t++){let n=$(.22,.593);dn([e,.57,-.331],[.187*t,n,-.084],[.065,-.014*t,.024],[0,.083,.126],tt([5673517,2647621,2182481,3374171]),.236,0,!1)}}Vs(-1.37,.196,.249,!0),Vs(-1.062,.35,.151),Vs(-.782,.29,.131),Vs(-.06,.298,.213,!0),Vs(.427,-.285,.174),Vs(.727,.328,.14),Vs(1.455,.219,.244,!0),Vs(1.146,.381,.174),Ue(.132,.666,.298,Qv,.749,2.41),Ue(-1.304,1.537,.316,16755765,1.026,2.35),Ue(1.108,1.243,.341,16764549,.707,1.654)}function n_(){O(-1.53,1.158,-.159,.106,1.563,Kv,.427,.09,12),C(-1.53,1.943,-.159,.093,.016,.093,ql,.564);for(let i of[.856,1.422,1.817,1.903])O(-1.53,i,-.159,.113,.038,14800757,.641,.114,12);gn([-1.788,1.723,0],[.116,1.66,0],.103,8760394);for(let i of[-1.69,-1.252,-.63,-.027]){let e=1.666-i*.033;gn([i,e,0],[i+.05,e,0],.115,14602615,.63)}for(let i=-2;i<=2;i++){let e=i*.026;gn([-1.662+e,1.862,-.016],[-1.401+e,1.555,.024],.018,11364649),gn([-1.414+e,1.86,.042],[-1.657+e,1.57,.057],.017,14527321)}C(.122,1.659,0,.012,.106,.106,ql,.739,14),C(.134,1.659,0,.007,.083,.083,4145185,.35,14);for(let i of[-1,1]){O(Li,.765,.152*i,.081,.778,8628816,.424,.075,10);for(let e of[.601,.932,1.116])O(Li,e,.152*i,.087,.031,15126889,.65);C(Li,1.156,.152*i,.078,.011,.078,ql,.72)}gn([Li,Ar,-.264],[Li,Ar,.264],.04,7225627),C(Li,Ar,.266,.042,.042,.012,ru,.734),C(-1.138,.497,0,.251,.231,.223,5726321,.214,9)}function i_(){gn([-.618,0,0],[.618,0,0],.114,10269768,.538);for(let e of[-.618,-.215,.412])gn([e,0,0],[e+.037,0,0],.126,16243829,.705);C(-.62,0,0,.016,.115,.115,15253880,.653),C(.622,0,0,.004,.109,.109,4077334,.335);let i=(e,t=.114)=>[.769-t*Math.cos(e),t*Math.cos(e),t*Math.sin(e)];for(let e=0;e<18;e++){let t=e*ce/18,n=(e+1)*ce/18,s=i(t),r=i(n);Ge([.617,s[1],s[2]],s,r,[.617,r[1],r[2]],12373598,.566),Ge(i(t,.09),s,r,i(n,.09),ql,.83)}}function s_(){C(0,.167,0,.22,.194,.179,4297530,.463,14,9),C(0,.347,0,.271,.168,.211,6667335,.598,20,12);for(let e of[-1,1]){C(.152*e,.465,.022,.105,.102,.107,6604614,.686,12,7),C(.189*e,.343,.149,.047,.024,.02,16749179,.894),C(.049*e,.389,.205,.009,.011,.008,Xl,.346,6,4),gn([0,.321,.211],[e*.054,.325,.209],.0068,Xl,.61),gn([e*.054,.325,.209],[e*.103,.346,.192],.0068,Xl,.61),C(.209*e,.113,-.005,.108,.109,.154,4492082,.551,10),gn([e*.138,.221,.076],[e*.18,.054,.2],.044,6667335);for(let t=-1;t<=1;t++){let n=e*(.19+.046*t);gn([e*.18,.055,.194],[n,.016,.224],.015,6667335),C(n,.016,.224,.023,.015,.024,16243560,.779,7,4)}}}function r_(){gn([1.46,.37,-.17],[1.258,1.677,-.095],.019,8109385);let i=[1.258,1.677,-.095],e=t=>[1.258+.544*Math.cos(t),1.465+.037*Math.cos(5*t)+.112*Math.sin(t),-.095+.483*Math.sin(t)];for(let t=0;t<14;t++){let n=t*ce/14,s=(t+1)*ce/14,r=e(n);Ge(i,r,e((n+s)/2),e(s),t%2?5357913:3713373,.667),gn(i,r,.006,14282107,.75),t%3===0&&C(r[0],r[1]-.021,r[2],.019,.041,.018,ou,.8,7,4,6.41)}}function Bp(i,e){let t=Tt.length,n=new Oe;n.position.set(-8.15,0,27.047),n.rotation.y=ve,i.add(n),en(4418,()=>Ce(-8.15,0,27.047,ve,()=>{t_(),n_(),r_(),e_(),C(1.087,.525,.023,.44,.283,.353,3757671,.32,11,7),C(1.087,.718,.023,.407,.099,.34,3759680,.426,11,6),We("clack",Li,Ar,0,8.78,t+1),We("frog",1.087,1.121,.138,8.321)})),re(i,e);let s=(x,m,u,_=n)=>{let y=re(_,e);return y.position.set(x,m,u),y},r=new Oe;r.position.set(1.087,.763,.044),r.rotation.y=-.24,n.add(r),s_(),re(r,e);for(let x of[-1,1])C(x*.153,0,0,.078,.079,.031,ru,.843,13,8),C(x*.153,.001,.016,.056,.067,.029,Xl,.358,12,8),C(x*.153-.015,.027,.044,.018,.019,.008,16777215,1.32,7,5);let o=s(0,.477,.114,r);C(0,0,0,.147,.135,.094,16771253,.524,15,9);let a=s(0,.176,.116,r);i_();let c=s(Li,Ar,0),l=(x,m,u)=>{let _=y=>[x*y,-m*y*y,0];for(let y=0;y<9;y++){let M=_(y/9),A=_((y+1)/9);gn(M,A,u,ou,.945),M[2]=A[2]=u*.89,gn(M,A,u*.284,15204332,1.12)}};l(.019,1,.016);let h=s(.137,1.625,0);l(.263,1,.038);let d=s(0,0,0),f=[];for(let x=0;x<3;x++){lo(0,0,0,.24,.007,8712186,.898);let m=s(.427,si+.007,0);m.rotation.x=ve/2,f.push(m)}let p=[];for(let x=0;x<9;x++)C(0,0,0,.016,.026,.015,14221311,1.17,6,4,6.41),p.push(s(0,0,0));let g=-.24;return(x,m,u,_,y)=>{let M=-9.237-u,A=27.003-_,w=Math.hypot(M,A);if(n.visible=w<47,!n.visible)return;let R=m.ctx?.currentTime||0,L=R-(m.zones[t]?.struck??-98),S=R-(m.zones[t+1]?.struck??-97),b=.311-.807*(Er(L/.47)-Er((L-.911)/.509))-.074*(Er((L-1.42)/.072)-Er((L-1.492)/.103));c.rotation.z=b;let P=Math.cos(b),k=Math.sin(b),N=(Li+.769*P-.156)/(P+k);h.scale.y=1.625-(Ar+.769*k+(P-k)*N-.026),h.scale.z=1+.176*Math.sin(x*29);let H=Er((L-.229)/.18)-Er((L-.949)/.192);if(d.visible=H>0,d.visible){let se=Ar+.883*k-.114*P;d.position.set(Li+.883*P+.114*k,se,0),d.scale.set(.44+.56*H,(se-si)*Math.min(1,(L-.229)*9),H)}f.forEach((se,fe)=>{let de=(L-.412-fe*.24)/.87;se.visible=de>0&&de<1,se.visible&&se.scale.setScalar(.156+de*1.364)}),p.forEach((se,fe)=>{let de=(L-.406-fe*.048)*2.71;se.visible=de>0&&de<1,se.visible&&(se.position.set(.427+.269*de*Math.sin(7*fe),si+.612*de*(1-de),.211*de*Math.cos(7*fe)),se.scale.setScalar(1.067-de*.76))});let j=S>=0&&S<.86?Math.max(0,Math.sin(S*12.19)):0;a.scale.set(1+.115*j,1+.241*j,1+.523*j);let Y=Math.max(0,1-Math.abs((x+.81)%4.88-2.35)*9);o.scale.y=1-.972*Y;let K=Er((5.262-w)/2.462),X=-.24+(Math.max(-.854,Math.min(.854,Math.atan2(M,A)))+.24)*K;g+=(X-g)*(1-Math.exp(-4.9*y)),r.rotation.y=g,r.scale.y=1+.011*Math.cos(x*3)+.038*j-.069*Math.exp(-(((L-1.518)/.12)**2)),r.rotation.z=j*.036}}var zp=2890288,Aa=16770741,bo=14784296,au=13250851;function o_(i,e,t){O(0,-.078,0,.047,.178,zp,.31),C(0,-.12,0,.123,.086,.123,7356718,.32),O(0,-.179,0,.208,.126,7356718,.41,.093,22),O(0,-.331,0,.263,.219,7356718,.36,.198,22),O(0,-.469,0,.317,.082,7356718,.31,.26,22);for(let[s,r]of[[-.186,.187],[-.225,.215],[-.403,.262],[-.515,.323]])O(0,s,0,r,.023,bo,.61,r,22);for(let s=0;s<22;s++){let r=(a,c,l)=>[Math.cos(a*ce/22)*l,c,Math.sin(a*ce/22)*l],o=[[-.186,.001],[-.191,.159],[-.406,.224],[-.526,.282],[-.526,.323],[-.484,.319],[-.419,.269],[-.391,.25]];for(let a=1;a<o.length;a++){let c=o[a-1],l=o[a];Ge(r(s,...c),r(s+1,...c),r(s+1,...l),r(s,...l),a<4?3282980:a===4?bo:7356718,a<4?.21:.47)}}for(let s=0;s<16;s++){let r=s*ce/16;for(let o of[-1,1]){let a=.244+o*.011;C(Math.cos(r)*a,-.32+o*.029,Math.sin(r)*a,.018,.019,.018,9655602,.47,6,4)}}re(i,t),C(0,-.475,0,.087,.133,.087,zp,.2);for(let s of[-1,1]){let r=[0,-.48,0];for(let o=0;o<56;o++){let a=[s*.024*Math.cos(o*.532),-.5-o*.0203,s*.024*Math.sin(o*.532)];D(r,a,.023,s<0?au:Aa,.47,.023,7),r=a}}O(0,-1.626,0,.067,.087,bo,.52);for(let s=0;s<15;s++){let r=ce*s/15;D([0,-1.633,0],[Math.sin(r)*.077,-1.762+.014*Math.cos(r*3),Math.cos(r)*.077],.015,s%3?au:Aa,.39,.021,5)}re(e,t)}function a_(i,e,t,n){let s=n%2===0,r=s?2657732:14828903,o=s?6810332:16760664;O(0,-.057,0,.005,.128,Aa,.67,.005,5),C(0,-.103,0,.021,.017,.021,bo,.68),C(0,-.187,0,.103,.086,.103,r,.57,18,9),O(0,-.223,0,.093,.068,r,.61,.106,18),O(0,-.265,0,.107,.023,o,.96,.093,18),Ri(0,-.276,0,.106,2639221,.54,18);for(let a=0;a<5;a++){let c=a*ce/5;Ce(Math.sin(c)*.103,-.185+.009*Math.sin(c*2),Math.cos(c)*.103,c,()=>{for(let l=0;l<5;l++){let h=ce*l/5;C(.018*Math.cos(h),.018*Math.sin(h),0,.012,.012,.005,Aa,.82,6,4)}C(0,0,.002,.011,.011,.007,bo,.78,6,4)})}re(i,t),O(0,-.28,0,.004,.211,bo,.59,.004,5),C(0,-.292,0,.024,.029,.024,au,.61),v(0,-.472,0,.089,.238,.005,Aa,.53);for(let a of[-1,1])Ce(0,-.466,a*.004,a<0?ve:0,()=>{Le(0,0,0,.077,.169,s?33:32,.88),v(0,-.103,.002,.071,.01,.002,r,.75)});re(e,t)}function kp(i,e){let t=[];return Tt.forEach(([n,s,r,o,a,c],l)=>{let h=n==="bronze";if(!h&&n!=="chimes")return;let d=new Oe,f=new Oe;d.position.set(s,r+(h?.345:.187),o),d.rotation.order="YXZ",d.rotation.y=c,d.add(f),i.add(d),h?o_(d,f,e):a_(d,f,e,s<0?0:1),t.push({id:l,arm:d,tag:f,big:h})}),(n,s)=>{let r=s.ctx?.currentTime||0;for(let{id:o,arm:a,tag:c,big:l}of t){let h=s.zones[o],d=r-(h?.struck??-99),f=d<0?0:Math.exp(-(l?.99:1.58)*d),p=Math.sin(n*1.78+o)+.46*Math.sin(n*.89+o*.52),g=f*Math.sin((l?5.8:10.4)*d);a.rotation.z=l?.138*g:.047*p+.197*g,a.rotation.x=l?.044*g:.037*Math.sin(n*1.671+o),c.rotation.z=l?-.248*f*Math.sin(d*4.29):.163*p-.52*f*Math.sin(d*8.71),c.rotation.y=l?0:Math.sin(n*2.18+o)*.48+.61*g}}}var Ca=1318971,ri=6057609,Ws=2488829,Xs=16724599,Ra=12909311,wo=16762459,Gs=9.58,Hs=20,So=12.76,Pt=(i,e,t)=>[Math.sin(e)*i,Math.cos(e)*i,t];function xn(i,e,t,n,s=.68,r=7){D(i,e,t,n,s,t,5,r)}function To(i,e,t,n,s=1,r=7,o=80){for(let a=0;a<o;a++)xn(Pt(i,a*ce/o,e),Pt(i,(a+1)*ce/o,e),t,n,s,r)}function c_(){for(let i of[-1,1])To(9.58,i*.63,.088,ri,.52),To(8.95,i*.63,.057,Ra,.75),To(9.62,i*.722,.063,Xs,1.19,9),To(8.84,i*.716,.036,Ws,1.04);for(let i=0;i<Hs;i++){let e=i*ce/Hs,t=(i+.5)*ce/Hs,n=(i+1)*ce/Hs;for(let o of[-1,1]){let a=o*.627;xn([0,0,a],Pt(Gs,e,a),.059,ri,.64),xn(Pt(1.073,e-.416,a),Pt(9.51,t,a),.016,Ra,.59),xn(Pt(1.073,e+.647,a),Pt(9.51,t,a),.018,ri,.83),xn(Pt(Gs,e,a),Pt(8.96,t,a),.036,ri,.77),xn(Pt(Gs,n,a),Pt(8.96,t,a),.036,ri,.77),xn(Pt(Gs,e,a),Pt(Gs,t,-a),.031,ri,.61)}xn(Pt(Gs,e,-.68),Pt(Gs,e,2.073),.079,ri,.68),xn(Pt(1.34,e,.729),Pt(8.83,e,.729),.042,Ws,1.22,9);let s=Pt(4.43,e,.773),r=Pt(i%2?6.62:5.63,t,.773);xn(s,r,.035,i%2?Xs:Ws,1.23),xn(r,Pt(4.43,n,.773),.034,i%2?Xs:Ws,1.23);for(let o=0;o<3;o++){let a=Pt(9.31,e+o*ce/(3*Hs),.753);C(...a,.084,.084,.075,wo,1.32,6,4,7)}}}function l_(){for(let i of[-1,1])for(let e of[-1,1]){let t=[i*5.064,-11.93,e*1.243],n=[0,.02,e*.658];xn(t,n,.309,ri,.53),xn([t[0],t[1],t[2]+.311],[0,0,n[2]+.32],.052,e<0?Xs:Ra,1.06),v(t[0],-11.31,t[2],1.133,1.921,1.17,ri,.47,7)}xn([0,0,-1.61],[0,0,1.41],1.24,Ca,.44),C(0,0,1.411,1.296,1.296,.12,2696020,.43,26,14,7),To(1.341,1.473,.08,wo,1.31),To(1.614,1.265,.047,Ws,1.18);for(let i=0;i<10;i++)xn(Pt(i%2?.515:1.048,i*ve/5,1.59),Pt(i%2?1.048:.515,(i+1)*ve/5,1.59),.085,wo,1.26);v(0,-12.268,0,27,1.016,8.32,2634313,.54,7),v(0,-11.741,4.185,27.05,.144,.143,Xs,1.14,7);for(let i=-6;i<=6;i++)v(2.08*i,-11.116,4.037,.086,1.36,.092,ri,.77,7),v(2.08*i,-10.415,4.037,.165,.21,.174,wo,1.19,7);for(let i of[-1,1])v(0,-11.046+i*.28,4.026,26.996,.061,.059,Ra,.63,7);for(let i of[-1,1])for(let e=0;e<3;e++){let t=i*(7.84+e*2.03);v(t,-10.819,1.089,1.87,1.979,3.087,Ca,.47,7),v(t,-10.768,2.665,1.66,1.47,.06,e%2?Xs:wo,.81,7),v(t,-10.714,2.736,.09,1.604,.087,Ca,.6,7),v(t,-9.748,1.087,2.026,.212,3.554,e%2?Ws:Xs,1.18,7)}}function h_(i){xn([0,0,0],[0,-.314,0],.065,ri,.79),v(0,-.341,0,1.396,.206,1.207,i,1.18,7),v(0,-.758,0,1.283,.649,1.098,7878753,.41,7),v(0,-.744,.566,1.237,.575,.067,16768422,1.067,7);for(let e=-1;e<=1;e++)v(e*.613,-.758,.611,.066,.661,.058,Ca,.51,7);for(let e of[-1,1])v(e*.638,-.767,0,.043,.519,.941,16768947,.88,7);v(0,-1.299,0,1.371,.469,1.188,i,.87,7),v(0,-1.581,0,1.097,.114,1.042,Ca,.53,7),v(0,-1.44,.602,1.318,.049,.036,Ra,1.15,7)}function f_(){for(let i=-8;i<=9;i++){let e=i*5.742,t=$(-12.061,-9.565),n=$(6.6,30.4);Math.abs(e)<12.21&&(n*=.39);let s=tt([Xs,wo,Ws,10976767]);$(0,1),uo(e,-So,t,5.726,n,4.92,s,i),v(e,n-So,t,5.87,.134,5.09,s,.913,7),i%2&&v(e-2.456,n*.5-So,t+2.482,.076,n,.052,s,1.043,7);for(let r=0;r<n/1.83;r++)for(let o=0;o<5;o++)$(0,1)>=.441&&($(0,1),$(0,1))}v(0,.27-So,-6.47,91,.608,1.42,ri,.31,7),v(0,.585-So,-5.733,91,.094,.073,Ws,1.048,7)}function Vp(i,e){let t=new Oe,n=new Oe,s=[];t.position.set(50.5,So,-4),t.rotation.y=-ve/2,t.add(n),i.add(t),en(572104,()=>{f_(),l_()}),re(t,e),c_(),re(n,e);let r=[];for(let o=0;o<Hs;o++){let a=o%4,c;r[a]?(c=r[a].clone(),n.add(c)):(h_([16725878,4646905,16750908,12478975][a]),c=r[a]=re(n,e)),c.position.set(...Pt(Gs,o*ce/Hs,1.526)),s.push(c)}return o=>{let a=o*ce/86;n.rotation.z=a;for(let c=0;c<Hs;c++)s[c].rotation.z=-a+.021*Math.sin(o*2.04+1.733*c)}}var cs=1319484,as=5796741,cu=15240770,Yl=16731004,oi=16769970,Zl=3597306;function Gp(i,e,t,n,s,r,o=.36,a=!1,c=28){let l=h=>[i+n*Math.sin(h*ce/c),e+n*Math.cos(h*ce/c),t];for(let h=0;h<c;h++)D(l(h),l(h+1),s,a&&h%(c/4)<2?oi:r,o,s,7)}function u_(i,e,t){Gp(i,e,t,.286,.078,16731172,.48,!0),Gp(i,e,t,.425,.012,oi,.41);for(let n=0;n<4;n++){let s=ce*n/4+.2;D([i+.34*Math.sin(s),e+.34*Math.cos(s),t],[i+.436*Math.sin(s),e+.436*Math.cos(s),t],.019,oi,.57)}}function Wp(i,e,t,n){O(i,e+.158,t,.102,.108,cs,.33,.068,8),C(i,e,t,.157,.168,.155,n,1.22,12,8),ht(i,e,t,n,1.18,.456)}function d_(){v(31.61,.087,-4.01,.26,.176,48.74,as,.28,5);for(let i=-12;i<=12;i++){let e=-4.02+i*2.024;if(v(31.598,.625,e,.127,1.141,.128,cs,.23),v(31.598,.259,e,.207,.339,.19,as,.27),v(31.598,1.174,e,.16,.054,.178,cu,.58),i%3===0&&(C(31.598,1.253,e,.085,.118,.084,oi,1.18),Ue(31.494,1.207,e,16758902,.739,3.814),ht(31.536,1.278,e,16759416,.839,.451)),i!==12){for(let t of[.472,.74])Jt([31.587,t,e],[31.587,t,e+2.024],.098,.017,as);(i+2)%5===0&&Ce(31.427,0,e,-ve/2,()=>u_(0,.787,0))}}v(31.581,1.084,-4.01,.11,.093,48.74,9522226,.43,5),v(31.508,1.049,-4.01,.027,.024,48.74,Zl,.82);for(let i=0;i<4;i++){let e=25.26+i*2.1;v(e,.641,-28.42,.084,1.062,.086,as,.21),i%2&&C(e,1.207,-28.42,.105,.106,.108,oi,1.08)}v(28.192,.084,-28.42,7.431,.17,.391,as,.19);for(let i of[.379,.746,1.113])v(28.15,i,-28.42,7.342,.057,.061,as,.28);Ke(28.214,24.171,7.578,7.689),v(28.031,1.017,20.508,7.517,2.071,.336,cs,.27,3),v(28.013,2.062,20.486,7.353,.122,.414,as,.22);for(let i=0;i<9;i++)Ce(25.026+.712*i,1.246,20.311,ve,()=>Le(0,0,0,.551,.815,32+i%4,.77));Ue(28.061,1.673,19.878,5872127,1.038,4.19)}function p_(i,e){Ce(26.868,0,i,ve/2,()=>{let t=e<0?Zl:Yl;Ke(0,.038,14,.312),v(0,1.779,0,13.998,3.527,.289,3162208,.26,5),v(0,3.372,.651,14.21,.163,1.93,cs,.33),v(0,3.293,1.591,14.21,.139,.135,t,.71);for(let n=-6;n<=6;n++){let s=n*1.042;if(n%2===0){let r=(n+6)/2+(e<0?0:7);C(s,1.997,.17,.744,.744,.058,1320253,.33,36,6),lo(s,1.997,.23,.688,.059,cu,.65),lo(s,1.997,.282,.624,.017,oi,.64),lo(s,1.997,.267,.738,.013,t,.91),_0(s,1.997,.237,.658,3.6+r*.02);for(let o=0;o<12;o++){let a=ce*o/12;C(s+.687*Math.sin(a),1.997+.687*Math.cos(a),.289,.021,.021,.022,oi,.94,6,4)}Ue(s,1.83,.485,e<0?4448255:16739730,.53,2.49),We("porthole",s,1.91,.351,5.35,r)}else v(s,1.164,.248,.271,2.37,.219,cs,.2),v(s,1.784,.377,.092,.932,.021,t,.89)}for(let n=-3;n<=3;n++){let s=n*2.021;v(s,3.196,.832,.082,.201,1.689,as,.18),Wp(s,2.904,1.271,n%2===0?oi:t),Ue(s,2.605,.999,n%2===0?16756306:t,.887,3.712);for(let r=0;r<5;r++){let o=4.893+r*2.775;v(s,o,-.002,1.318,1.677,.159,cs,.31),Le(s,o,.081,1.158,1.503,-1,$(.069,.453),r%2?16757344:t,1),v(s,o,.108,.054,1.523,.054,cs,.34)}}for(let n of[-1,1]){let s=n*5.269;Ke(s,.547,.576,.578),O(s,.408,.55,.274,.799,10901558,.31,.321,12,5);for(let r of[.119,.681,.796])O(s,r,.55,.326,.05,as,.36,.326,12);for(let r=0;r<3;r++){let o=2.093*r;C(s+.151*Math.cos(o),.809,.539+.151*Math.sin(o),.139,.092,.112,r===1?Yl:oi,.524)}}Ds(0,.563,1.947),Ue(0,1.262,1.123,t,.721,3.412)})}function m_(i,e,t){let r=e-i,o=.758;Jt([30.943,5.713,i],[30.943,5.713,e],o,.022,cs);for(let a=1;a<16;a++){let c=a/16,l=i+r*c,h=5.713-4*c*(1-c)*o;if(a%2===0){let d=[16726888,16757829,5629163,oi][a/2%4];for(let f of[-1,1])Ge([30.943,h,l],[30.943,h+(.25-c*.5)*f,l+f*.476],[30.943-.106,h-.521,l+f*.144],[30.943-.183,h-.733,l+.136],d,.656)}else{let d=a%4===1?16762997:t<0?Zl:Yl;Wp(30.943,h-.221,l,d),a%4===1&&Ue(30.943,h-.31,l,d,.476,3.659)}}}function Hp(i,e){Ke(30.943,i,.289,.285),O(30.943,2.851,i,.104,5.711,4673894,.34,.071),O(30.943,.263,i,.161,.474,cs,.19,.151);for(let s of[.547,1.412,5.622])O(30.943,s,i,.114,.074,cu,.61);C(30.943,5.845,i,.152,.192,.15,oi,1.18);let n=e<0?Zl:Yl;v(30.943,3.117,i,.15,1.23,.174,n,.98),ht(30.943,5.823,i,oi,1.64,.49),ht(30.943,3.104,i,n,1.62,.224),Ue(30.943,2.739,i,n,1.15,4.247)}function Xp(i,e){d_();for(let t of[-1,1]){en(83127+t,()=>p_(-4+t*10.5,t));let n=-4+t*4.735,s=-4+t*23.11;Hp(n,t),Hp(s,t),m_(n,s,t),We("surf",31.544,1.281,t*13.4-4,13.912),re(i,e)}We("wheel",34.2,3.8,-4,15.979)}var Ao=16001607,ls=16570006,Eo=16757549,Ia=1251385,g_=16738694,Yp=1466775,x_=3599351,jl=10682367;function Di(i,e,t,n,s,r=.97){C(i,e,t,n,n,n*.582,s,r,10,7)}function v_(i,e,t,n){Ge([i,e,t],[i+.179*n,e-.028,t+.014],[i+.174*n,e-.035,t+.015],[i,e-.079,t],Ao,1),Di(i,e+.006,t,.022,Eo,1.09)}function qp(){C(-.092,-.058,0,.309,.206,.071,1611479,.78,26,14),C(-.092,-.135,.008,.285,.143,.063,ls,.78,22,12),D([.064,-.059,0],[.317,.052,0],.109,1611479,.83,.046,12),D([.315,.03,0],[.213,.171,0],.039,1611479,.89,.065,12),D([.315,.04,0],[.434,.138,0],.049,1611479,.91,.055,12),C(.204,.178,.002,.074,.065,.058,1611479,.97),C(.437,.147,0,.061,.06,.056,1611479,.97),C(.067,-.119,.067,.104,.052,.027,Yp,.96,16),Di(-.223,-.03,.068,.041,Ia,.63),Di(-.237,-.017,.091,.013,ls,1.31),C(-.181,-.092,.074,.047,.022,.013,g_,1.08,14);for(let e=0;e<5;e++)Di(-.046+e*.044,.056+.016*Math.sin(e*1.68),.062-e*.004,.016-e*.0017,jl,.98);for(let e=0;e<6;e++){let t=n=>[-.366+.014*n,-.085-.017*Math.sin(n*ve/6),.046+.001*n];D(t(e),t(e+1),.006,Ia,.83)}}function __(){for(let i of[-1,1]){let e=t=>[i*(.132*t*t+.017*t),.347*t-.257*t*t,0];for(let t=0;t<8;t++)D(e(t/8),e((t+1)/8),.019-t*.0015,jl,1.14);Di(.169*i,.049,0,.022,jl,1.12),Di(.104*i,.187,0,.024,x_,1.2)}Di(0,.233,0,.034,jl,1.24)}function y_(){for(let i=0;i<5;i++)O(0,-.223+.098*i,0,.163-i*.013,.099,i%2?ls:Ao,.96,.15-i*.013,16);O(0,.219,0,.155,.037,Ia,.78,.155,16),O(0,.298,0,.097,.139,16760640,1.25,.097,12),C(0,.298,.083,.056,.058,.023,ls,1.42);for(let i of[-1,1])v(.094*i,.299,.044,.022,.153,.037,Ia,.67);O(0,.413,0,.152,.108,Ao,.98,.022,16),Di(0,.472,0,.027,Eo,1.17);for(let i of[-.121,.075])C(0,i,i<0?.149:.121,.031,.039,.017,Ia,.73);for(let i of[-1,1])C(.192*i,-.252,.012,.137,.083,.06,Yp,.78),C(.331*i,-.261,.012,.092,.06,.049,3301766,.84)}function M_(){v(-.025,.111,0,.023,.601,.024,Eo,.93),v_(-.025,.441,0,1);for(let i of[-1,1]){let e=(t,n)=>{let s=(i<0?.319:.347)*(1-t)+.007;return[-.025+i*(.032+s*n),-.082+t*(i<0?.422:.363),.021+.059*Math.sin(t*ve)+n*.015]};for(let t=0;t<9;t++){let n=t/9,s=(t+1)/9;Ge(e(n,0),e(n,1),e(s,1),e(s,0),i<0?ls:t%4===2?Ao:16754739,.829)}}Ge([-.417,-.129,0],[.451,-.129,0],[.264,-.317,0],[-.29,-.317,0],12985675,.89),v(.012,-.129,.025,.869,.028,.031,ls,.96);for(let i=-2;i<=2;i++)Di(.113*i,-.196,.011,.031,ls,1.07)}function b_(){let i=(e,t)=>[.267*Math.sin(e)*Math.cos(t),.16+.277*Math.sin(t),.069*Math.cos(e)*Math.cos(t)];for(let e=0;e<10;e++){let t=(e/10-.5)*ve,n=t+ve/10;for(let s=0;s<9;s++){let r=-1.092+s*.293;Ge(i(t,r),i(n,r),i(n,r+.293),i(t,r+.293),e%2?ls:e%4?Eo:Ao,.98)}}for(let e of[-1,1])D([e*.135,-.067,0],[e*.05,-.243,0],.009,Eo,1.07);v(0,-.088,0,.266,.051,.041,Ao,.93),v(0,-.272,.01,.158,.106,.098,10043939,.9),v(0,-.226,.013,.188,.03,.109,Eo,1.1),Di(0,-.267,.068,.021,ls,1.15)}function Zp(i,e,t){let n=[0,2,1,0,2,3,1,2,3,0,3,1,2,3],s=[qp,y_,M_,b_].map(o=>{let a=new Oe;return o(),re(a,e),o===qp&&(__(),re(a,e).position.set(-.117,.111,.012)),a}),r=[];return Tt.forEach(([o,a,c,l,h,d,f],p)=>{if(o!=="porthole")return;let g=n[f],x=s[g].clone();i.add(x),x.position.set(a-.049,1.997,l),x.rotation.order="YXZ",x.rotation.y=d,(f===0||f===7||f===9)&&(x.scale.x=-1),r.push({index:p,type:g,id:f,item:x})}),(o,a,c,l)=>{for(let{item:h,index:d,type:f,id:p}of r){if(h.visible=c>24.24&&Math.abs(h.position.z-l)<25,!h.visible){t[p]=0;continue}let g=a.ctx?a.ctx.currentTime-a.zones[d].struck:-1,x=t[p]=g>0&&g<3?Math.exp(-1.85*g)*(1-Math.exp(-48*g)):0,m=o*1.932+p*2.1,u=Math.sin(m);h.position.y=1.997+(f===1?0:(f===3?.047:.028)*u+.048*x),h.rotation.z=f===1?0:(f===2?.091:.058)*Math.cos(m*.78)+.112*x,f===0&&(h.children[1].scale.y=.732+.187*Math.sin(m*1.73)+.562*x)}}}var qs=4584191,Jl=1057340,lu=16774869,jp=16729379;function S_(i,e,t){let n=[16752159,lu,jp][i%3],s=i%3===1?jp:lu;C(.009,0,0,.312,.135,.116,n,1,24,14);for(let h of[-1,1]){C(.226,.029,h*.095,.041,.041,.025,16764527,.74),C(.23,.031,h*.102,.034,.034,.025,1184051,.68),C(.241,.043,h*.124,.009,.009,.006,lu,.91),Ge([.111,-.006,h*.114],[.051,-.009,h*.104],[-.082,-.124,h*.217],[-.001,-.11,h*.194],16756316,.71);for(let d=0;d<3;d++)D([.086,-.014,h*.114],[-.06+d*.026,-.12,h*.203],.004,s,.8,.002,4);Ge([-.201,.051*h,0],[-.374,.124*h,0],[-.384,0,0],[-.199,0,0],n,.69),Ge([-.374,.124*h,0],[-.498,.169*h,0],[-.411,0,0],[-.384,0,0],s,.75);for(let d=0;d<3;d++)D([-.236,.021*h,h*.005],[-.485+.025*d,(.158-.049*d)*h,h*.006],.006,n,.81,.003,4)}Ge([.067,.125,0],[-.065,.192,0],[-.231,.053,0],[-.112,.062,0],16749617,.78),C(.315,-.02,0,.018,.014,.03,13845034,.7,8,5);let r=re(e,t),{position:o,normal:a,surface:c,maps:l}=r.geometry.attributes;for(let h=0;h<o.count;h++){let d=o.getX(h),f=o.getY(h),p=o.getZ(h),g=.938+.939*d;c.getW(h)===1&&(o.setXYZ(h,d,f*g,p*g),a.setXYZ(h,a.getX(h)-.939*(f*a.getY(h)+p*a.getZ(h))/g,a.getY(h)/g,a.getZ(h)/g)),l.setXYZ(h,d,f,16+i)}return r.geometry.boundingSphere.radius+=.17,r.scale.setScalar(i===0?1.045:$(.678,.84)),r}function Jp(i,e){Ce(-32.084,0,-4,ve/2,()=>{v(0,1.532,-.73,6.511,3.138,.139,Jl,.31),Le(0,1.806,-.642,6.305,2.376,-2,1,qs,15),v(0,.431,.007,6.503,.852,1.346,Jl,.34,3);for(let s of[-3.21,3.21])v(s,1.763,0,.138,2.51,1.41,Jl,.36),v(s,1.765,.692,.047,2.374,.061,qs,.89);for(let s of[.794,2.991])v(0,s,.004,6.647,.142,1.444,Jl,.39),v(0,s,.732,6.51,.032,.029,qs,1.28);for(let s of[-2.3,0,2.3])v(s,2.902,.051,1.827,.058,.16,qs,1.26),Ue(s,1.829,.224,qs,1.232,3.742),ht(s,2.811,.272,qs,1.46,.214);for(let s=0;s<132;s++){let r=$(-3.097,3.097),o=$(.052,.231);C(r,.872,$(-.477,.487),o*1.36,o*.64,o,tt([2371677,7695757,4812678,7037320]),.45,7,4)}for(let s=0;s<48;s++){let r=$(-3.08,3.08),o=$(-.448,.015),a=$(.147,.557)+.493*(Math.abs(r)>2.41),c=tt([2538131,758406,4255152,1476974]),l=$(-.153,.198);Ge([r-.051,.857,o],[r+.052,.857,o],[r+l+.045,.881+a*.752,o-.058],[r+l-.04,.889+a*.711,o-.075],c,.61),D([r+l,.863+a*.67,o-.064],[r+l-.062,.855+a,o-.063],.052,c,.58,.002,4)}v(0,2.795,0,6.354,.018,1.325,qs,.52,-5);for(let s of[-2.63,2.211,-1.254])for(let r=0;r<21;r++){let o=$(.011,.029);C(s+$(-.068,.068),.862+r*.092,-.327,o,o,o,qs,.92,7,5,-6-r)}for(let[s,r,o]of[[-2.771,.782,.25],[2.818,.932,.168],[1.56,.377,.454],[-.739,.321,.451]]){let a=(c,l,h,d,f,p)=>{let g=[c+Math.sin(d)*f,l+Math.cos(d)*f,h+$(-.058,.065)],x=[16749951,16470638,11346253,8721734][p],m=.017+.008*p;if(D([c,l,h],g,m,x,.67,m*.84,6),C(...g,m,m,m,x,.72,7,4),p)for(let u of[-1,1])a(...g,d*.64+u*$(.23,.918),f*.726,p-1)};for(let c=-1;c<=1;c++)a(s+c*.064,.878,o,c*.551,.371*r,3)}We("bubbles",.11,1.789,.821,7.611)}),re(i,e);let t=new Oe,n=[];t.position.set(-32.084,0,-4),t.rotation.y=ve/2,i.add(t);for(let s=0;s<11;s++)n.push(S_(s,t,e));return s=>{for(let[r,o]of n.entries()){let a=r%4,c=s*(.167+a*.022)+a*1.672,l=c+.112*Math.sin(2*c)+ce*Math.floor(r/4)/(a===3?2:3),h=Math.sin(l),d=Math.cos(l),f=2.428-.089*a;o.position.set(f*d,1.248+a*.435+.038*Math.sin(s*.681+.99*d),.353*h),o.rotation.y=Math.atan2(-.353*d,-f*h),o.rotation.z=.057*Math.cos(s*.681+.99*d)}}}var Ui=1972266,Cr=16770222,Kp=1472874,qn=16759124,Qp=14497596,w_=9844775,T_=11526244,e1=[];function Ni(i,e,t,n,s=.43){D(i,e,t,n,s,t,8)}function E_(i,e,t,n){O(i,e+.132,t,.096,.262,n,.435,.098,16);for(let s of[.029,.241])O(i,e+s,t,.102,.026,qn,.59,.102,16);C(i,e+.261,t,.101,.016,.101,n,.56,16),Le(i,e+.131,t+.1,.119,.126,35,.847)}function $p(i,e,t,n,s=!1){let r=s?.159:.108,o=s?.216:.157;C(i,e+.015,t,r*1.22,.023,r*1.22,Ui,.28,18),O(i,e+.036,t,r*1.12,.026,n,.54,r*1.27,18),C(i,e+.049,t,r*1.266,.013,r*1.266,n,.53,18),O(i,e+.061+o*.5,t,r*.707,o,n,.511,r,22);for(let a of[.105,.805,1])O(i,e+.057+o*a,t,r*(.737+.29*a),.012,qn,.67,r*(.737+.29*a),22);C(i,e+.051+o,t,r,.014,r,6525753,.66,22);for(let a=0;a<7;a++){let c=a*2.4;C(i+r*.741*Math.sin(c),e+o+.061,t+r*.738*Math.cos(c),.018,.005,.012,T_,.69,6,3)}for(let a of[-1,1])dn([i,e+.092,t+r*.89],[a*r*.43,r*.396,-.001],[.016,a*-.016,0],[0,0,.009],Cr,.824);di(i,e+.067+o,t,s?.372:.241)}function t1(i){let e=i>0?Kp:3430041;e1.push([Tt.length,i,e]),We("kettle",.229,1.46,.509,5.62),C(0,1.762,-.124,.744,.729,.039,qn,.611,44,29),C(0,1.762,-.106,.697,.691,.044,2175582,.468,44,29),C(.268,1.989,-.062,.207,.207,.021,16767889,1.091,30,19),ht(.269,1.986,.009,16758355,.947,.226);for(let t=0;t<4;t++){let n=-.546+.083*t;Ni([n,1.227,-.038],[n+.084,2.05+.078*t,-.038],.012,5346677);for(let s=0;s<6;s++)dn([n+.066,1.719+.072*s+.041*t,-.028],[(s%2?1:-1)*.154,.106,.021],[.017,.033,0],[0,.044,.021],s%2?10209125:3318916,.641)}for(let t of[-1,1]){for(let n=0;n<2;n++){let s=1.397+n*.468;v(1.269*t,s,.026,1.037,.056,.388,w_,.51,5),v(1.269*t,s-.029,.201,1.037,.017,.032,qn,.92);for(let r=0;r<4;r++)E_((.899+.247*r)*t,s+.028,.031,[e,Qp,5523570,4690796][(r+n+(t>0?2:0))%4])}v(1.256*t,1.147,.559,1.011,.063,.648,6038823,.37,5),v(1.256*t,1.183,.867,1.011,.024,.023,qn,.52);for(let n=0;n<2;n++)$p(t*(1.034+n*.397),1.179,.36,n?e:8466486);for(let n=0;n<4;n++){let s=t*(.917+n*.223);C(s,1.201,.696,.106,.022,.106,Cr,.51);for(let r=0;r<5;r++){let o=ce*r/5;C(s+.041*Math.sin(o),1.256,.696+.041*Math.cos(o),.047,.042,.047,[16086410,10339669,15641673,16758981][t>0?n:3-n],.72,8,5)}C(s,1.284,.696,.028,.022,.028,qn,.869,8,4)}for(let n=0;n<5;n++){let s=(.923+n*.153)*t;v(s,.501,.871,.123,.633,.019,9062440,.42,5)}}v(0,.521,.879,.684,.684,.041,qn,.632),Le(0,.521,.906,.621,.621,35,.875),v(-.086,1.155,.471,1.279,.077,.708,Ui,.38,5),v(-.086,1.198,.471,1.237,.018,.668,12081977,.43,5);for(let t=0;t<19;t++)v(-.637+.061*t,1.208,.445,.016,.01,.545,Ui,.35);O(-.265,1.537,.181,.062,.694,e,.59,.055,16),O(-.265,1.247,.181,.123,.067,qn,.59,.071,16),Ni([-.265,1.884,.18],[-.265,1.884,.5],.064,qn),$p(.308,1.213,.509,e,!0),Ue(.021,1.794,.842,16756313,.581,1.692)}function A_(i){let e=i===Kp?13588769:5198428,t=[-.178,.11,0];for(let r=0;r<=17;r++){let o=ce*(.131+.754*r/17),a=[-.285+.163*Math.cos(o),.017+.155*Math.sin(o),0];Ni(t,a,.031,r%4<2?Cr:e,.597),C(...a,.031,.031,.031,r%4<2?Cr:e,.554,8,5),t=a}let n=[[.185,-.039,0],[.291,-.043,0],[.385,-.009,0],[.465,.077,0],[.526,.113,0],[.561,.116,0]],s=[.091,.078,.063,.044,.038,.048];for(let r=0;r<5;r++){let o=s[r];r&&C(...n[r],o,o,o,Cr,.63,16,10),D(n[r],n[r+1],o,r===4?qn:Cr,.63,s[r+1],16)}C(.562,.116,0,.006,.039,.039,Ui,.24,15),C(0,0,0,.276,.229,.225,Cr,.601,32,21),O(0,-.197,0,.117,.026,i,.59,.143,24),O(0,-.159,0,.19,.029,Qp,.718,.226,30),C(0,-.169,.171,.036,.037,.028,qn,.783,14),C(0,-.177,.197,.006,.009,.004,Ui,.329);for(let r of[-1,1]){D([.143*r,.128,0],[.195*r,.287,0],.075,e,.578,.009,14),D([.155*r,.167,.039],[.191*r,.253,.016],.036,16680064,.671,.003,10),C(r*.079,-.023,.211,.044,.037,.02,16774358,.737,14),C(r*.15,-.031,.186,.035,.018,.011,16745095,.692),Ni([r*.05,.037,.22],[r*.088,.057,.211],.008,Ui,.21),Ni([r*.088,.057,.211],[r*.124,.035,.2],.008,Ui,.21);for(let o=0;o<3;o++)Ni([r*.149,-.021-.017*o,.192],[r*.23,-.005-.031*o,.151],.004,Ui,.263);Ni([0,-.027,.228],[r*.025,-.05,.231],.004,Ui,.31),Ni([r*.025,-.05,.231],[r*.049,-.034,.23],.004,Ui,.31)}C(0,-.009,.226,.019,.013,.009,12474441,.637);for(let r=-1;r<=1;r++)D([r*.058,.169,.142],[r*.046,.093+.018*Math.abs(r),.202],.027,e,.621,.004,10);O(0,.197,0,.151,.017,qn,.717,.153,24),C(0,.212,0,.158,.042,.16,i,.617,22),C(0,.261,0,.039,.03,.04,qn,.673,12),dn([0,.279,0],[.114,.039,0],[0,.038,.012],[0,.019,.016],7981913,.761)}function n1(i,e){let t=e1.map(([s,r,o])=>{let a=new Oe,c=new Oe,l=new Oe,h=new Oe;a.position.set(-31.473,1.884,r+.265),a.rotation.y=Math.PI/2,a.add(c,l,h),i.add(a),A_(o),re(c,e);let d=f=>[.521+.052*f,-.239-.154*f*f,0];for(let f=0;f<10;f++){let p=d(f/10),g=d((f+1)/10);Ni(p,g,.014-4e-4*f,14920242,.828),p[2]=g[2]=.011,Ni(p,g,.003,16772501,.942)}re(l,e);for(let f=0;f<15;f++){let p=ce*f/15;C(.051*Math.sin(p),.005,.051*Math.cos(p),.014,.009,.014,13952874,.821,6,4)}return h.position.set(.573,-.391,0),re(h,e),{id:s,pot:c,stream:l,foam:h}}),n=s=>(s=Math.min(1,Math.max(0,s)),s*s*(3-2*s));return s=>{for(let{id:r,pot:o,stream:a,foam:c}of t){let l=(s.ctx?.currentTime||0)-(s.zones[r]?.struck??-99),h=n((l-.107)/.752)-n((l-3.671)/.715);if(o.rotation.z=-.646*h,a.visible=l>.854&&l<3.724,a.visible){let d=Math.min(1,(l-.854)*6.25,(3.724-l)*6.25);a.scale.y=d,a.position.y=(d-1)*(l<2?.239:.393)}c.visible=l>1.014&&l<4.039,c.visible&&c.scale.setScalar((1+.286*Math.sin(l*23))*Math.min(1,(l-1.014)*6,(4.039-l)*4))}}}var $l=3351874,Co=16299615,Da=16775642,hu=1119541,Kl=7729151,C_=[[0,2.066,1,1076222,5041116],[-.736,1.612,.644,15018337,16752315],[.748,1.757,.698,16738324,16761693]],i1=3.036,Pa=-31.676,La=-27.102;function R_(){v(0,1.635,-.841,2.452,3.363,.514,$l,.34,5),v(0,1.711,-.569,2.284,2.687,.061,1648726,.412),v(0,.203,-.219,2.445,.435,1.608,$l,.356,5);for(let i of[-1,1])v(1.169*i,1.617,-.135,.112,2.899,1.018,$l,.39,5),v(1.151*i,1.713,.382,.027,2.713,.029,Co,.776);for(let i of[.423,3.182])v(0,i,-.251,2.432,.244,1.699,$l,.356,5),v(0,i,.611,2.421,.027,.023,Co,.859),v(0,i+(i>2?-.125:.125),.091,2.312,.019,.312,Kl,.58);for(let i=0;i<75;i++){let e=$(-1.085,1.085),t=$(.579,2.931),n=$(.009,.027);if(i%5)C(e,t,-.53,n,n,.012,i%3?Kl:Da,.939,8,6,6.18+(t-.52)/50);else for(let s of[1,-1])C(e,t,-.527,n*(s>0?.42:2.13),n*(s>0?3.12:.37),.012,Da,1.147,6,4)}for(let i=-4;i<=4;i++)for(let e=0;e<3;e++){let t=.163-.042*e;C(i*.257,.107,.583+.006*e,t,t,.017,e===1?hu:Kl,.629,16,10)}for(let i=-3;i<=3;i++)v(i*.307,.425,.621,.137,.036,.018,Kl,.853)}function I_(i,e,t,n){O(0,i*.5,0,.008,i,Co,.729);for(let s of[.31,.421,i-.055])C(0,s,0,.042,.068,.042,Co,.73);C(0,0,0,.35,.301,.35,e,.85,32,20,6.41);for(let s=0;s<14;s++){let r=ce*s/14;C(.311*Math.sin(r),-.126,.311*Math.cos(r),.078,.068,.078,t,.658,12,8);let o=s%2?.471:.841,a=.354*Math.cos(o);C(a*Math.sin(r),.301*Math.sin(o),a*Math.cos(r),.024,.022,.024,Da,1.035,7,4)}for(let s of[-1,1])C(s*.131,.034,.324,.033,.046,.017,hu,.62),C(s*.137,.052,.34,.01,.014,.01,Da,1.12),C(s*.193,-.015,.293,.037,.018,.024,16416132,.784),D([-s*.006,-.024,.355],[s*.039,.003,.355],.009,hu,.501);for(let s=-1;s<6;s++){let r=s*ce/6,o=s<0?1.143:.796+.228*Math.sin(7.77*s+n),a=[],c=s<0?0:6.494;for(let l=0;l<=18;l++){let h=l/18,d=r+.491*Math.sin(6.57*h+r),f=s<0?0:.222+.045*Math.cos(h*9+r),p=[Math.sin(d)*f,-.169-o*h,f*Math.cos(d)];if(a.push(p),l===18||l===8){let g=l===8?.026:s<0?.061:.039;C(...p,g,g*1.563,g,s<0?Da:t,.911,12,8,c)}}M0(a,s<0?.008:.013,s<0?Co:e,s<0?Co:t,c)}}function s1(i,e){en(17235,()=>Ce(Pa,0,La,ve/2,R_)),re(i,e);let t=C_.map(([n,s,r,o,a],c)=>{let l=i1-s;Ue(Pa+.39,s,La-n,o,1.266,2.803),ht(Pa+.06,s,La-n,a,r*1.872,.071);let h=Tt.length;We("glass",Pa,s,La-n,6.977,c),I_(l/r,o,a,c);let d=re(i,e);return d.rotation.order="YXZ",d.rotation.y=ve/2,d.scale.setScalar(r),{index:h,obj:d,h:l,u:n}});return(n,s)=>{for(let{index:r,obj:o,h:a,u:c}of t){let l=s.zones[r],h=(s.ctx?.currentTime||0)-(l?.struck??-100),d=h<0?0:Math.sin(7.389*h)*Math.exp(-1.348*h),f=.029*Math.sin(n*2.38+c*3)+.092*d;o.rotation.z=f,o.position.set(Pa,i1-a*Math.cos(f),La-c-a*Math.sin(f))}}}var Fi=8860978,tn=1581110,Io=16724770,Ua=16755778,hs=16236643,Ro=16772544,r1=4582143,o1=[16590155,16750390,15678072,2213343,11294713,16757579,15349074];function a1(i,e,t,n,s){O(i,(e+4.632)/2,t,.009,4.632-e,tn);let o=(a,c)=>[i+Math.cos(a*ce/18)*c*n,e-.35*n*c**1.31,t+Math.sin(a*ce/18)*c*n];for(let a=0;a<18;a++){for(let[l,h,d]of[[.01,.21,Ro],[.21,.754,s],[.754,.805,Ro],[.805,.955,s],[.955,1,hs]])Ge(o(a,l),o(a+1,l),o(a+1,h),o(a,h),d,a%2?.802:.644);let c=o(a,1);D([i,e-.109,t],c,.012,Fi,.34,.009,4),D([i,e-.29,t],o(a,.626),.008,7881264,.32,.008,4),a%3===0&&C(...o(a+.5,.597),.076*n,.043*n,.076*n,Ro,.83,6,4)}O(i,e-.209,t,.027,.403,Fi,.42),C(i,e-.413,t,.048,.054,.048,hs,.84,7,4),O(i,e-.509,t,.041,.133,Io,.77,.026,6),ht(i,e-.364,t,s,.989,.194)}function fu(i,e,t,n){C(i,e,t,.171,.247,.171,n,1.09,12,8,2);for(let s of[-1,1])O(i,e+s*.235,t,.104,.049,tn,.19);Ri(i,e-.259,t,.104,tn),ht(i,e,t,n,.863,.35)}function P_(i,e){Ce(-24.611,0,i,ve/2,()=>{for(let t of[-1,1]){let n=3.082*t;v(n,1.969,0,.379,3.98,.511,Fi,.41,5),v(n,.394,0,.536,.788,.641,tn,.33,3),Ke(n,0,.539,.642);for(let s=0;s<5;s++)v(n,1.295+s*.492,.276,.402,.055,.064,hs,.66);for(let s=0;s<3;s++)fu(t*(2.611-s*.411),3.236,.168,s%2?Ua:Io);Ue(n,2.672,.183,Ua,1.477,4.065)}v(0,3.711,-1.252,6.907,.257,3.35,tn,.32),v(0,4.201,0,6.543,1.217,.48,Fi,.41,5),v(0,4.862,-.304,7.146,.235,1.457,tn,.44),v(0,4.711,.36,6.837,.083,.085,hs,.95),Le(0,4.208,.251,3.55,1.017,37,1.083),v(0,3.554,.393,6.639,.057,.055,e===0?r1:Io,1.21);for(let t of[-1,1])Le(t*2.477,4.201,.25,.835,.837,e<0?33:e>0?35:32,.941);if(e===0)for(let t=-1;t<2;t++)a1(t*1.481,3.246,-1.31,.659,o1[t+2])})}function L_(i,e){let t=e===1,n=e===2,s=e%2===0,r=t?2656369:n?15891239:s?Io:8471473;Ce(-31.982,0,i,ve/2,()=>{v(0,1.538,-.433,4.409,3.09,.227,Fi,.34,5),v(0,1.817,-.297,4.183,1.811,.062,s?16755025:3302293,.42,1);for(let o=-5;o<=5;o++)v(o*.397,1.861,-.227,.036,1.794,.051,Fi,.32);v(0,.511,.115,4.414,1.004,1.481,r,.36,5),v(0,1.043,.184,4.517,.147,1.528,12612162,.43,5),v(0,.901,.853,4.335,.044,.046,hs,.89),v(0,2.971,.311,4.559,.278,1.639,tn,.31);for(let o=-3;o<=3;o++){let a=o*.598;v(a,2.626,.956,.577,.462,.029,r,.54,5),o%2===0&&Le(a,2.612,.977,.362,.362,t?o?42:35:40+(o+e+9)%4,.757)}for(let o of[-1,1])v(o*2.161,1.981,.628,.115,1.879,.12,Fi,.41),O(o*1.837,2.57,.491,.012,.641,tn),fu(o*1.837,2.132,.49,s?Io:Ua),Ue(o*1.717,2.152,.533,Ua,1.024,3.271);if(t){t1(i);return}if(s&&!n)for(let o=-1;o<=1;o++)Le(o*.711,.458,.863,.595,.595,o===0?43:63,.77);else Le(.011,.461,.863,1.815,.579,n?19:18,.79);for(let o=-2;o<=2;o++){let a=o*.671;if(s)if(!o||n){let c=n&&o?1+(o%2===0):3;for(let l=0;l<c;l++)O(a,1.191+l*.136,.447,.293,.142,12942914,.54,.293,12),O(a,1.247+l*.136,.447,.305,.027,5715496,.38,.309,12);if(!o)O(a,1.544,.447,.304,.147,hs,.6,.021,12),di(a,1.633,.449);else{let l=1.115+c*.136;O(a,l,.447,.285,.018,Fi,.4,.001,12);for(let h=0;h<6;h++){let d=h*ce/6;C(a+.181*Math.sin(d),l+.033,.447+.175*Math.cos(d),.078,.074,.099,Ro,.71,8,4)}C(a,l+.062,.446,.084,.081,.091,Ro,.74,8,4)}}else{v(a,1.155,.447,.607,.071,.591,tn,.37);for(let c=-1;c<=1;c++){let l=a+.187*c;O(l,1.427,.451,.009,.485,hs,.63,.008,4);for(let h=0;h<3;h++)C(l,1.272+.148*h,.451,.085,.081,.085,[9091657,Ro,16747923][h],.66,8,5)}}else{en(887+o+i*9,()=>If(a,1.118,.449,(o+2+(i>0?0:1))%6,6.47));for(let c=0;c<8;c++)$(0,1)}}s&&We("kitchen",0,1.407,.629,5.168)})}function D_(){Ke(-32.006,-4,1.989,48.733),Ke(-28.333,24.215,7.764,7.829),v(-28.33,2.746,20.475,8.144,5.531,.477,tn,.27,3),v(-32.928,7.677,-4.118,.216,15.673,49.13,2503252,.16,3),v(-28.089,.481,-28.379,8.239,.966,.27,tn,.25,3),v(-28.089,.993,-28.379,8.239,.051,.28,r1,.793);for(let e of[-1,1]){let t=e*10.5-4;v(-26.892,1.732,t,.221,3.459,13.99,Fi,.38,5),Ke(-26.966,t,.362,14);for(let n=-4;n<=4;n++){let s=t+n*1.515;v(-27.033,1.741,s,.102,2.287,1.392,n%2?16749379:3298434,n%2?.536:.485,1);for(let r=-2;r<=2;r++)v(-27.099,1.736,s+r*.282,.051,2.637,.039,Fi,.33);n%2===0?Ce(-27.142,1.829,s,-ve/2,()=>Le(0,0,0,.912,1.253,[31,50,32,33,51][n/2+2],.69)):Ue(-27.299,1.918,s,16750935,.702,2.882)}for(let n of[.662,1.222,2.792,3.229])v(-27.118,n,t,.116,.113,13.992,tn,.31)}for(let e=-10;e<=10;e++){let t=-4+e*2.372;for(let n of[-1,1]){let s=-29.568+n*2.792;e<10&&(Ge([s,3.671,t],[-29.568,5.271,t],[-29.568,5.271,t+2.372],[s,3.671,t+2.372],e%2?1518151:2310241,.396),v(s,3.573,t+1.183,.162,.161,2.39,tn,.31),v(s-.052*n,3.469,t+1.183,.055,.049,2.383,n<0?hs:16739915,.97)),D([s,3.624,t],[-29.568,5.253,t],.069,tn,.33),e%2===0&&D([s,3.582,t],[-29.568,4.423,t],.042,hs,.44)}v(-29.568,4.622,t,5.512,.045,.046,tn,.36),e%2===0&&v(-29.568,4.92,t,.052,.643,.052,tn,.33);for(let n of[-1,0,1]){let s=o1[(e*3+n+36)%7];a1(-29.568+n*1.556,n?e===-10&&n<0?3.91:3.571:4.043,t+n*.367,n?.762:.957,s),n===0&&Ue(-29.568,3.515,t,s,.795,3.868)}}for(let e=0;e<5;e++)We("canopy",-29.579+(e%2?1:-1),4.265,-23.07+9.514*e,8.417);for(let e=-1;e<=1;e++)P_(e*21-4,e);for(let e of[-1,1])for(let t=0;t<4;t++)L_(-4+e*(5.781+t*4.629),t+(e<0?0:1));v(-29.568,5.254,-4,.158,.154,47.798,tn,.278);for(let e=-3;e<=3;e++)Ce(-29.568+e*.911,1.851,20.207,ve,()=>Le(0,0,0,.794,1.489,32+(e+3)%4,.753)),fu(-29.568+e*.916,3.199,20.041,e%2?Io:Ua)}function c1(i,e){let t;en(98233,()=>{D_(),re(i,e),t=Jp(i,e)});let n=n1(i,e),s=s1(i,e);return(r,o)=>{t(r),n(o),s(r,o)}}var l1=" uniform float clock;uniform sampler2D grit;uniform highp sampler3D lightmap;uniform float mirrorSide;uniform vec4 fox;varying vec3 wp;vec3 lightAt(vec3 p){return texture(lightmap,(p+vec3(32.,1.,36.))/vec3(64.,20.,64.)).rgb*2.8;}vec3 mist(vec3 col,vec3 dir){float f=length(dir);float haze=1.-exp(-.011*f-.00041*f*f);vec3 air=mix(vec3(.205,.185,.383),vec3(.067,.073,.205),smoothstep(2.,35.,wp.y));return mix(col,air,haze);}",h1=" uniform float clock;uniform vec3 ferry;uniform float chime[14];attribute vec4 surface;attribute vec3 maps;varying vec3 wp,norm,uvData;varying vec4 paint;void main(){vec3 p=position,N=normal;if(maps.z<-5.5){float i=-maps.z-6.;float h=mod(i*.092+clock*(.312+.061*sin(i*2.79)),1.93);p.y+=h-i*.092;p.x+=.039*sin(h*9.+i*1.71);}if(maps.z>4.03&&maps.z<4.39){float x=(maps.z-4.21)*500.;float center=mod(x+.186*clock+82.48,174.)-87.;float back=(ferry.x-center)*ferry.z;float dock=smoothstep(34.,41.,abs(center));float bank=max(dock,1.-smoothstep(6.,23.,abs(back)));float wake=smoothstep(1.,6.,back)*(1.-smoothstep(6.,21.,back));float a=.064*sin(1.74*clock+2.91*x)+wake*.146*sin(back*1.91);p.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*vec2(p.x-x,p.y);p.x+=center;p.y+=.024*sin(2.13*clock+1.3*x)+wake*.064*cos(back*1.91)-smoothstep(54.,56.,p.x);p.z+=bank*max(0.,.122+.39*dock-1.585*cos(floor(x/3.55+.5)*2.6+.157));p.z+=.093*cos(.81*clock+3.7*x);}if(maps.z>6.18&&maps.z<6.235){float seed=(maps.z-6.18)*50.;float u=mod(seed+clock*(.168+.044*sin(61.*seed)),2.55);p.y+=u-seed;p.z+=.035*sin(u*4.13+seed*19.);}if(maps.z>6.42&&maps.z<6.49){float h=max(0.,p.y-(maps.z<6.45?.96:1.72));float u=dot(p.xz,vec2(2.1,1.7));p.xz+=h*vec2(.061,.04)*(sin(clock*1.71+u)+.49*sin(clock*3.84+.61*u));}if(maps.z>6.49&&maps.z<6.5){float h=max(0.,-.17-p.y),wave=2.74*clock-4.41*h+3.*p.x;p.xz+=h*vec2(.088*sin(wave),.049*cos(1.36*wave));}if(maps.z>15.5&&maps.z<27.5){float t=clock*(4.4+.07*maps.z)+maps.z*2.88;float s=max(.211-p.x,0.),w=t+6.*p.x;p.z+=.272*s*s*sin(w);N.x+=.544*s*N.z*(sin(w)-3.*s*cos(w));p.y+=.28*max(abs(p.z)-.141,0.)*sin(t);}vec4 pos=modelMatrix*vec4(p,1.);wp=pos.xyz;norm=mat3(modelMatrix)*N;paint=surface;uvData=maps;if(maps.z>3.55&&maps.z<3.9)paint.w=chime[clamp(int(floor(.5+(maps.z-3.6)*50.)),0,13)];if(maps.z>=50.){uvData.z-=50.;paint*=1.-smoothstep(41.8,52.,abs(wp.x));if(maps.x>=0.&&ferry.z<0.)uvData.x=1.875-maps.x;}gl_Position=projectionMatrix*viewMatrix*pos;}",f1=l1+" uniform sampler2D atlas,attract,labels;uniform float bands[16];vec3 harbor(vec2 q,float id,float hit){float r=length(q),dusk=step(6.5,id);float az=atan(q.y,q.x+.00001);float t=clock+id*2.731;vec3 ink=mix(vec3(.024,.047,.247),vec3(.172,.041,.316),dusk);vec3 light=mix(vec3(.205,.906,1.),vec3(1.,.53,.363),dusk);vec3 gold=vec3(1.28,.911,.57);vec3 col=mix(ink,light,.74*pow(1.-smoothstep(-.46,1.,q.y),1.39));col+=vec3(.18,.04,.39)*(.45+.37*sin(q.x*4.81+q.y*2.1+id));vec2 sky=q*vec2(7.,6.);float seed=fract(sin(dot(floor(sky),vec2(27.71,5.813))+id)*712.43);vec2 dotUV=abs(fract(sky)-.5);float flick=.685+.361*cos(t*1.58+seed*41.);float crossLight=1.-smoothstep(.01,.047,(dotUV.x+.031)*(dotUV.y+.031)*3.);col+=step(.72,seed)*crossLight*flick*gold*(.63+1.34*hit);bool whale=id==0.||id==3.||id==9.;bool balloon=id==5.||id==8.||id==10.||id==13.;float side=mod(id,2.)<.5?-1.:1.;vec2 m=q-(whale?vec2(id==3.?.243:-.243,.652):balloon?vec2(side*.603,.362):vec2(side*.48,.454));float moon=1.-smoothstep(.147,.158,length(m)+(balloon?.036:0.));col+=gold*(.255+.273*hit)*exp(-6.3*length(m));col=mix(col,vec3(1.25,1.083,.65),moon);if(id==2.||id==6.||id==11.){float beam=cos(.97*t+hit*.47);float edge=abs(q.y-.45-.088*q.x*sin(t));col+=gold*(.26+.46*hit)*smoothstep(-.17,.11,q.x*beam)*(1.-smoothstep(.097,.164,edge/(abs(q.x)+.11)));}for(int j=0;j<3;j++){float k=float(j);float wave=q.y+.173+.195*k+.042*sin(q.x*10.+.9*t+4.*k)+.028*sin(q.x*17.-t*1.61+1.4*k);vec3 water=mix(ink,light,.51-.143*k);water+=vec3(.071,.117,.138)*cos(9.*wave);water+=gold*(.205+.29*hit)*smoothstep(.713,.972,cos(m.x*3.65+.144*sin(74.*wave+2.*t)));col=mix(col,water,1.-smoothstep(-.009,.006,wave));col+=light*.86*(1.-smoothstep(.005,.022,abs(wave)));}col*=1.-.4*smoothstep(.749,.95,r);float bead=1.-smoothstep(.14,.18,abs(fract(az*3.82+.5)-.5));col+=gold*bead*(.64+hit)*(1.-smoothstep(.009,.026,abs(r-.865)));col+=light*(.31+hit*1.72)*(1.-smoothstep(.007,.023,abs(r-.92)));return col*.866+hit*vec3(.125,.086,.032);}varying vec3 norm,uvData;varying vec4 paint;vec3 shopScreen(vec2 uv,float kind){vec2 q=uv*2.-1.;float t=clock;vec3 cyan=vec3(.12,1.06,1.27),rose=vec3(1.21,.13,.55),gold=vec3(1.2,.76,.21);float radius=length(q);if(kind>14.38){float n=dot(q,vec2(-.428,.819));float r=radius*(1.+.046*(bands[0]+bands[1]));vec3 col=vec3(.104,.087,.15)*(.87-.68*n+.138*cos(r*84.));if(r<.335)col=vec3(.188,.145,.222)*(1.+n*2.61);if(radius>.715)col=vec3(.098,.083,.15)*(.86+.73*n*sin(41.*radius));if(radius>.904)col=mix(gold,rose,.164)*(.64+.383*n)*(.79+.19*bands[1]);return radius>.988?vec3(.031,.028,.066):col;}if(kind>14.1){vec2 m=vec2(fract(uv.x*2.)*2.-1.,uv.y+.31);float f=atan(m.x*.521,m.y),r=length(vec2(m.x*.521,m.y));float value=uv.x<.5?max(bands[0],bands[1]):max(bands[4],bands[6]);vec3 face=vec3(1.13,.729,.34)*(.976-.152*m.y);if(abs(m.x)>.956||uv.y<.05||uv.y>.95)return vec3(.108,.071,.08);if(abs(f)<.433&&r>.991&&r<1.105&&fract(f*22.13)<.38)face*=f>.226?vec3(.818,.131,.047):vec3(.25,.21,.19);if(abs(f+.401-.788*value)<.017&&r<1.128)face*=vec3(.43,.065,.106);return face;}if(kind>13.5){vec2 pix=uv*vec2(16.,10.);float h=bands[min(int(pix.x),15)];float on=step(floor(pix.y)+.51,h*10.);float bar=step(.139,fract(pix.x))*step(.149,fract(pix.y));return bar*(.056+.941*on)*mix(cyan,rose,uv.y)+vec3(.039,.035,.103);}if(kind>12.5){float angle=atan(q.y,q.x+.00001);float shine=pow(abs(sin(angle+.44+.061*sin(t*2.))),8.);float ring=step(.06,fract(radius*7.));vec3 record=vec3(.061,.045,.119)+vec3(.42,.28,.47)*shine*(.42+.29*ring+.161*sin(radius*164.));if(radius<.327){float phase=angle+t*3.49;record=mix(rose,gold,step(.47,sin(phase)));if(radius>.185&&radius<.277&&fract(phase*1.91)<.24)record*=vec3(.38,.126,.33);if(radius<.046)record=vec3(.057,.034,.131);}else if(radius>.92)record=radius<.948?cyan*(.621+.411*bands[2]):vec3(.103,.057,.122);return record;}bool title=fract(kind+.05)>.18;vec2 p=q*(title?1.:.971+.048*radius*radius);float r=length(max(abs(p)-vec2(.88,.841),0.)*vec2(1.34,1.));vec2 size=vec2(104.,title?26.:76.);vec2 pixel=clamp((vec2(p.x,-p.y)*.5+.5)*size,vec2(.5),size-.5);vec2 base=vec2(floor(kind-9.95)*104.,title?76.:0.);vec3 ink=texture2D(attract,(base+pixel)/vec2(312.,102.)).rgb;if(title)return ink*.923;float scan=1.-.072*cos(6.283*pixel.y)*(1.-smoothstep(.26,.61,fwidth(pixel.y)));float sheen=.12*(1.-smoothstep(.0,.16,abs(p.x-.5*p.y+.86)));vec3 glass=ink*scan*(.735-.051*radius*radius)+vec3(.127,.197,.312)*(.14+sheen);return mix(glass,vec3(.049,.034,.114),smoothstep(.142,.166,r));}void main(){vec3 n=normalize(norm);vec3 v=cameraPosition-wp;float a=uvData.z;if(a>3.55&&a<3.9){gl_FragColor=vec4(mist(harbor(uvData.xy*2.-1.,floor(.5+(a-3.6)*50.),paint.w),v),1.);return;}if(a<-5.5){float rim=1.-abs(dot(n,normalize(v)));gl_FragColor=vec4(vec3(.065,.398,.555)+.56*max(rim,step(.69,n.y)),1.);return;}if(a<-4.5){vec2 u=wp.xz*.23+vec2(clock*.043,-clock*.052);float rip=texture2D(grit,u).b+.203*texture2D(grit,u.yx*.65).g;vec3 shade=mix(vec3(.014,.22,.37),vec3(.12,.715,.82),rip);shade+=vec3(.32,.37,.41)*(1.-smoothstep(.0,.077,abs(rip-.626)));if(a<-5.1)shade*=vec3(.66,.637,.741);gl_FragColor=vec4(mist(shade,v),1.);return;}if(a<-2.5){vec3 ink=texture2D(labels,uvData.xy).rgb;vec3 eye=normalize(v);float f=max(.0,dot(n,eye));float gleam=pow(max(.0,dot(n,normalize(eye+vec3(-.54,.04,.68)))),38.);vec3 hi=vec3(.49,.78,1.)*pow(1.-f,3.)+.21*gleam;vec3 c=ink*(.397+.493*f+.094*n.y)+hi*.54;gl_FragColor=vec4(mist(c,v),1.);return;}if(a<-.5){vec2 uv=uvData.xy;float h=paint.a,style=-a*4.-4.;float floors=floor(h*.732+.56);vec2 g=uv*vec2(6.+2.*style,floors);vec2 cell=floor(g),f=fract(g);float b=fract(h*7.37+.347*n.x+.41*n.z);vec3 room=texture2D(grit,(vec2(floor(cell.x*.5),cell.y)+floor(b*191.)+.5)/256.).rgb;vec3 lamp=texture2D(grit,(cell+.5+floor(b*93.)+26.)/256.).rgb;float mood=smoothstep(.891,.999,sin(6.28*room.g+clock*(.061+.117*room.b)));float on=smoothstep(.46,.68,room.r*.65+lamp.r*.35-.366*mood)*smoothstep(.94,2.33,wp.y);float frame=style<.5?.141:style<1.5?.091:.055;vec2 d=abs(f-.5),aa=min(vec2(.26),fwidth(g)*.62);vec2 mask=1.-smoothstep(vec2(.5-frame,.292)-aa,vec2(.5-frame,.292)+aa,d);float pane=mask.x*mask.y;float slat=step(.78,fract(f.y*5.))*(1.-smoothstep(.04,.119,aa.y));float facing=.73+.27*n.z-.21*n.x;float rim=1.-smoothstep(.0,.121,min(uv.x,1.-uv.x));vec3 tint=paint.rgb;vec3 c=vec3(.047,.063,.138)+tint*(.039+.054*uv.y+.085*rim);c+=vec3(.055,.102,.163)*smoothstep(.42,.6,d.y);c*=facing*(.72+.45*uv.y);vec3 glow=mix(vec3(1.,.667,.364),vec3(.43,.683,.94),step(.47,room.b));glow=mix(glow,tint,.71*step(.677,lamp.b));float shade=.84-.34*step(f.y,room.g-.124)+.16*f.y-.174*slat;vec3 glass=vec3(.052,.084,.183)+tint*(.064+.17*lamp.g)*(.18+f.y);glass+=glow*on*shade*(.38+.69*lamp.r);if(style>1.5)glass+=vec3(.052,.118,.162)*step(.704,room.g);c=mix(c,glass,pane);c+=tint*.11*on*(1.-mask.x);c+=vec3(.055,.034,.086)*smoothstep(.15,.97,uv.y);float fog=1.-exp(-.000123*dot(v,v)-.0021*length(v));vec3 dusk=mix(vec3(.244,.18,.407),vec3(.105,.128,.322),smoothstep(2.,28.,wp.y));gl_FragColor=vec4(mix(c,dusk,fog),1.);return;}if(a>6.1&&a<6.4){float rim=1.-abs(dot(n,normalize(v)));vec3 color=paint.rgb*(.28+.86*rim+.34*max(0.,-n.y));color+=vec3(1.17)*smoothstep(.61,.93,n.y+.31*n.x);gl_FragColor=vec4(color,1.);return;}if(a>6.4&&a<6.42){vec3 eye=normalize(v);float rim=1.-abs(dot(n,eye));vec3 c=paint.rgb*(.611+.22*n.y+.37*rim);c+=vec3(.41,.86,1.)*(.013+.55*rim*rim+.192*max(0.,-n.y));c+=vec3(.97)*pow(max(0.,dot(n,normalize(eye+vec3(-.461,.62,.46)))),41.);gl_FragColor=vec4(mist(c,v),1.);return;}if(a>28.5){float d=length(wp-vec3(fox.z,.368,fox.w));float rim=pow(1.-abs(dot(n,normalize(v))),2.37);vec3 tint=mix(vec3(.161,.51,.77),vec3(.92,.324,.193),smoothstep(-.37,.63,n.x));vec3 flame=vec3(.946,.42,.08)*exp(-3.3*d);vec3 c=paint.rgb*(.478+.186*n.y+.351*paint.w+.076*n.z+ .213*min(vec3(1.),lightAt(wp+n*.16))+flame);c+=rim*tint*.32+flame*.072;if(paint.w>1.2)c=paint.rgb*(1.117+.123*abs(n.y)+.053*sin(clock*6.3));gl_FragColor=vec4(mist(c,v),1.);return;}if(a>27.5){vec3 c=paint.rgb;if(abs(paint.w-1.)<.01){float y=uvData.y;float stripe=abs(fract((uvData.x+.04*sin(12.*y))/.133+.5)-.5);c=mix(c,vec3(.61,.202,.053),smoothstep(-.056,.053,y)*(1.-smoothstep(.122,.161,stripe-.44*y)));}vec3 edge=mix(vec3(.137,.492,.915),vec3(1.,.393,.186),smoothstep(-.52,.76,n.x));float rim=pow(1.-abs(dot(n,normalize(v))),2.);c*=.556+.205*n.y+.077*paint.w;c+=edge*(.024+.302*rim)*(.72+.28*n.y)+min(.21,lightAt(wp+.42*n).g)*.118;if(paint.w>1.1)c=vec3(1.);gl_FragColor=vec4(mist(c,v),1.);return;}if(a>15.5){vec2 uv=uvData.xy;vec3 c=paint.rgb;if(paint.w>.97){a=floor(a+.5);float variation=mod(a-16.,3.);vec3 spot=variation==1.?vec3(.99,.181,.072):vec3(1.,.934,.756);float f=sin(uv.x*33.+a*1.9)+.43*sin(uv.y*39.+uv.x*54.)+uv.y*6.;c=mix(c,spot,smoothstep(.49,.63,f)*(1.-smoothstep(.131,.192,uv.x)));if(variation==1.)c=mix(c,spot,1.-smoothstep(.062,.068,length(uv-vec2(.165,.093))));if(mod(a,2.)>.5)c=mix(c,vec3(.076,.065,.144),1.-smoothstep(.034,.041,length(uv-vec2(-.122,.018))+.012*sin(55.*uv.y+a)));vec2 scales=uv*vec2(22.,28.);scales.x+=.5*floor(scales.y);float detail=(1.-smoothstep(.06,.54,fwidth(uv.x)*24.))*(1.-smoothstep(.09,.18,uv.x));float rim=smoothstep(.31,.48,length(fract(scales)-.5));c*=1.-.118*rim*detail;c=mix(c,vec3(1.,.875,.68),.53*(1.-smoothstep(-.125,-.057,uv.y)));}float lamp=.652+.225*n.y+.079*n.x;float shimmer=sin(wp.z*11.-wp.x*5.+clock*1.5)+cos(wp.y*14.+clock*.7+sin(wp.z*8.));c*=lamp+.12*smoothstep(1.4,1.99,shimmer);c+=vec3(.06,.173,.231)*pow(1.-abs(dot(n,normalize(v))),3.);c+=vec3(.184,.24,.28)*pow(max(dot(n,normalize(normalize(v)+vec3(.25,1.,.3))),0.),29.);if(paint.w>.89&&paint.w<.94)c=vec3(1.);gl_FragColor=vec4(mist(c,v),1.);return;}if(a>14.5){vec2 p=uvData.xy;float t=clock*.44;vec2 field=p*vec2(2.81,1.);float q=texture2D(grit,field*.205+vec2(t*.064,t*.03)).b;float w=texture2D(grit,(field+q*.44)*.116-vec2(t*.04,t*.023)).g;float rays=pow(.5+.5*cos(37.*(p.x-p.y*.105)+1.35*q+t),4.)*.168;vec3 tank=mix(vec3(.013,.036,.142),vec3(.017,.583,.721),p.y*.76+w*.24);float filaments=1.-smoothstep(.0,.048,abs(q+.14*w-.619));tank+=vec3(.19,.77,.81)*(rays*p.y+.128*filaments+.083*smoothstep(.6,.8,q+w*.2));float band=p.y+.007*sin(31.*p.x+t)+.009*sin(74.*p.x-1.91*t);tank+=vec3(.42,.66,.89)*(1.-smoothstep(.0,.022,abs(band-.948)));gl_FragColor=vec4(mist(tank,v),1.);return;}if(a>9.5){gl_FragColor=vec4(mist(shopScreen(uvData.xy,a),v),1.);return;}vec3 color=paint.rgb;if(uvData.x>=0.)color*=texture2D(atlas,uvData.xy).rgb;vec2 loc=vec2(wp.x+wp.z,wp.y);vec2 noise=texture2D(grit,loc*.31).rg;vec3 baked=lightAt(wp+n*.28);vec3 ambient=vec3(.16,.178,.295)*(.74+.36*n.y+.21*n.x);float hsh=.69+.22*abs(n.z)+.23*n.y;float ao=mix(.48,1.,smoothstep(.0,.49,wp.y));float emit=paint.w;if(a>.5&&a<1.5){float blind=step(.76,fract(wp.y*11.));emit*=.87+.14*sin(wp.y*3.)-.18*blind-.13*step(.92,fract(loc.x*3.6));}else if(a>1.5&&a<2.5){emit*=(.72+.3*abs(dot(n,normalize(v))))*(1.-.17*step(.76,fract(wp.y*27.)));color+=vec3(.0,.24,.06)*pow(abs(dot(n,normalize(v))),4.);}else if(a>2.5&&a<3.5){vec2 b=loc*vec2(1.92,4.3);b.x+=mod(floor(b.y),2.)*.5;color*=.79+.2*smoothstep(.0,.09,min(fract(b.x),fract(b.y)))+.17*noise.y;}else if(a>4.5&&a<6.){color*=.77+.22*noise.x+.08*sin(loc.x*163.);}if(a>4.03&&a<4.39&&abs(emit-1.19)<.002){float v=abs(wp.y-.309);color+=vec3(.07,.13,.09)*(1.-smoothstep(.04,.25,v));emit*=.96-v*1.31+.047*sin(clock*4.+a*96.);}float lit=clamp(emit*1.55,0.,1.);vec3 direct=ambient+baked*(.56+.27*n.y+.15*abs(n.x));vec3 col=color*(direct*ao*hsh*(.9+.17*noise.x)*(1.-.87*lit)+emit);col+=baked*(.028+.04*pow(1.-abs(dot(n,normalize(v))),3.))*(1.-lit)*ao;if(a>6.5){float depth=length(v);vec3 haze=mix(vec3(.195,.174,.357),vec3(.073,.062,.204),smoothstep(1.,38.,wp.y));float landmark=step(.92,emit);float falloff=mix(.000221,.000085,landmark);if(a>8.5){vec2 offset=wp.zy-vec2(-4.,12.76);float around=atan(offset.y,offset.x);float phase=around*3.-clock*.53;vec3 bulbs=.62+.57*cos(phase+vec3(0.,2.09,4.19));col=bulbs*(.81+.53*pow(.5+.5*cos(around*5.-clock*1.41),4.))+.065;}else if(a>7.5)col*=.36+1.28*pow(.5+.5*cos(clock*3.8),5.);col=mix(col,haze,1.-exp(-falloff*depth*depth-.0046*depth));gl_FragColor=vec4(col,1.);}else gl_FragColor=vec4(mist(col,v),1.);}",uu=" varying vec3 wp;void main(){vec4 pos=modelMatrix*vec4(position,1.);wp=pos.xyz;gl_Position=projectionMatrix*viewMatrix*pos;}",u1=l1+Il+" uniform sampler2D mirrored;uniform vec3 ferry;uniform sampler2D contactMap;uniform sampler2D iron;uniform vec3 plates[3];uniform vec3 ripples[3];uniform vec3 pawPrints[4];uniform vec3 feet[4];uniform vec3 boots[2],bootWave[2];uniform vec3 impacts[6];uniform vec4 catShadow;uniform float shower;float rainRing(vec2 point,float speed){vec2 cell=floor(point);vec3 h=fract(vec3(cell.xyx)*vec3(.1071,.1152,.0973));h+=dot(h,h.yzx+33.33);vec3 salt=fract((h.xxy+h.yzz)*h.zyx);vec2 offset=fract(point)-.5-(salt.xy-.5)*.49;float age=fract(clock*(speed+.29*salt.z)+salt.y);float radius=age*.29;float x=length(offset)-radius;float crest=(1.-smoothstep(.002,.026,abs(x)))+.46*(1.-smoothstep(.001,.014,abs(x+.05)));return crest*smoothstep(.0,.078,age)*(1.-smoothstep(.11,.82,age));}float stepRing(vec2 point,vec3 stepInfo){float age=clock-stepInfo.z;vec2 diff=point-stepInfo.xy;float w=length(diff)-.52*age;float v=1.-smoothstep(.002,.029,abs(w));return(v+.41*(1.-smoothstep(.002,.02,abs(w+.08))))*(1.-smoothstep(.17,.83,age));}uniform vec2 pixelSize;float stroke(float x,float w){return 1.-smoothstep(w,w+fwidth(x)*.88,abs(x));}void main(){vec3 v=cameraPosition-wp;if(wp.z<-28.44||wp.x>31.615){vec2 waveUV=(wp.x>31.615?wp.zx:wp.xz)*vec2(.074,.267);vec3 water=texture2D(grit,waveUV+vec2(.032*clock,.025*clock)).rgb;vec3 chop=texture2D(grit,waveUV*.47-vec2(.013*clock,.029*clock)).rgb;vec2 shift=(water.gb-.5)*.67+(chop.bg-.5)*.52;float aft=(ferry.x-wp.x)*ferry.z+4.21;float flank=abs(wp.z-ferry.y);float lane=smoothstep(-.41,.64,aft)*(1.-smoothstep(8.,22.,aft))*(1.-smoothstep(41.8,49.,abs(wp.x)));float path=flank-clamp(.39*aft,0.,.87)-.261*max(0.,aft-5.)+.32*(chop.r-.5);float curl=lane*(1.-smoothstep(.035,.35+.026*max(aft,0.),abs(path)));float foamTrail=lane*smoothstep(7.,10.,aft)*(1.-smoothstep(.3,1.25,flank));shift+=vec2(.062,.175)*curl*sin(19.*path-6.3*clock);vec2 uv=vec2(gl_FragCoord.x*pixelSize.x,1.-gl_FragCoord.y*pixelSize.y);uv+=shift*vec2(.067,.23);vec3 refl=texture2D(mirrored,uv).rgb*.48;vec2 spread=vec2(.001,.013);refl+=(texture2D(mirrored,uv-spread).rgb+texture2D(mirrored,uv+spread).rgb)*.26;float ring=rainRing(wp.xz*1.49,.807);vec3 col=refl*vec3(.81,.88,.997)*(.767+.32*water.b)+vec3(.024,.058,.121)+ring*.066;float foam=smoothstep(.61,.93,water.y*.65+chop.x*.35);col+=foam*vec3(.086,.125,.18);col+=vec3(.41,.701,.86)*(curl+.57*foamTrail)*smoothstep(.38,.74,.4*chop.g+.6*water.b);col+=vec3(.32,.088,.019)*lane*smoothstep(.11,.73,water.b)*(1.-smoothstep(.8,2.1,flank))*(1.-smoothstep(2.2,3.91,abs(aft-4.21)));float distanceOut=wp.x>31.615?smoothstep(23.,64.,length(v)):smoothstep(18.,52.,length(v));gl_FragColor=vec4(mix(col,vec3(.13,.131,.249),distanceOut),1.);return;}vec2 g=wp.xz+vec2(0.,4.);vec2 rel=mod(g+10.5,21.)-10.5;vec2 cell=abs(rel);float side=min(cell.x,cell.y);vec2 st=cell.x<cell.y?g:g.yx;vec2 ss=cell.x<cell.y?rel:rel.yx;vec4 a=texture2D(grit,g*.19),b=texture2D(grit,g*.052),c=texture2D(grit,g*.85);float water=.56*sin(wp.x*2.37+wp.z*1.86)+.32*sin(wp.z*4.13-wp.x*1.12)+.23*cos(wp.x*3.71-wp.z*.72);float wet=smoothstep(.133,.308,water+(b.g-.5)*.21);float puddle=mix(smoothstep(.3,.64,b.b*.63+a.g*.27+c.g*.1),wet,.59);float shelter=max(fabric(wp.xz),pierRoof(wp.xz));puddle*=1.-.65*shelter;float nearby=1.-smoothstep(4.,11.8,length(v));float crests=0.;if(nearby>0.){crests=shower*(1.-shelter)*(rainRing(g*1.49,.71)+rainRing(g*2.221+5.1,1.43));crests+=1.42*(stepRing(wp.xz,ripples[0])+stepRing(wp.xz,ripples[1])+stepRing(wp.xz,ripples[2]));if(length(wp.xz-fox.xy)<1.91)crests+=1.17*(stepRing(wp.xz,bootWave[0])+stepRing(wp.xz,bootWave[1]));if(length(wp.xz-catShadow.xy)<1.28){for(int j=0;j<4;j++){vec3 paw=pawPrints[j];float age=clock-paw.z;float r=length(wp.xz-paw.xy)-.306*age;crests+=(1.-smoothstep(.002,.016,abs(r)))*(1.-smoothstep(.08,.47,age))*.92;}}crests*=nearby*(.13+.87*puddle);if(abs(abs(wp.x)-1.775)<.41&&abs(wp.z-10.)<2.87){for(int j=0;j<6;j++){vec3 info=impacts[j];float a=info.z;if(a>=0.&&a<.77){float r=length(wp.xz-info.xy)-.46*a;float front=1.-smoothstep(.002,.025,abs(r));float back=.46*(1.-smoothstep(.002,.016,abs(r+.076)));crests+=(front+back)*1.21*(1.-smoothstep(.07,.77,a))*nearby;}}}}float gritVal=(a.r+b.g+c.r)*.333;float paint=0.;paint+=stroke(abs(ss.x)-1.99,.044)*step(3.64,abs(ss.y));paint+=stroke(abs(ss.y)-3.75,.07)*step(abs(ss.x),1.97);float crossing=stroke(abs(ss.y)-2.97,.46)*step(abs(ss.x),1.94);paint+=crossing*stroke(fract(ss.x/.53)-.5,.29);paint*=smoothstep(.16,.45,c.r)*.84;float pavement=smoothstep(2.16,2.21,side);vec2 block=st*vec2(2.,1.);float seam=max(stroke(fract(block.x)-.5,.016),stroke(fract(block.y)-.5,.012));float tile=mix(1.,1.52-.93*seam,pavement);vec3 source=lightAt(wp+vec3(0.,.52,0.));vec3 col=(vec3(.052,.056,.101)+source*.20)*(gritVal+.48)*tile;col+=vec3(.19,.19,.204)*paint*(.77+source);if(wp.z>20.35){vec2 block=wp.xz*vec2(1.34,1.95);block.x+=mod(floor(block.y),2.)*.5;float edge=min(abs(fract(block.x)-.5),abs(fract(block.y)-.5));float seal=smoothstep(.008,.049,edge);float tint=fract(sin(dot(floor(block+.5),vec2(17.6,6.3)))*271.94);float moss=smoothstep(.29,.76,b.b+.316*(1.-seal));float path=min(abs(wp.z-25.14),min(abs(wp.x),abs(abs(wp.x)-21.)));float margin=smoothstep(1.46,1.54,path);vec3 stone=mix(vec3(.155,.159,.208),vec3(.062,.153,.128),moss*margin);col=(stone*(.76+.29*tint)+source*.227)*(.57+.43*seal)*(.72+.44*c.g);col+=stroke(path-1.49,.028)*vec3(.25,.2,.14);paint=0.;pavement=.41;side=0.;}if(wp.z<-24.83){vec2 brick=wp.xz*vec2(1.49,2.73);brick.x+=.5*mod(floor(brick.y),2.);float mortar=max(stroke(fract(brick.x)-.5,.012),stroke(fract(brick.y)-.5,.021));float ground=(1.-.55*mortar)*(.76+.39*c.g);col=(vec3(.107,.14,.211)+.213*source)*ground;float strip=stroke(wp.z+25.35,.113);col=mix(col,vec3(.49,.314,.153),strip*.79);}if(wp.x>24.47){vec2 board=wp.xz*vec2(4.16,.32);board.y+=mod(floor(board.x),2.)*.5;vec2 uvb=fract(board);float joint=max(stroke(uvb.x-.5,.024),stroke(uvb.y-.5,.005));float nail=stroke(abs(uvb.x-.5)-.303,.057)*stroke(abs(uvb.y-.5)-.022,.005);float timber=texture2D(grit,wp.xz*vec2(1.73,.093)).g;float stain=fract(sin(floor(board.x+.5)*12.471)*311.93);col=(vec3(.133,.092,.106)+vec3(.181,.134,.119)*source)*(.49+.71*timber+.33*stain);col*=1.-.74*joint;col+=nail*.127;float paintLine=stroke(wp.x-30.88,.036);col+=vec3(.269,.151,.072)*paintLine;paint=0.;side=0.;pavement=.45;}if(wp.x<-24.43&&wp.z>-27.921){vec2 mosa=wp.xz*1.67;vec2 cell=abs(fract(mosa)-.5);float diamond=cell.x+cell.y;float border=stroke(diamond-.34,.019)+stroke(diamond-.39,.011);vec3 base=mix(vec3(.111,.092,.136),vec3(.198,.216,.248),step(.38,diamond));vec3 chalk=vec3(.371,.238,.119)*border;float trim=stroke(abs(wp.x+29.18)-1.565,.078);col=(base+chalk+trim*vec3(.47,.16,.08))*(vec3(.74)+source*.58)*(.75+.48*c.r);col*=.97-.53*stroke(max(cell.x,cell.y)-.492,.012);float cover=smoothstep(24.42,27.62,-wp.x);paint=0.;side=0.;pavement=.24;puddle=mix(puddle,.19,cover);crests*=1.-cover;}float ripple=texture2D(grit,g*.32+vec2(clock*.012,0.)).b;vec2 dev=(a.rg-.5)*.37+(b.rg-.5)*.23+(c.rg-.5)*.42;dev.y+=(ripple-.51)*.22+crests*.47;vec2 uv=gl_FragCoord.xy*pixelSize;uv.y=1.-uv.y;vec2 delta=dev*vec2(.065,.136)*mix(1.,.28,puddle)/max(1.,length(v)*.124);vec2 q=uv+delta;vec2 blur=vec2(.0018,.0085)*(1.1-puddle*.65);vec3 refl=texture2D(mirrored,q).rgb*.36;refl+=.16*(texture2D(mirrored,q+blur).rgb+texture2D(mirrored,q-blur).rgb +texture2D(mirrored,q+vec2(-blur.x,blur.y*2.)).rgb+texture2D(mirrored,q-vec2(-blur.x,blur.y*2.)).rgb);float fresnel=.31+.69*pow(1.-max(0.,normalize(v).y),2.);col+=refl*vec3(.97,.96,1.)*(.32+.76*puddle)*fresnel*(1.-.26*paint)*(1.-pavement*.48);col*=mix(1.,.43,smoothstep(2.66,3.55,side));col+=crests*(vec3(.117,.125,.156)+source*.32+refl*.58);vec2 scale=vec2(.3472222,1.0416667);vec2 ax=dFdx(wp.xz)*scale,ay=dFdy(wp.xz)*scale;if(nearby>0.){for(int i=0;i<3;i++){vec2 d=wp.xz-plates[i].xy;if(dot(d,d)<.81){float r=length(d),mask=1.-smoothstep(.564,.892,r+.121*(b.g-.5));float proximity=1.-smoothstep(5.88,7.55,length(v));float phase=clock*6.7+r*53.+sin(dot(d,vec2(8.,7.)))+a.g*5.67;float stream=smoothstep(.6,.99,sin(phase))*smoothstep(.37,.68,b.g*.48+a.g*.52);vec3 light=vec3(.137,.182,.26)+source*.52+refl*.63;vec3 pool=col*.814+refl*.097+light*(.044+.292*stream*shower);if(r<.496){vec2 tc=d*scale+vec2((.5+plates[i].z)/3.,.5);vec3 metal=textureGrad(iron,tc,ax,ay).rgb;float polish=smoothstep(.041,.48,max(max(metal.r,metal.g),metal.b));float ridge=metal.g-textureGrad(iron,tc-vec2(.00124,.0053),ax,ay).g;float patina=.68+.26*c.r+.19*b.g;vec3 cover=metal*(vec3(.394,.402,.512)+source*.592)*patina;cover+=refl*(.29+.57*polish)*(.18+fresnel);cover+=ridge*(vec3(.244,.26,.298)+.5*source);cover+=light*(.015+polish*(.31*crests+.135*stream*shower+.063*c.r));pool=mix(cover,pool,smoothstep(.465,.48,r));}col=mix(col,pool,proximity*mask);}}}col*=texture2D(contactMap,(wp.xz+vec2(32.,36.))/64.).r;vec2 shadow=wp.xz-fox.xy;if(dot(shadow,shadow)<3.52){float dist=length(wp.xz-fox.zw);col+=vec3(.374,.143,.029)*exp(-3.94*dist)*(.79+.33*gritVal);col*=1.-.51*exp(-6.5*dot(shadow,shadow));for(int j=0;j<2;j++){vec2 toe=wp.xz-boots[j].xy;col*=1.-.84*exp(-46.*dot(toe,toe)-boots[j].z*18.);}}vec2 diff=wp.xz-catShadow.xy;float sideCat=dot(diff,vec2(catShadow.w,-catShadow.z));col*=1.-.76*exp(-9.*dot(diff,diff)-26.*sideCat*sideCat);if(dot(diff,diff)<.36){for(int j=0;j<4;j++){vec2 d=wp.xz-feet[j].xy;float side=dot(d,vec2(catShadow.w,-catShadow.z));float h=feet[j].z;col*=1.-(.87-9.*h)*exp(-(dot(d,d)+side*side)/(.0036+.04*h));}}gl_FragColor=vec4(mist(col,v),1.);}",d1=" varying vec3 wp;uniform sampler2D grit;uniform float clock,shower;void main(){vec3 ray=normalize(wp-cameraPosition);float a=max(ray.y,0.);vec3 col=mix(vec3(.31,.17,.395),vec3(.028,.032,.116),smoothstep(.0,.82,a));col+=vec3(.006,.054,.14)*exp(-pow(abs(a-.31)*4.,2.));vec2 sky=ray.xz/(a+.245);vec2 uv=sky*vec2(.061,.114);float t=clock*.00093;float deck=.68*texture2D(grit,uv+vec2(t,0.)).b+.22*texture2D(grit,uv*2.92+vec2(t*1.9,.013)).b+.10*texture2D(grit,uv*7.61+vec2(t*5.4,.14)).g;float cloud=smoothstep(.36,.63,deck+.043*shower-.055);vec3 delta=ray-normalize(vec3(-.239,.748,-1.));float r=length(delta);float glow=exp(-5.8*r);col+=vec3(.196,.325,.596)*glow+vec3(.34,.343,.393)*exp(-29.*r);col+=vec3(.151,.141,.263)*cloud*(.39+glow);float edge=1.-smoothstep(.056,.059,r);float rock=texture2D(grit,delta.xy*.405).b+.33*texture2D(grit,delta.xy*1.74).g;float maria=.633+.234*smoothstep(.428,.751,rock);vec3 moon=vec3(1.,.963,.886)*(maria+.104*smoothstep(.044,.056,r));col=mix(col,moon,edge);vec3 haze=mix(vec3(.249,.137,.326),vec3(.059,.072,.183),smoothstep(.24,.84,a));col=mix(col,haze+glow*vec3(.31,.44,.696),cloud*.66);gl_FragColor=vec4(col,1.);}",du=" varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",p1=" uniform sampler2D sceneMap;uniform sampler2D bloom;uniform float clock,smoothEdge;uniform vec2 pixelSize;varying vec2 st;void main(){vec3 c=texture2D(sceneMap,st).rgb;if(smoothEdge>.5){vec2 a=pixelSize*.5,b=a*vec2(-1.,1.);vec3 m=(texture2D(sceneMap,st+a).rgb+texture2D(sceneMap,st-a).rgb+texture2D(sceneMap,st+b).rgb+texture2D(sceneMap,st-b).rgb)*.25;c=mix(c,m,.59*smoothstep(.036,.24,length(m-c)));}vec3 glow=texture2D(bloom,st).rgb;c+=glow*.63;c=(c-.206)*1.105+.188;c+=vec3(.004,.008,.032);vec2 e=(st-.5)*1.58;c*=1.-.26*dot(e,e);vec3 h=max(c-.81,vec3(0.));c-=h*h/(h+.265);float g=fract(52.982*fract(dot(gl_FragCoord.xy+fract(clock)*21.31,vec2(.06711056,.00583715))));gl_FragColor=vec4(c+(g-.5)*.021,1.);}",m1=" varying vec2 st;uniform sampler2D inputMap;uniform vec2 stepDir,pixelSize;uniform float extract;vec3 light(vec2 p){vec3 c=texture2D(inputMap,p).rgb;return c*smoothstep(.51,.936,max(max(c.r,c.g),c.b));}vec3 tap(float a){vec2 p=st+a*stepDir;vec3 result=texture2D(inputMap,p).rgb;if(extract>.5){vec2 q=pixelSize*vec2(1.,-1.);result=(light(p+pixelSize)+light(p-pixelSize)+light(p+q)+light(p-q))*.25;}return result;}void main(){vec3 c=tap(0.)*.227;c+=(tap(1.385)+tap(-1.385))*.316;c+=(tap(3.231)+tap(-3.231))*.0705;gl_FragColor=vec4(c,1.);}";function N_(){let n=new Uint8Array(2621440);for(let[r,o,a,c,l,h,d,f]of Tf){let p=(r+32)*2-.5,g=(o+1)*2-.5,x=(a+36)*2-.5,m=f*2;for(let u=Math.max(0,Math.ceil(x-m));u<=Math.min(127,x+m);u++)for(let _=Math.max(0,Math.ceil(g-m));_<=Math.min(39,g+m);_++)for(let y=Math.max(0,Math.ceil(p-m));y<=Math.min(127,p+m);y++){let M=((y-p)**2+(_-g)**2+(u-x)**2)/(m*m);if(M>1)continue;let A=d*132*(1-M)**2/(1+6*M),w=((u*40+_)*128+y)*4;n[w]=Math.min(255,n[w]+c*A),n[w+1]=Math.min(255,n[w+1]+l*A),n[w+2]=Math.min(255,n[w+2]+h*A)}}let s=new $r(n,128,40,128);return s.minFilter=s.magFilter=yn,s.needsUpdate=!0,s}function F_(){let t=new Uint8Array(1048576);t.fill(255);for(let[s,r,o,a]of Qi){let c=(s+32)*16,l=(o+32)*16,h=(r+36)*16,d=(a+36)*16,f=7;for(let p=Math.max(0,Math.floor(h-f));p<Math.min(1024,d+f);p++)for(let g=Math.max(0,Math.floor(c-f));g<Math.min(1024,l+f);g++){let x=Math.max(0,c-g-.5,g+.5-l),m=Math.max(0,h-p-.5,p+.5-d),u=1-.57*Math.exp(-(x*x+m*m)*.114);t[g+p*1024]=Math.min(t[g+p*1024],Math.round(u*255))}}let n=new As(t,1024,1024,na);return n.minFilter=kn,n.magFilter=yn,n.generateMipmaps=!0,n.needsUpdate=!0,n}function O_(){let e=new Uint8Array(262144);for(let s=0;s<e.length;s++)e[s]=Ot()*256;let t=e.slice();for(let s=0;s<256;s++)for(let r=0;r<256;r++){let o=(s*256+r)*4;for(let a of[1,2]){let c=0,l=0;for(let h=a==1?2:4;h<=64;h*=2){let d=r-r%h,f=s-s%h,p=(r-d)/h,g=(s-f)/h,x=(u,_)=>t[(_%256*256+u%256)*4+a],m=1/(1+.018*h);c+=m*((1-g)*((1-p)*x(d,f)+p*x(d+h,f))+g*((1-p)*x(d,f+h)+p*x(d+h,f+h))),l+=m}e[o+a]=Math.min(255,Math.max(0,(c/l-127)*2.3+127))}}let n=new As(e,256,256);return n.minFilter=kn,n.magFilter=yn,n.generateMipmaps=!0,n.wrapS=n.wrapT=jr,n.needsUpdate=!0,n}function B_(i,e){let t=[],n=[],s=[];for(let[a,c,l,h,d,f,p,g]of Ef)for(let[x,m]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])t.push(a,c,l),n.push(h*g,d*g,f*g),s.push(x,m,p);let r=new Rt;for(let[a,c]of[["position",t],["tint",n],["corner",s]])r.setAttribute(a,new dt(c,3));let o=new pt(r,new Et({uniforms:e,vertexShader:" attribute vec3 tint,corner;varying vec3 col;varying vec2 st;void main(){st=corner.xy;vec4 pos=viewMatrix*vec4(position,1.);col=tint*smoothstep(.1,1.5,-pos.z)*exp(.035*pos.z);pos.xy+=corner.xy*corner.z*.61;pos.z+=min(corner.z*.161,.36);gl_Position=projectionMatrix*pos;}",fragmentShader:" varying vec3 col;varying vec2 st;void main(){float f=max(1.-length(st),0.);gl_FragColor=vec4(col*f*f*f,1.);}",transparent:!0,depthWrite:!1,blending:Ji}));o.frustumCulled=!1,i.add(o)}function z_(i,e){let t=new Et({uniforms:e,transparent:!0,depthWrite:!1,blending:Ji,vertexShader:" varying vec2 st;void main(){st=uv;vec4 origin=modelViewMatrix*vec4(0.,0.,0.,1.);origin.xy+=vec2(position.x,position.y+.475)*modelMatrix[0].x;gl_Position=projectionMatrix*origin;}",fragmentShader:" varying vec2 st;uniform sampler2D grit;uniform float clock;uniform mat4 modelMatrix;void main(){vec2 q=st*vec2(.26,.3)+vec2(modelMatrix[3].z*.094,0.);float a=texture2D(grit,q+vec2(clock*.024,-clock*.092)).b;float b=texture2D(grit,q*.61+vec2(-clock*.021,-clock*.068)).b;float center=st.x-.5+(.5-b)*st.y*.57+sin(6.28*st.y-clock*1.2)*.046;float form=1.-smoothstep(.04,.137+.36*st.y,abs(center));float fade=smoothstep(0.,.108,st.y)*(1.-st.y)*(1.-st.y);gl_FragColor=vec4(vec3(.99,.83,.74)*.52*form*fade*(a*.44+b*.66),1.);}"}),n=new Zi(.97,.95),s;for(let r of Af){let o=new pt(n,t);r[4]&&(s=o),o.position.set(...r),o.scale.setScalar(r[3]),o.renderOrder=170,i.add(o)}return r=>{s&&(s.visible=r>.01,s.visible&&s.scale.setScalar(r*.653))}}function k_(i,e){let t=new Rt,n=[],s=[];for(let o=0;o<1900;o++){let a=Ot(),c=Ot(),l=Ot();for(let[h,d]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])n.push(a,c,l),s.push(h,d)}t.setAttribute("position",new dt(n,3)),t.setAttribute("uv",new dt(s,2));let r=new pt(t,new Et({uniforms:e,transparent:!0,depthWrite:!1,blending:Ji,vertexShader:` ${Il}uniform float clock,shower;uniform vec3 cap;uniform highp sampler3D lightmap;varying vec3 streak;void main(){vec3 drop=position*vec3(21.,10.,21.);drop.y=mod(drop.y-clock*(8.2+position.x*1.4),10.);drop.x+=drop.y*(.074+.024*cos(clock*.63));drop.xz=mod(drop.xz-cameraPosition.xz+10.5,21.)+cameraPosition.xz-10.5;vec4 p=viewMatrix*vec4(drop,1.);float alpha=smoothstep(.3,2.,-p.z)*(1.-smoothstep(6.,11.,-p.z))*(.151+.153*position.z)*(1.-uv.y);vec2 block=abs(mod(drop.xz+vec2(10.5,14.5),21.)-10.5);float awning=step(2.78,min(block.x,block.y))*step(3.53,max(block.x,block.y))*step(drop.y,2.59);if(drop.z>20.39)awning=step(drop.z,23.49)*step(22.86,drop.z)*step(3.52,block.x)*step(drop.y,3.31);float market=step(drop.x,-26.788)*step(-27.86,drop.z)*step(drop.z,20.182)*step(drop.y,5.05);if(block.y<3.35&&drop.x<-24.44&&drop.y<3.722&&drop.z>-27.97)market=1.;awning=max(awning,fabric(drop.xz)*step(drop.y,2.53));awning=max(awning,pierRoof(drop.xz)*step(drop.y,3.38));float radius=length(drop.xz-cap.xz);awning=max(awning,step(radius,.834)*step(drop.y,cap.y-.287*radius));vec3 glow=texture(lightmap,(drop+vec3(32.,1.,36.))/vec3(64.,20.,64.)).rgb;streak=alpha*shower*(1.-awning)*(1.-market)*(vec3(.63,.73,.88)+glow*1.24);p.xy+=vec2((uv.x-.5)*.006*max(1.,-p.z*.37)+uv.y*.014,uv.y*.137);gl_Position=projectionMatrix*p;}`,fragmentShader:" varying vec3 streak;void main(){gl_FragColor=vec4(streak,1.);}"}));return r.frustumCulled=!1,r.renderOrder=200,i.add(r),r}var Na=class extends Error{},Fa=class extends Error{};async function g1(i){let e=i.getContext("webgl2",{alpha:!1,antialias:!1,powerPreference:"high-performance"})??i.getContext("webgl2");if(e===null)throw new Na("WebGL 2 context unavailable");let t=new yl({canvas:i,context:e}),n=new Qr,s=new cn(65,1,.041,158),r=s.clone(),o=new En(4,4,{resolveDepthBuffer:!1}),a=new En(4,4),c=matchMedia("(pointer:coarse)").matches,l=le=>e.getInternalformatParameter(e.RENDERBUFFER,le,e.SAMPLES),h=l(e.RGBA8),d=l(e.DEPTH_COMPONENT24),f=[4,2].filter(le=>h.includes(le)&&d.includes(le)),p={},g=(le,Se,te)=>new Et({uniforms:p,vertexShader:le,fragmentShader:Se,...te}),x=g(h1,f1),m=g(uu,u1),u=g(uu,d1,{side:Qt,depthWrite:!1});t.setRenderTarget(a),t.compile(new pt(new Rt,[x,m,u]),s,n),t.setRenderTarget(null),e.flush();let _=new En(4,4,{depthBuffer:!1}),y=_.clone(),M=new Qo().loadAsync("./lights.webp").catch(()=>null),A=Array.from({length:6},()=>new V),w=Array.from({length:4},()=>new V),R=Array.from({length:4},()=>new V(0,0,-100)),L=Array.from({length:3},()=>new V(0,0,-100)),S=Ap();Object.assign(p,{fox:{value:new Mt},cap:{value:new V},boots:{value:[new V,new V]},bootWave:{value:[new V(0,0,-99),new V(0,0,-99)]},chime:{value:new Float32Array(14)},ferry:{value:new V},bands:{value:new Float32Array(16)},attract:{value:S.texture},labels:{value:X0()},impacts:{value:A},catShadow:{value:new Mt},ripples:{value:L},pawPrints:{value:R},feet:{value:w},shower:{value:1},smoothEdge:{value:0},atlas:{value:null},grit:{value:O_()},lightmap:{value:null},clock:{value:0},mirrored:{value:a.texture},pixelSize:{value:new xt},sceneMap:{value:o.texture},bloom:{value:y.texture}});let b=xp(n,x),P=bp(n,x),k=lp(n),N=Q0(n,x);n.add(b),Xp(n,x);let H=Zp(n,x,p.chime.value),j=c1(n,x),Y=Vp(n,x),K=Sp(n,x),X=Cp(n,x,p.catShadow.value,R,w),se=wp(n,x),fe=kp(n,x),de=S0(n,x),Be=Bp(n,x),Xe=new pt(new $o(92,18,9),u);Xe.renderOrder=-50,n.add(Xe),yp(n,x,p),p.lightmap.value=N_(),p.contactMap={value:F_()};let J=z_(n,p),oe=U0(n,x);B_(n,p);let we=k_(n,p),he=W0(n,x,A),Ne=Array.from({length:3},()=>new V);p.plates={value:Ne},p.iron={value:vp()};let De=new pt(new Zi(129,129),m);De.rotation.x=-ve*.5,De.renderOrder=100,n.add(De);let He=_p(De,p),at=Np(n,x,p,He),Ye=Op(n,x,p.clock),mt=new Qr,U=new to(-1,1,1,-1,0,1),sn=g(du,p1,{depthTest:!1,depthWrite:!1}),Je=new pt(new Zi(2,2),sn);Je.frustumCulled=!1,mt.add(Je);let Qe=new Et({vertexShader:du,fragmentShader:m1,depthTest:!1,depthWrite:!1,uniforms:{inputMap:{value:null},extract:{value:0},stepDir:{value:new xt},pixelSize:p.pixelSize}});t.setRenderTarget(a),t.compile(n,s),t.compile(new pt(Je.geometry,Qe),U,mt),t.setRenderTarget(null),t.compile(mt,U),e.flush();let Te,st,Pe=0,I=0,T=!1;function G(){let le=T?0:c?Te*st>14e5?0:2:4,Se=f.find(te=>te<=le)||0;o.samples!==Se&&(o.dispose(),o.samples=Se),p.smoothEdge.value=Se?0:1}function ee(le=1){let Se=innerWidth/innerHeight,te=Math.min(devicePixelRatio,Math.sqrt(195e4/(innerWidth*innerHeight)))*le;Te=Math.max(64,Math.floor(innerWidth*te)),st=Math.max(64,Math.floor(innerHeight*te)),t.setSize(Te,st,!1),o.setSize(Te,st),a.setSize(Math.ceil(Te*.51),Math.ceil(st*.51)),G(),_.setSize(Math.ceil(Te/4),Math.ceil(st/4)),y.setSize(_.width,_.height),p.pixelSize.value.set(1/Te,1/st);for(let pe of[s,r])pe.fov=66+Math.max(0,Math.min(26,48*(1-Se))),pe.aspect=Se,pe.updateProjectionMatrix()}ee();function ie(le,Se,te,pe,Re){Je.material=Qe,Qe.uniforms.inputMap.value=le.texture,Qe.uniforms.extract.value=Re,Qe.uniforms.stepDir.value.set(te/_.width,pe/_.height),t.setRenderTarget(Se),t.render(mt,U)}function Q(le,Se,te,pe){let{x:Re,y:ze,z:xe,pitch:nt,yaw:Ze}=le;if(o.samples){let Z=Se-I;Pe=document.hidden?0:Math.max(0,Pe+(Z>.028?Math.min(Z,.05):-2*Z)),Pe>2.15&&(T=!0,G())}I=Se;let gt=0;for(let[Z,ne,Me]of da)gt<3&&(Re-Z)**2+(xe-ne)**2<72.25&&Ne[gt++].set(Z,ne,Me);for(;gt<3;)Ne[gt++].set(77,77,0);p.clock.value=Se,p.shower.value=Rl(Se),N.update(le,te),S.update(Se,te),te.bands&&(p.bands.value=te.bands),fe(Se,te),K(Re,xe,Se,ze),J(oe(te)),he(te),de(te),X(Re,xe,Se,te,ze,Ze,nt),H(Se,te,Re,xe),at(le,Se,pe,te),Ye(Se),Be(Se,te,Re,xe,pe),k(Se),Y(Se),j(Se,te),se(Se,te,Re,xe);let F=Jf(Se);p.ferry.value.set(F.x,F.z,F.dir),P.position.set(F.x,.035*Math.sin(Se*2.71),F.z),P.rotation.set(.023*Math.sin(Se*1.79),0,.011*Math.sin(Se*2)),P.visible=Math.abs(F.x)<59.6,P.scale.x=F.dir;let me=jf(Se);b.position.set(me.x,4.275,me.z),b.scale.x=me.dir,s.position.set(Re,ze,xe),s.rotation.set(nt,Ze,0,"YXZ"),r.position.set(Re,-ze,xe),r.rotation.set(-nt,Ze,0,"YXZ"),we.visible=De.visible=!1,t.setRenderTarget(a),t.render(n,r),we.visible=De.visible=!0,t.setRenderTarget(o),t.render(n,s),ie(o,_,1,0,1),ie(_,y,0,1,0),t.setRenderTarget(null),Je.material=sn,t.render(mt,U)}if(p.atlas.value=await M,!p.atlas.value)throw new Fa("Could not load lights.webp");p.atlas.value.flipY=!1,p.atlas.value.anisotropy=4,p.atlas.value.needsUpdate=!0;let Fe=0;function _e(le,Se,te,pe,Re,ze,xe,nt){(pe.surface==="puddle"||pe.surface==="iron")&&L[Fe++%3].set(le,Se,te),He(le,Se,te,pe,Re,ze,xe,nt)}return{size:ee,draw:Q,footfall:_e,soda:N,impacts:A,cat:p.catShadow.value,paws:R,get samples(){return o.samples}}}var Ys=Math.random,fs=Math.PI*2,Ie=(i,e)=>i+(e-i)*Ys(),Rr=()=>Ys()*2-1;function ai(i,e,t,n=1){let s=i.createBuffer(n,Math.round(e*i.sampleRate),i.sampleRate);for(let r=0;r<n;r++)t(s.getChannelData(r),i.sampleRate,r);return s}function Ht(i,e,t,n,s,r,o){let a=Math.round(t*e),c=Math.floor(r*e),l=n/e,h=0,d=0;for(let f=0;f<c;f++){let p=(f+a)%i.length,g=f/c;h+=l*(1+o*g),d+=.42*(Rr()-d),i[p]+=s*Math.min(f/9,1)*Math.exp(-6.1*g)*(1.03*d+Math.sin(h*fs)*(.21+.18*o))}}function x1(i,e){return ai(i,e,(t,n)=>{for(let s=0;s<e*131;s++)Ht(t,n,Ys()*e,Ie(1550,6840),Ie(.009,.067),Ie(.011,.051),Ie(.02,.34));for(let s=0;s<e*9;s++)Ht(t,n,Ys()*e,Ie(673,2700),Ie(.016,.091),Ie(.027,.12),Ie(.25,.96))})}function v1(i){return ai(i,4.23,(e,t)=>{for(let n=0;n<625;n++){let s=Ys()*4.23;Ht(e,t,s,Ie(2440,6511),Ie(.014,.203)*(.8+.48*Math.sin(s*3)),Ie(.006,.031),.08)}})}function _1(i){return ai(i,5.321,(e,t)=>{for(let n=0;n<e.length;n++){let s=n/t,r=fs*s,o=r*87.6+.76*Math.sin(4.31*r)+.067*Math.sin(1.78*r),a=Math.max(0,Math.min(1,(s-.117)*11,(5.022-s)*14));e[n]=a*(.011*Math.sin(o)+.006*Math.sin(o*2)+.004*Math.sin(o*3)+.004*Rr())}for(let n=.679;n<5.21;n+=Ie(.009,.041)){let s=(n-.679)/4.53;Ht(e,t,n,Ie(421,687)+421*s,Ie(.043,.096),Ie(.053,.127),.55)}})}function y1(i){return ai(i,3.12,(e,t)=>{for(let n=.025;n<2.715;n+=Ie(.004,.017)){let s=n/2.715,r=Ie(.029,.073)*Math.min(1,n*12,(2.715-n)*8);Ht(e,t,n,Ie(415,1360)*(1+s*.57),r,Ie(.035,.099),Ie(.36,1.24)),Ys()<.17&&Ht(e,t,n,Ie(233,402)+s*208,r*1.171,.107,1.07)}Ht(e,t,2.812,513,.109,.099,1.73),Ht(e,t,2.954,787,.081,.114,1.51)})}function M1(i){return ai(i,3,(e,t)=>{for(let n=0;n<e.length;n++)e[n]=Rr()})}function b1(i){return ai(i,.63,(e,t,n)=>{let s=0;for(let r=Math.floor(.019*t);r<e.length;r++)s+=.39*(Rr()-s),e[r]=s*Math.exp(-r/t*10);for(let r of[.025,.041,.073,.095])e[Math.round((r+n*.004)*t)]+=Ie(2,3.1)},2)}function V_(i,e,t){let n=e=="iron",s=e=="puddle",r=e=="tile"||n,o=e=="stone",a=e=="wood";return ai(i,.43,(c,l)=>{let h=Ie(.083,.126),d=Ie(.115,.171),f=Ie(.86,1.18),p=0,g=0,x=0,m=0,u=0,_=0,y=0;for(let M=0;M<c.length;M++){let A=M/l,w=Rr();p+=.044*(w-p),g+=.167*(w-g),x+=.078*(p-x),m+=.47*(w-m),u+=.7*(w-u);let R=Math.min(A*(o?74:104),1)*Math.exp(-27*A),L=Math.max(0,A-h),S=Math.min(1,L*86)*Math.exp(-34*L),b=Math.exp(-(((A-d)/.058)**2)),P=.77*R+.68*S;if(c[M]=f*(P*(1.21*x+.215*(g-p))+(R*.042+b*.037)*(m-g)+.026*b*(u-m)),o){_+=.085*(g-_),y+=.155*(w-y);let k=1+.321*Math.sin(A*182+t)+.22*Math.sin(A*535+d*91),N=Math.exp(-(((A-d+.013)/.069)**2))*k;c[M]=f*((1.03*x+.163*(y-_))*(R+.43*S)+.114*N*(y-_)+.022*b*(u-m))}if(r){let k=Math.min(A*77,1)*Math.exp(-20*A),N=Math.min(L*45,1)*Math.exp(-22*L),H=119+t*8,j=X=>Math.sin(fs*X*(H+58*Math.exp(-X*34)))*Math.exp(-31*X)*Math.min(1,240*X),Y=(k+.55*N)*(.74*x+.072*(g-p)),K=b*(.026*(g-p)+.009*(m-g));c[M]=f*(Y+K+.046*j(A)+.021*j(L))}}if(n){for(let M=0;M<c.length;M++)c[M]*=.84;for(let[M,A]of[[.004,1],[.046,.33],[h,.47]]){let w=Math.floor(M*l);for(let[R,L,S]of[[141,.084,22],[309,.047,17],[502,.035,20],[929,.023,33],[1547,.019,39]]){let b=(R+t*1.19)*fs/l;for(let P=0;P<c.length-w;P++)c[w+P]+=Math.sin(P*b)*A*L*Math.min(P*610/l,1)*Math.exp(-S*P/l)}}for(let M=0;M<21;M++)Ht(c,l,Ie(.024,.195),Ie(1131,3418),.027,.057,.85)}else if(a){let M=[121,142,133,152,127][t],A=M*2.36;for(let w=0;w<c.length;w++){let R=w/l,L=Math.max(0,R-h),S=b=>(Math.sin(fs*M*b)*.049+Math.sin(fs*A*b)*.028)*Math.exp(-31*b)*Math.min(1,b*353);c[w]=c[w]*.62+S(R)+S(L)*.56}for(let w of[.009,h])Ht(c,l,w,Ie(546,758),.049,.071,.014)}else if(o)for(let M=0;M<9;M++)Ht(c,l,Ie(.036,.201),Ie(862,2410),Ie(.009,.031),Ie(.018,.061),.087);else if(r){let M=t%2?827:909;Ht(c,l,.012,M,.031,.11,.014),Ht(c,l,h,M*1.54,.014,.078,.035)}else{for(let M=0;M<(s?55:13);M++){let A=Ie(.015,s?.238:.124);Ht(c,l,A,Ie(790,4720),Ie(.007,s?.047:.023),Ie(.013,.065),Ie(.21,1.18))}if(s)for(let M=0;M<4;M++)Ht(c,l,Ie(.023,.18),Ie(521,1301),Ie(.033,.078),Ie(.051,.126),Ie(.8,1.98))}})}function pu(i){return ai(i,.42,(e,t)=>{for(let n=0;n<32;n++){let s=Ie(.054,.195);Ht(e,t,s,Ie(738,2913),Ie(.013,.054),Ie(.023,.083),Ie(.31,.96))}for(let n=0;n<19;n++){let s=Ie(.162,.356);Ht(e,t,s,Ie(620,3073),Ie(.014,.062),Ie(.023,.063),Ie(.46,1.41))}for(let n of[.064,.104,.198,.259])Ht(e,t,n,Ie(375,681),.066,.095,1.51)})}function S1(i){return Object.fromEntries(["puddle","street","tile","stone","wood","iron"].map(e=>[e,Array.from({length:5},(t,n)=>V_(i,e,n))]))}function mu(i){return ai(i,3.71,(e,t)=>{for(let n=0;n<1484;n++){let s=Ys()*3.71;Ht(e,t,s,Ie(1117,4733),Ie(.006,.041),Ie(.013,.095),Ie(.18,.71))}for(let n=0;n<34;n++){let s=Ys()*3.71,r=Ie(192,635);for(let o=0;o<5;o++)Ht(e,t,s+o*.027,r*Ie(.77,1.19),Ie(.016,.071),Ie(.072,.21),Ie(.43,1.72))}})}function w1(i){return ai(i,.632,(e,t)=>{let n=0,s=0;for(let r=0;r<e.length;r++){let o=r/t,a=491+224*Math.exp(-(((o-.193)/.116)**2))-197*o+14*Math.sin(o*43);n+=fs*a/t;let c=Math.exp(-(((o-.242)/.161)**2)),l=Math.sin(n+.42*Math.sin(n))+.4*c*Math.sin(2*n)+.135*Math.sin(3*n)+.095*Math.sin(5*n);s+=.33*(Rr()-s),e[r]=(l+.21*s)*Math.min(1,o*16,(.632-o)*9)*(.142+c*.84)}})}function T1(i){return ai(i,4,(e,t)=>{let n=0;for(let s=0;s<e.length;s++){let r=fs*s/t,o=Math.sin(.5*r),a=24.5*r+1.86*o+.086*Math.sin(3*r)+.09*Math.sin(7.25*r),c=1/(1+5*(1-Math.cos(a)));n+=.19*(Rr()-n);let l=.22*Math.sin(a*2)+.38*Math.sin(4*a)+.26*Math.sin(5*a+.73)+.16*Math.sin(7*a);e[s]=(.29+.71*Math.abs(o))*(l*(.52+c)+n*(.14+1.79*c))}})}function E1(i){return ai(i,3.35,(e,t)=>{for(let n=0;n<e.length;n++){let s=n/t,r=s*fs*261.626,o=Math.sin(r*2.997)*Math.exp(-s*6)*.27,a=.69*Math.sin(r+o)+.24*Math.sin(r*1.0036),c=.16*Math.sin(r*2.004)*Math.exp(-s*3.4)+.081*Math.sin(r*4.81)*Math.exp(-s*11);e[n]=(a+c)*Math.min(s*136,1)*Math.exp(-s*1.87)*Math.min(1,(3.35-s)*5)}})}var ue=(i,e)=>i+(e-i)*Math.random(),Zs=i=>440*2**((i-69)/12),A1=[[38,53,60,64,69],[43,53,59,64,69],[36,52,59,62,67],[36,52,55,59,62],[41,52,57,60,67],[40,50,56,60,65],[45,55,60,64,71],[45,55,58,64,69]],G_=[[76,74],[71,69],[67,64],[null,67],[69,72],[68,71],[76,79],[73,69]],Ql=class{constructor(){Nn(this,"muted",!1);Nn(this,"paused",!1);Nn(this,"zones",[]);Nn(this,"beats",[-10,-10,-10]);Nn(this,"count",0);Nn(this,"soles",[0,0]);Nn(this,"landings",[-100,-100]);Nn(this,"surface","street")}start(){if(this.paused=!1,this.ctx){this.ctx.resume(),this.apply();return}let e=this.ctx=new AudioContext;e.resume();let t=this.master=this.gain(e.destination,0),n=e.createDynamicsCompressor();n.threshold.value=-8,n.knee.value=6,n.ratio.value=5,n.attack.value=.004,n.release.value=.21,n.connect(t);let s=this.city=this.gain(n,1.04),r=this.locals=this.gain(s,1.1),o=e.createConvolver();o.buffer=b1(e),r.connect(o),o.connect(this.gain(s,.226)),this.noise=M1(e),this.shoes=S1(e),this.keys=E1(e),this.sizzle=v1(e),this.left=this.pan(r,-.21),this.right=this.pan(r,.21),this.distant=this.gain(s,.89);let a=this.roof=e.createBiquadFilter();a.frequency.value=16400,a.Q.value=-4,a.connect(s),this.rain=this.gain(a,.85);for(let g of[-1,1]){let x=this.pan(this.rain,g*.74);this.hiss(x,1745,.051,g>0?.89:1.06),this.hiss(x,5600,.016,g>0?1.05:.94),this.hiss(x,378,.081,g>0?.83:1.07),this.hiss(this.pan(this.distant,g*.47),112,.158,g>0?.74:.89),this.drops=x1(e,g>0?6.73:5.83),this.play(x,this.drops,0,.37,1,!0)}this.blocks=Qi.filter(([g,x,m,u])=>m-g>6&&u-x>2.21||u-x>6&&m-g>2.21);let c=()=>e.createGain(),l=c(),h=c(),d=(g,x)=>{let m=c();return m.connect(this.gain(l,g)),m.connect(this.gain(h,x)),m};this.keysBus=d(.81,.24),this.leadBus=d(.265,.83),this.rhythm=d(.47,.52),this.eq=e.createAnalyser(),this.eq.fftSize=1024,this.eq.smoothingTimeConstant=.57,l.connect(this.eq),h.connect(this.eq),this.fft=new Uint8Array(512),this.bands=new Float32Array(16);let f=(g,x,m,u,_,y)=>{let M=this.pan(r,0),A=e.createBiquadFilter();A.frequency.value=4800,A.Q.value=-4,A.connect(M);let w=this.gain(A,0);return{type:g,id:x,x:m,y:u,z:_,r:y,node:w,pan:M,lp:A,next:0,level:0,serial:0,struck:-99}},p=[];for(let[g,x,m,u,_,y,M]of Tt){let A=f(g,M,x,m,u,_);if(this.zones.push(A),g==="music"){let w=A.second=f("musicR",M,x,m,u,_);p.push(w);for(let R of[A,w]){let L=R===A?-.909:1.985;R.offsetX=L*Math.cos(y)-.452*Math.sin(y),R.offsetZ=-L*Math.sin(y)-.452*Math.cos(y),R.r=14.16}l.connect(A.node),h.connect(w.node)}}this.zones.push(...p),this.waterfront=new Fl(this),this.next=e.currentTime,this.bar=0,this.dropAt=0,this.apply()}gain(e,t){let n=this.ctx.createGain();return n.gain.value=t,n.connect(e),n}pan(e,t){let n=this.ctx.createStereoPanner();return n.pan.value=t,n.connect(e),n}play(e,t,n,s=1,r=1,o=!1){let a=this.ctx,c=a.createBufferSource();return c.buffer=t,c.loop=o,c.playbackRate.value=r,c.connect(this.gain(e,s)),c.start(Math.max(n,a.currentTime),o?ue(0,t.duration):0),c}hiss(e,t,n,s=1){let r=this.ctx.createBiquadFilter();return r.frequency.value=t,r.Q.value=-3,r.connect(e),this.play(r,this.noise,0,n,s,!0)}burst(e,t,n,s,r,o=1){let a=this.ctx,c=a.createBiquadFilter(),l=this.gain(e,0),h=a.createBufferSource();h.buffer=this.noise,h.playbackRate.value=o,c.type="bandpass",c.frequency.value=n,c.Q.value=.84,l.gain.setValueAtTime(0,t),l.gain.linearRampToValueAtTime(s,t+.008),l.gain.exponentialRampToValueAtTime(1e-5,t+r),h.connect(c),c.connect(l),h.start(t,ue(.01,1.5)),h.stop(t+r+.02)}apply(){if(!this.ctx)return;let e=this.muted||document.hidden?0:this.paused?.48:1.61;this.master.gain.setTargetAtTime(e,this.ctx.currentTime,.036)}pause(){this.paused=!0,this.waterfront?.rest(),this.apply()}tone(e,t,n,s,r,o=1,a="sine"){let c=this.ctx,l=c.createOscillator(),h=this.gain(e,0);l.type=a,l.frequency.setValueAtTime(t,n),l.frequency.exponentialRampToValueAtTime(t*o,n+r),h.gain.setValueAtTime(0,n),h.gain.linearRampToValueAtTime(s,n+.005),h.gain.exponentialRampToValueAtTime(1e-5,n+r),l.connect(h),l.start(n),l.stop(n+r+.03)}shift(e=1){if(!this.ctx)return;let t=this.ctx.currentTime;this.burst(this.locals,t+.025,1114,.129*e,.483),this.burst(this.locals,t+.183,361,.153*e,.367),this.tone(this.locals,168,t+.284,.018*e,.32,.71)}step(e,t,n=0,s=this.ctx?.currentTime||0){let r=++this.count%2;this.surface=fo(e,t);let o=this.surface==="puddle",a=o?.62+.38*pa(e,t):0,c=this.soles[r]*Math.exp((this.landings[r]-s)*.097);if(this.film=o||c<.085?0:c,this.spray=(a||this.film*.273)*(1-.29*n),this.soles[r]=a||this.film*.667,this.landings[r]=s,!this.ctx)return;let l=this.count%2?this.left:this.right,h=this.shoes[this.surface];this.variant=((this.variant||0)+1+Math.floor(ue(0,4)))%5;let d=this.surface==="iron"?.697:this.surface==="stone"?.69:this.surface==="tile"?.517:this.surface==="puddle"?.766:.784;if(this.play(l,h[this.variant],this.ctx.currentTime,ue(.55,.776)*d*(1-.48*n),ue(.907,1.061)),this.spray){this.beads??(this.beads=pu(this.ctx));let f=.537*this.spray+.133*this.film;this.play(l,this.beads,this.ctx.currentTime,f*(1-.25*n),ue(.88,1.12))}}pad(e,t,n){if(e.level<.001||this.paused)return;let s=this.ctx.currentTime;e.struck=s,e.serial++,e.surface=t,this.play(e.node,this.shoes[t][e.serial%5],s,ue(.405,.457),ue(1.19,1.34)),n&&(this.beads??(this.beads=pu(this.ctx)),this.play(e.node,this.beads,s,.371*n,1.33)),e.serial%5===2&&(this.tone(e.node,1836,s+.121,.0141,.394,.989),this.tone(e.node,2677,s+.168,.0092,.518,1.013),this.tone(e.node,1094,s+.129,.0069,.293,1.002))}hardware(e,t){if(!t){e.rumble?.stop(),e.rumble=null,e.loops.forEach(s=>s.stop()),e.loops=null;return}let n=this.ctx;if(e.loops=[],e.type==="fox")e.loops.push(this.play(e.node,this.drops,0,.273,1.24,!0));else if(e.type==="clack")this.runoff??(this.runoff=mu(n)),e.loops.push(this.play(e.node,this.runoff,0,.376,.755,!0));else if(e.type==="runoff")this.runoff??(this.runoff=mu(this.ctx)),e.loops.push(this.play(e.node,this.runoff,0,.57,.793+.09*e.id,!0),this.hiss(e.node,512,.069,.77));else if(e.type==="awning")e.loops.push(this.play(e.node,this.drops,0,.41,.576,!0),this.hiss(e.node,989,.046,.7));else if(e.type==="canopy")e.loops.push(this.hiss(e.node,1590,.047,.93),this.play(e.node,this.drops,0,.218,ue(.71,.98),!0));else if(e.type==="bubbles")e.loops.push(this.hiss(e.node,845,.051,1.117),this.hiss(e.node,164,.112,.856));else if(e.type=="surf")e.loops.push(this.hiss(e.node,379,.143,.92),this.hiss(e.node,1244,.057,.679));else if(e.type=="leaves"){let s=n.createBiquadFilter();s.type="bandpass",s.frequency.value=2844,s.Q.value=.69,s.connect(e.node),e.loops.push(this.play(s,this.noise,0,.049,ue(.74,.92),!0))}else if(e.type=="kitchen"||e.type==="noodles")e.loops.push(this.hiss(e.node,4220,.047,ue(.8,1.26)),this.play(e.node,this.sizzle,0,.67,ue(.77,1.31),!0));else if(e.type=="vending"){e.loops.push(this.hiss(e.node,425,.094,ue(.82,1.22)));for(let s of e.id?[98,198]:[116,234]){let r=n.createOscillator();r.frequency.value=s+ue(-1.5,1.5),r.connect(this.gain(e.node,s>100?.009:.029)),r.start(),e.loops.push(r)}}}vend(e,t,n){let s=this.zones[e].node,r=Zs([76,79,69,81,74,64][t]);this.burst(s,n,1163,.11,.083),this.tone(s,r,n+.037,.036,.261,1,"triangle"),this.tone(s,r*1.5,n+.142,.032,.32,1,"triangle"),this.burst(s,n+.24,472,.226,.651),this.tone(s,133,n+.25,.031,.623,1.45);for(let a of[.38,.49,.642,.739])this.burst(s,n+a,850,.194,.164),this.tone(s,213,n+a,.066,.179,.68),this.tone(s,1875,n+a,.017,.109);let o=this.pan(this.locals,.32);this.burst(o,n+1.861,2411,.092,.153),this.tone(o,1981,n+1.889,.015,.164,1.24),this.burst(o,n+1.952,4671,.194,.151),this.burst(o,n+1.975,4811,.095,1.455),this.tone(o,576,n+1.963,.026,.226,.614);for(let a=0;a<24;a++)this.tone(o,ue(1140,3137),n+ue(1.99,2.83),ue(.001,.004),.083,1.47)}shop(e,t){let n=e.node;if(e.serial++,e.struck=t,e.type==="porthole"){let s=Zs([71,73,76,81,78,76,73,69,73,76,78,81,83,85][e.id]);for(let[r,o,a]of[[1,.042,2.54],[2.015,.019,1.26],[4.07,.008,.437],[.5,.02,1.201]])this.tone(n,s*r,t,o,a,1.002);this.burst(n,t,2313,.078,.061),this.burst(n,t+.159,977,.046,.118),e.next=t+9.67}else if(e.type==="noodles"){for(let[s,r]of[[0,.032],[.183,.016],[4.31,.023]]){this.burst(n,t+s,2383,r*3.77,.064);for(let[o,a,c]of[[817,1,.42],[1673,.47,.238],[2932,.24,.147]])this.tone(n,o,t+s,r*a,c)}for(let s of[.38,3.99])this.burst(n,t+s,1409,.095,.5);for(let s=0;s<6;s++)this.tone(n,ue(627,1193),t+1.43+s*.301,ue(.005,.011),.079,1.8);e.next=t+ue(7.4,10.9)}else if(e.type==="kettle"){this.tea??(this.tea=y1(this.ctx));for(let[s,r,o]of[[0,832,.021],[.115,1381,.012],[4.38,761,.023],[4.505,1222,.009]])this.burst(n,t+s,1872,.111,.063),this.tone(n,r,t+s,o,.583),this.tone(n,r*2.33,t+s,o*.47,.259);this.play(n,this.tea,t+1.014,.694),e.next=t+ue(12.7,19.1)}else if(e.type==="glass"){let s=Zs([79,86,83][e.id]),r=e.struck=t+[.291,.096,.688][e.id];this.burst(n,r,2751,.043,.054);for(let[o,a,c]of[[1,.034,3.377],[1.003,.016,2.417],[2.696,.014,1.151],[4.311,.008,.447]])this.tone(n,o*s,r,a,c);e.next=r+ue(5.11,10.37)}else if(e.type==="leaf"){let s=e.struck=t+Math.sqrt(.2764525993883792),r=ue(259,396);this.burst(n,s,1363,.151,.084),this.tone(n,r,s,.039,.137,.625),this.tone(n,r*3.1,s+.009,.019,.099,1.53),this.burst(n,s+.025,3907,.078,.236),this.burst(n,s+.099,2136,.034,.161),e.next=s+ue(.64,1.651)/this.shower}else if(e.type==="drip"){let s=e.struck=t+Math.sqrt(2*e.y/9.81),r=ue(406,713),o=ue(.02,.028);this.burst(n,s,1653,.093,.089),this.tone(n,r,s,o,.122,1.77),this.tone(n,2.42*r,s+.013,o*.49,.079,1.28),this.burst(n,s+.055,3147,.052,.143),this.tone(n,r*1.34,s+.076,o*.28,.066,1.51),e.next=s+ue(.59,2.12)}else if(e.type==="bubbles"){let s=ue(3,7),r=ue(422,788);for(let o=0;o<s;o++){let a=t+o*ue(.045,.087);this.tone(n,r*ue(.82,1.34),a,ue(.014,.037),ue(.085,.212),ue(1.71,2.44)),this.burst(n,a,1331,.044,.112)}e.next=t+ue(.531,1.326)}else if(e.type==="canopy"){let s=ue(4,9);for(let r=0;r<s;r++){let o=t+ue(0,.673),a=ue(.002,.009);this.tone(n,ue(315,629),o,a,.193,.885),this.burst(n,o,1340,a*4.7,.131)}e.next=t+ue(.616,.91)}else if(e.type==="wheel"){let s=e.serial%2?[76,81,83,88,86,81,78]:[73,78,81,85,83,78,76],r=[0,.434,.652,1.294,1.975,2.583,3.473];s.forEach((o,a)=>{let c=Zs(o),l=t+r[a],h=a%3?.014:.019;this.tone(n,c,l,h,2.177,1.002),this.tone(n,c*2.006,l,.37*h,.923,.999),this.tone(n,c*.5,l,.74*h,2.937),this.tone(n,c*3.02,l,.19*h,.429,.996)}),this.tone(n,Zs(s[1]-24),t,.026,4.838),e.next=t+ue(6.991,9.522)}else if(e.type==="surf"){this.burst(n,t,495,.183,2.4,.771),this.burst(n,t+.396,1630,.077,1.163,.973);for(let s=0;s<8;s++)this.tone(n,ue(481,1186),t+ue(.165,1.439),ue(.004,.013),ue(.052,.113),ue(1.2,1.8));e.next=t+ue(2.263,3.775)}else if(e.type=="bronze"){this.burst(n,t,468,.083,.143);for(let[s,r,o]of[[184,.039,8.6],[185.13,.027,7.5],[372,.025,6.3],[499,.022,5.4],[789.67,.015,3.84],[1093,.011,1.81],[1940,.008,.51]])this.tone(n,s,t,r,o);e.next=t+ue(13.6,21.8)}else if(e.type==="clack"){let s=t+1.42;this.burst(n,t+.411,932,.154,1.415),this.burst(n,t+.538,1536,.143,1.241);for(let o=0;o<12;o++){let a=t+.423+o*.054;this.tone(n,ue(505,1237),a,ue(.008,.023),.125,1.681),this.burst(n,a,ue(1436,2734),.034,.163)}for(let[o,a]of[[s,.075],[s+.174,.021]])this.burst(n,o,1380,a*2.16,.161),this.tone(n,536,o,a,.584,.969),this.tone(n,1263,o,a*.519,.297,.983),this.tone(n,273,o,a*.438,.407,.948);let r=this.zones[e.id];r.struck=s+.65,r.serial++;for(let o=0;o<2;o++)for(let a=0;a<5;a++){let c=r.struck+.515*o+.048*a,l=.024+.019*Math.sin(a*.76),h=(o?368:412)+32*Math.sin(.89*a);this.tone(r.node,h,c,l,.168,.86,"triangle"),this.tone(r.node,h*2.04,c,l*.417,.12,.79),this.burst(r.node,c,961,.049,.141)}e.next=t+ue(5.827,8.117)}else if(e.type=="bamboo"){let s=ue(363,452);for(let[r,o]of[[0,.073],[.077,.035],[.337,.017]])this.burst(n,t+r,948,o*2.35,.149),this.tone(n,s,t+r,o,.389,.94),this.tone(n,s*2.46,t+r,o*.66,.208,.99);e.next=t+ue(3.38,6.47)}else if(e.type=="leaves"){let s=ue(2.6,4.46);for(let r=0;r<s;r++)this.burst(n,t+r*.228,ue(2276,3378),.024,.845,.79);e.next=t+ue(2.13,4.86)}else if(e.type==="espresso"){this.drink??(this.drink=_1(this.ctx)),this.play(n,this.drink,t,1.31),this.burst(n,t,873,.159,.16),this.tone(n,271,t,.026,.192,.7),this.burst(n,t+5.03,1522,.109,.126),this.burst(n,t+5.42,2071,.162,2.34,.846),this.burst(n,t+5.68,4160,.115,1.697,1.16),this.burst(n,t+6.18,2815,.107,1.319),this.tone(n,684,t+5.51,.011,3.428,2.23);for(let s of[7.61,7.761]){let r=s>7.7?.009:.021;this.tone(n,1481,t+s,r,.477),this.tone(n,2849,t+s,r*.35,.296),this.burst(n,t+s,3100,r*3,.08)}e.next=t+ue(19.4,25.1)}else if(e.type=="kitchen"||e.type=="cafe"){let s=e.type=="cafe",r=s?ue(1480,2010):ue(463,905),o=ue(.019,.045);for(let a of[0,1]){let c=t+a*ue(.081,.21),l=o*(a?.4:1);this.burst(n,c,3100,l*3.3,.095),this.tone(n,r,c,l,s?.78:.48),this.tone(n,r*1.62,c,l*.49,.31),this.tone(n,r*2.37,c,l*.24,.192)}e.serial%3==0&&this.burst(n,t+.37,s?3430:2542,.124,.94),e.next=t+ue(2.4,6.7)}else if(e.type=="arcade"){let s=e.id,r=e.serial%2;this.beats[s]=t,(s===0?r?[45,52,57,64]:[48,55,60,67]:s===1?r?[76,79,83,88]:[81,79,76,83]:r?[72,76,81]:[71,74,79]).forEach((a,c)=>{let l=Zs(a),h=t+c*(s===0?.141:s===1?.088:.166);s===2?(this.tone(n,l*.78,h,.036,.236,1.87),this.tone(n,l*1.56,h,.01,.139,1.56)):(this.tone(n,l,h,s?.027:.047,s?.31:.53,1.002,"triangle"),this.tone(n,l*(s?.5:2),h,.014,.284,1.005,s?"sine":"square"))}),e.next=t+ue(5.62,7.43)}else if(e.type=="chimes"){let s=Zs([81,83,88,90][e.serial%4]);this.tone(n,s,t,.033,3.83),this.tone(n,s*2.79,t,.019,1.24),this.tone(n,s*1.499,t+.22,.021,2.95),e.next=t+ue(2.8,9.4)}else e.next=1/0}music(e,t){let n=this.rhythm,s=A1[t],r=(o,a,c,l=this.keysBus)=>this.play(l,this.keys,e+a,c,2**((o-60)/12)*ue(.9985,1.0015));for(let o=1;o<s.length;o++)r(s[o],o*.018,.054);r(s[3],1.576,.031),r(s[1],2.697,.019),G_[t].forEach((o,a)=>{o&&r(o,.968+a*.796,.058,this.leadBus)});for(let[o,a,c]of[[0,0,.095],[1.554,7,.062],[2.76,t%2?3:5,.031]]){let l=Zs(s[0]+a),h=e+o;this.tone(n,l,h,c,2.19,.988),this.tone(n,l*2.003,h,c*.4,.72,.99),this.burst(n,h,656,.049,.094)}for(let o=0;o<4;o++){let a=e+o*.774;this.burst(this.leadBus,a+.44,5840,.056,.178),o%2?(this.burst(n,a,2510,.089,.297),this.burst(this.keysBus,a+.024,3417,.036,.551,.85)):this.tone(n,84,a,.057,.28,.52)}for(let o=0;o<12;o++)this.burst(o%2?this.keysBus:this.leadBus,e+ue(0,3.09),ue(1809,6537),ue(.009,.035),.026)}spectrum(){this.eq.getByteFrequencyData(this.fft);let e=1;for(let t=0;t<16;t++){let n=Math.max(e+1,Math.round(1.44**(t+1)*.69)),s=0;for(;e<n;)s=Math.max(s,this.fft[e++]);this.bands[t]=Math.max(this.bands[t]*.893,Math.min(1,Math.max(0,(s-37+Math.min(18,t*1.3))/205)))}}update({x:e,z:t,yaw:n},s){if(!this.ctx)return;let r=this.ctx,o=r.currentTime,a=Math.cos(n),c=Math.sin(n);if(o<(this.last||0)+.036)return;this.last=o,this.railState=this.waterfront.update(e,t,n,s,o);let l=k0(e,t),h=Cl(t),d=Rl(s);this.shower=d;let f=Bf(e,t),p=zf(e,t);if(this.roof.frequency.setTargetAtTime(14300*(1-f)+913-11900*p-(e>26.9?l*11300:0),o,.142),this.rain.gain.setTargetAtTime(d*(1-.48*l-.13*p)*(.964-.28*h),o,.309),this.distant.gain.setTargetAtTime(.921-.345*h-.379*f,o,.494),o>this.dropAt){let u=this.pan(this.locals,ue(-.96,.96)),_=1-.76*f-.83*p;this.tone(u,ue(823,2170),o,(.005+.007*l)*_,ue(.052,.139),ue(1.6,3.9)),this.burst(u,o,ue(1366,3582),.072*_,.107),this.dropAt=o+ue(.15,.9)/(d+.067)}let g,x,m=!1;this.inArcade=!1;for(let u of this.zones){let _=u.x+(u.offsetX||0)-e,y=u.z+(u.offsetZ||0)-t,M=Math.hypot(_,y)+.01,A=M<u.r+.45;if(u.loops&&M>u.r+1.61&&this.hardware(u,!1),!A&&!u.level)continue;A&&!u.loops&&this.hardware(u,!0);let w=A&&z0(e,t,_,y,this.blocks),R=u.type==="runoff",L=u.type==="silk",S=Math.max(0,1-M/u.r)**1.55*(w?.147:1)*(R?d:u.type==="canopy"?f:u.type==="awning"?p*(u.x*e>0?d:0):1);u.level=S,u.blocked=w,u.node.gain.setTargetAtTime(S,o,.118);let b=L?Math.hypot(M,1.96):M;if(u.pan.pan.setTargetAtTime((_*a-y*c)/(R?Math.hypot(M,.86):u.offsetX!=null?Math.hypot(M,.756):b)*.91,o,.069),u.lp.frequency.setTargetAtTime(w?563:5480-3440*(_*c+y*a)/b,o,.102),u.offsetX!=null){S>2e-4&&(m=!0);continue}if(R||u.type==="fox"||u.type==="frog")continue;if(u.type==="clack"){S>.226&&o>=u.next&&this.shop(u,o+.678);continue}if(L){let k=Pl(s,u.id);if(S>.076&&k>.495&&o>=u.next&&!this.paused){u.struck=o,u.serial++,u.next=o+2.38;let N=ue(.934,1.055)+u.id*.271;this.burst(u.node,o,382*N,.268,.917,N),this.burst(u.node,o+.093,1399*N,.146,.758,N),this.burst(u.node,o+.203,543*N,.21,.294,N),this.burst(u.node,o+.368,974*N,.165,.35,N),this.tone(u.node,232*N,o+.211,.022,.156,.58),this.tone(u.node,861*N,o+.372,.008,.134,.932)}continue}if(u.type==="porthole"){e>26.92&&S>.237&&(!x||S>x.level)&&(x=u);continue}if(u.type==="arcade"){S>.001&&(this.inArcade=!0),S>.082&&o>=u.next&&(!g||S>g.level)&&(g=u);continue}if(u.type==="tabby"){if(u.calm>0&&!u.rumble&&(u.purr??(u.purr=this.gain(u.node,0)),this.loop??(this.loop=T1(r)),u.rumble=this.play(u.purr,this.loop,o,1,1,!0)),u.rumble){let N=u.purr.gain;N.setTargetAtTime(u.calm*.083*Math.max(0,Math.min(1,2.73-M)),o,.116),!u.calm&&N.value<1e-5&&(u.rumble.stop(),u.rumble=null)}M>5.11&&(u.greeted=!1),!u.greeted&&M<3.15&&!w&&o>=u.next&&(this.voice??(this.voice=w1(r)),u.struck=o,u.serial++,u.greeted=!0,u.next=o+19,this.play(u.node,this.voice,o,.043,ue(.912,1.033)));let k=Math.floor((u.walk||0)/1.788);k!==u.jingle&&(k&&S>.102&&(this.tone(u.node,2227,o,.0082,.456),this.tone(u.node,3451,o+.038,.006,.31)),u.jingle=k);continue}let P=u.type==="noodles"?.209:u.type==="glass"?.281:u.type==="kettle"?.223:u.type==="espresso"?.364:u.type==="wheel"?.288:u.type==="bronze"?.38:u.type==="bamboo"?.319:u.type==="chimes"?.241:.086;S>P&&o>=u.next&&this.shop(u,o+ue(.145,.493))}if(g&&o>=(this.chipTime||0)&&(this.shop(g,o+.052),this.chipTime=o+1.78),x&&x!==this.lastPort&&o>=x.next&&o>=(this.tine||0)&&(this.shop(x,o+.053),this.tine=o+.52),this.lastPort=x,m){if(this.onAir||(this.next=o+.019),o+.11>=this.next){let u=Math.max(o,this.next);this.music(u,this.bar++%A1.length),this.next=u+3.096}this.spectrum()}else this.onAir&&this.bands.fill(0);this.onAir=m}};var gu="astra:neon-walk:1";function C1(i){try{return JSON.parse(localStorage.getItem(gu+i))}catch{return null}}function xu(i,e){try{e===null?localStorage.removeItem(gu+i):localStorage.setItem(gu+i,JSON.stringify(e))}catch{}}var R1=C1(":muted")===!0;function I1(i){let e=C1(":spot");if(!Array.isArray(e))return;let[t,n,s,r,o]=e;if(!(![t,n,s,r].every(Number.isFinite)||Math.abs(r)>1.36||typeof o!="boolean")&&!(t<-31.275||t>31.28||n<-28.17||n>27.31)&&!i.some(([a,c,l,h])=>Math.hypot(Math.max(a-t,t-l,0),Math.max(c-n,n-h,0))<.25999))return{x:t,z:n,yaw:Math.atan2(Math.sin(s),Math.cos(s)),pitch:r,low:o}}function P1({x:i,z:e}){return i<-24.45?"Night market":i>24.45?"East pier":e<-22.74?"Canal walk":e>20.5?"Lantern garden":Math.abs(i)<3.6?"Central alley":i<0?"West alley":"East alley"}var Bt=i=>document.getElementById(i),bi=document.body,ms=Bt("view"),ps=Bt("start"),rh=new Set,Lt=new Ql,Su=matchMedia("(pointer:coarse)").matches||navigator.maxTouchPoints>0&&innerWidth<900;bi.classList.toggle("touch",Su);var Po={x:-.34,z:16.07,y:1.61,pitch:.059,yaw:.053},ft={...Po},vn=new wl(ft,Bt("sit"),Su,Lt),nn=!1,vu,us,Lr,Ir=0,Pr=0,_u=(i,e,t)=>Math.max(e,Math.min(t,i)),yu=(i,e,t=.00235)=>{vn.motion||(ft.yaw-=i*t,ft.pitch=_u(ft.pitch-e*t,-1.36,1.36))},Oi=!1,js=0;function oh(i){Oi=i,bi.classList.toggle("low",Oi),Bt("crouch").setAttribute("aria-pressed",String(Oi)),Bt("crouch").textContent=Oi?"Rise":"Crouch"}function U1(){!nn||vn.motion||vn.seated||(oh(!Oi),Lt.shift(.31))}function eh(i){let e=Bt("message");e.textContent=i,e.style.opacity=1,clearTimeout(vu),vu=setTimeout(()=>e.style.opacity=0,1700)}function N1(i){Lt.muted=i,Lt.apply(),bi.classList.toggle("muted",Lt.muted),Bt("sound").setAttribute("aria-label",Lt.muted?"Enable sound":"Mute sound"),Bt("sound").title=Lt.muted?"Enable sound (M)":"Mute sound (M)"}N1(R1);function F1(){N1(!Lt.muted),xu(":muted",Lt.muted),nn&&eh(Lt.muted?"Sound off":"Sound on")}var Mu="",L1=0;function wu(){let{x:i,z:e}=vn.seated?vn.anchor:ft,t=[i,e,ft.yaw,ft.pitch,Oi&&!vn.seated],n=t.join();if(Mu!==n){Mu=n;let s=Math.hypot(i-Po.x,e-Po.z)<.01&&!Oi&&Math.abs(ft.pitch-Po.pitch)+Math.abs(ft.yaw-Po.yaw)<.01;xu(":spot",s?null:t)}}function O1(){Bt("place").lastElementChild.textContent=P1(ft),ps.firstChild.textContent="Resume walk",bi.classList.add("returning")}function H_(){nn||ps.disabled||bi.classList.contains("failed")||(vn.seated=!1,vn.motion=null,vn.ready=!1,vn.hint(""),bi.classList.remove("resting"),Dr.order=Dr.hover=null,Dr.age=99,oh(!1),js=0,th=.35,Oa=ih=0,Lt.soles.fill(0),Object.assign(ft,Po),Mu="",wu(),Tu())}function Tu(){if(!(nn||ps.disabled||bi.classList.contains("failed"))){nn=!0,bi.classList.add("playing"),ps.blur(),Bt("home").blur();try{Lt.start()}catch{eh("Audio unavailable")}if(!Su)try{ms.requestPointerLock?.()?.catch(()=>eh("Drag to look"))}catch{eh("Drag to look")}}}function W_(){rh.clear(),us=Lr=null,Ir=Pr=0,Bt("joy").style.display="none"}function Ur(){nn&&(nn=!1,W_(),bi.classList.remove("playing"),clearTimeout(vu),Bt("message").style.opacity=0,wu(),O1(),document.pointerLockElement===ms&&document.exitPointerLock(),Lt.pause())}var Dr;function B1(){nn&&!vn.motion&&(vn.seated||!Dr?.use(ft,Lt))&&vn.toggle()}ps.onclick=Tu;Bt("home").onclick=H_;addEventListener("pagehide",Ur);for(let[i,e]of[[Bt("sound"),F1],[Bt("pause"),Ur],[Bt("crouch"),U1],[Bt("sit"),B1]])i.addEventListener("touchend",t=>{t.preventDefault(),e()},{passive:!1}),i.addEventListener("click",e);document.addEventListener("pointerlockchange",()=>{document.pointerLockElement||Ur()});document.addEventListener("visibilitychange",()=>{document.hidden&&Ur(),Lt.apply()});window.addEventListener("blur",Ur);addEventListener("keydown",i=>{i.altKey||i.ctrlKey||i.metaKey||(!i.repeat&&i.code=="KeyM"&&F1(),nn&&!i.repeat&&i.code=="KeyE"&&B1(),!i.repeat&&i.code=="KeyC"&&U1(),(i.code=="Escape"||i.code=="KeyP")&&Ur(),!nn&&!i.repeat&&["KeyW","KeyA","KeyS","KeyD","Enter"].includes(i.code)&&(i.code!=="Enter"||!["sound","home"].includes(document.activeElement.id))&&Tu(),nn&&rh.add(i.code))});addEventListener("keyup",i=>rh.delete(i.code));ms.addEventListener("pointerdown",i=>{if(!nn||document.pointerLockElement)return;let{clientX:e,clientY:t,pointerId:n}=i;ms.setPointerCapture(n),i.pointerType=="touch"&&e<innerWidth*.5?(Lr={id:n,x:e,y:t},Object.assign(Bt("joy").style,{left:e+"px",top:t+"px",display:"block"})):us={id:n,x:e,y:t}});document.addEventListener("pointermove",i=>{if(nn){if(document.pointerLockElement===ms)yu(i.movementX,i.movementY);else if(us?.id===i.pointerId)yu(i.clientX-us.x,i.clientY-us.y,.0055),us.x=i.clientX,us.y=i.clientY;else if(Lr?.id===i.pointerId){Ir=(i.clientX-Lr.x)/43,Pr=(i.clientY-Lr.y)/43;let e=Math.max(1,Math.hypot(Ir,Pr));Ir/=e,Pr/=e,Bt("joy").firstChild.style.transform="translate("+Ir*38+"px,"+Pr*38+"px)"}}});for(let i of["pointerup","pointercancel","lostpointercapture"])ms.addEventListener(i,e=>{us?.id===e.pointerId&&(us=null),Lr?.id===e.pointerId&&(Lr=null,Ir=Pr=0,Bt("joy").style.display="none")});var ih=0,th=.35,Oa=0,ds=0;function X_(i,e){let t=p=>+rh.has(p);yu((t("ArrowRight")-t("ArrowLeft"))*i,(t("ArrowDown")-t("ArrowUp"))*i,1.55);let n=t("KeyD")-t("KeyA")+Ir,s=t("KeyS")-t("KeyW")+Pr;if(vn.update(i,Math.hypot(n,s)>.08,vn.seated?"":Dr.option(ft))){Oi&&oh(!1),js=0,Oa=0,Lt.update(ft,ds);return}js=_u(js+(Oi?1:-1)*i/.53,0,1);let r=js*js*(3-2*js),o=Math.sin(ft.yaw),a=Math.cos(ft.yaw),c=i*(2.02-r*1.14)/Math.max(1,Math.hypot(n,s)),{x:l,z:h}=ft;B0(ft,l+(a*n+o*s)*c,h+(a*s-o*n)*c,Qi);let d=Math.hypot(ft.x-l,ft.z-h);if(ih+=d,th+=d*(.98/(.98-.427*r)),th>=.98){let p=Lt.count%2?.093:-.093,g=ft.x+p*a,x=ft.z-p*o;Lt.step(g,x,r,ds),e.footfall(g,x,ds,Lt,ft.yaw,p,(ft.x-l)/d,(ft.z-h)/d),th-=.98}Oa+=(Math.min(1,d/(i*1.5+.001))-Oa)*Math.min(1,i*8);let f=_u((1-Math.hypot(ft.x-e.cat.x,ft.z-e.cat.y))/.52,0,1);ft.y=1.61-r*(.986-.413*f*f*(3-2*f))+.025*Oa*(1-.66*r)*Math.sin(ih*6.41),Lt.update(ft,ds)}function nh(i,e){ps.disabled=!0,i&&(Bt("reason").textContent=i,Bt("hint").textContent=e),bi.classList.add("failed")}function D1(i){console.error(i),i instanceof Na?nh("WebGL 2 unavailable","Enable graphics acceleration or try another browser."):i instanceof Fa?nh("Game art didn\u2019t load","Check your connection, then reload the game."):nh("Unable to start","Reload this page to try again.")}var sh=!1,bu=!1;ms.addEventListener("webglcontextlost",i=>{i.preventDefault(),sh=!0,Ur(),Lt.ctx?.suspend().catch(()=>{}),nh("Graphics interrupted","Wait to resume here, or reload the game.")});ms.addEventListener("webglcontextrestored",()=>{sh=!1,bu=!0});g1(ms).then(i=>{Dr=i.soda;let e=I1(Qi);if(e){let{low:r,...o}=e;oh(r),js=Number(r),Object.assign(ft,o,{y:r?.624:1.61}),O1()}let t=performance.now(),n=0;addEventListener("resize",()=>{sh||i.size()});function s(r){if(sh){t=r,requestAnimationFrame(s);return}let o=Math.min(.09,(r-t)*.001);if(t=r,ds+=o,nn&&(X_(o,i),ds-L1>5&&(wu(),L1=ds)),bu){try{i.size(),i.draw(ft,ds,Lt,nn?o:0)}catch(a){D1(a);return}bu=!1,bi.classList.remove("failed"),ps.disabled=!1}else i.draw(ft,ds,Lt,nn?o:0);++n===1&&(ps.disabled=!1,e||(ps.firstChild.textContent="Start walking")),requestAnimationFrame(s)}s(t),location.hostname=="127.0.0.1"&&location.search.includes("inspect")&&(window.walkTest={p:ft,audio:Lt,soda:Dr,walls:Qi,rest:vn,seats:Tl,impacts:i.impacts,paws:i.paws,get crouched(){return Oi},get samples(){return i.samples},get frame(){return n},get playing(){return nn},get travel(){return ih}})}).catch(D1);})();
