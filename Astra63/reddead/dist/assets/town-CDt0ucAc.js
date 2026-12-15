import{T as L,R as I,S as O,M as q,C as B,a as _,G as C,b as A,m as T,B as G,c as j,U as W,L as E,V as K,d as H,e as J,P as Q,F as P,f as V,D as F,g as X,h as Y,N as Z,A as $,i as ee}from"./main-SXDksok5.js";import"./index-CfcNerMw.js";const oe=Float32Array.from({length:256},(w,v)=>new B(v/255,v/255,v/255).convertSRGBToLinear().r);async function te(){const w=await fetch("./models/town.bin");if(!w.ok)throw new Error("Town mesh failed to load ("+w.status+")");const v=new DecompressionStream("gzip"),p=await new Response(w.body.pipeThrough(v)).arrayBuffer(),b=new DataView(p).getUint32(0,!0),{meshes:i,blocks:f}=JSON.parse(new TextDecoder().decode(new Uint8Array(p,4,b)));let d=4+b;return{blocks:f,parts:i.map(([y,l,r,c,u,h])=>{const g=new Int16Array(p,d,r*3);d+=6*r;const M=new Int16Array(p,d,r*2);d+=4*r;const x=new Uint8Array(p,d,r*3);d+=3*r;const S=Float32Array.from(g,(e,n)=>e*h+u[n%3]),t=Float32Array.from(M,e=>e/2048),a=Float32Array.from(x,e=>oe[e]),s=new(r>65535?Uint32Array:Uint16Array)(r*1.5);for(let e=0,n=0;e<r;e+=4)s[n++]=e,s[n++]=e+1,s[n++]=e+2,s[n++]=e+2,s[n++]=e+3,s[n++]=e;const o=new G;if(o.setAttribute("position",new j(S,3)),o.setAttribute("uv",new j(t,2)),o.setAttribute("color",new j(a,3)),l==="timber"){const e=new Uint16Array(r*2);for(let n=0;n<r;n+=4){const m=n*3,z=k=>Math.min(65535,Math.round(2e3*Math.hypot(S[m+k]-S[m],S[m+k+1]-S[m+1],S[m+k+2]-S[m+2]))),N=z(3),R=z(9);for(let k=n;k<n+4;k++)e[k*2]=N,e[k*2+1]=R}o.setAttribute("boardSize",new W(e,2))}return o.setIndex(new j(s,1)),o.computeVertexNormals(),o.computeBoundingSphere(),{name:y,kind:l,pose:c,geometry:o}})}}function ne(w){const v=new A(new X(2.42,6.52,32,12),new V({transparent:!0,side:F,depthWrite:!1,uniforms:{clock:{value:0},rain:{value:0}},vertexShader:"varying vec2 v; uniform float clock; void main(){ v=uv; vec3 p=position; p.z+=sin(uv.x*58.+clock)*.06+(1.-uv.y)*.87; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }",fragmentShader:`varying vec2 v; uniform float clock; uniform float rain; void main(){ float k=sin(v.x*143.+v.y*5.)+cos(v.x*87.+v.y*21.+clock*19.)+sin(v.x*34.); float a=smoothstep(-1.73,1.96,k); vec3 c=mix(vec3(.1,.19,.17),vec3(.7,.79,.72),a); gl_FragColor=vec4(c,(.08+.46*a+.2*rain)*smoothstep(.0,.1,v.y));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));return v.position.set(-16.079,5.42,-185.49),v.renderOrder=1,w.add(v),v.material.uniforms}function U(w,v){const p=[],b=[];for(const[y,l,r,c]of v){if(r-y<5||c-l<5)continue;const u=[[y,l],[y,c],[r,c],[r,l]],h=[[y-2.94,l-2.94],[y-2.94,c+2.94],[r+2.94,c+2.94],[r+2.94,l-2.94]];for(let g=0;g<4;g++){const M=(g+1)%4;for(const[x,S]of[u[g],h[g],u[M],h[g],h[M],u[M]])p.push(x,2.02,S);b.push(.49,0,.49,0,0,.49)}}const i=new G;i.setAttribute("position",new P(p,3)),i.setAttribute("strength",new P(b,1));const f=new V({transparent:!0,depthWrite:!1,side:F,vertexShader:"attribute float strength; varying float a;void main(){ a=strength; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",fragmentShader:"varying float a;void main(){ gl_FragColor=vec4(.038,.019,.008,a); }"}),d=new A(i,f);w.add(d)}function D(w,v){const p={p:[],uv:[]},b={p:[],c:[]},i=new B;function f(l,r,c,u,h=-1){const g=h<0?b:p,M=h%4/4,x=1-(h>>2)/8;h<0&&i.setHex(u);for(const[S,t]of[[0,0],[1,0],[0,1],[1,0],[1,1],[0,1]]){for(let a=0;a<3;a++)g.p.push(l[a]+r[a]*(S-.5)+c[a]*(t-.5));h<0?g.c.push(i.r,i.g,i.b):g.uv.push(M+.002+S*.246,x-.123+t*.121)}}function d(l,r,c,u,h,g,M){for(const x of[-1,1])f([l+x*u/2,r,c],[0,0,-x*g],[0,h,0],M),f([l,r+x*h/2,c],[u,0,0],[0,0,-x*g],M),f([l,r,c+x*g/2],[x*u,0,0],[0,h,0],M)}function y(){for(const[l,r,c]of[[p,"uv",2],[b,"color",3]]){if(!l.p.length)continue;const u=new G;u.setAttribute("position",new P(l.p,3)),u.setAttribute(r,new P(l[r==="uv"?"uv":"c"],c)),u.computeVertexNormals();const h=new _(r==="uv"?{map:v,side:F,roughness:.91}:{vertexColors:!0,side:F,roughness:.8}),g=new A(u,h);g.receiveShadow=!0,w.add(g)}}return{quad:f,block:d,flush:y}}function ae(w,v,p){let b=43;const i=()=>(b=Math.imul(b,1664525)+1013904223>>>0)/4294967296,{quad:f,block:d,flush:y}=D(w,p);for(const t of[-1,1]){d(1.101*t,9.211,93,.211,2.326,.362,7425588),d(1.101*t,8.366,93,.282,.446,.419,5518623),d(1.101*t,10.181,93,.329,.175,.49,11631169),f([.82*t,10.716,93],[1.676*t,-.93,0],[0,0,1.912],6241576);for(const a of[-.92,.92])f([.829*t,10.686,93+a],[1.867*t,-1.048,0],[0,.164,0],9068347),f([.814*t,9.972,93+a*.183],[.762*t,-.648,0],[0,.158,0],9858629)}d(0,11.183,93,.116,.133,2.142,5652518),d(0,10.306,93,2.679,.194,.405,5650721),d(0,10.012,93,.152,.537,.137,4601898),d(0,8.906,93,.089,.968,.086,3023128);const l=[[.63,.039],[.746,.023],[.799,.091],[.699,.157],[.623,.195],[.477,.46],[.389,.913],[.379,1.127],[.372,1.19],[.301,1.263],[.083,1.327],[.006,1.327],[.006,1.235],[.294,1.141],[.338,.866],[.417,.462],[.56,.172],[.63,.039]],r=new _({color:11766607,metalness:.31,roughness:.46}),c=new A(new E(l.map(t=>new K(...t)),22),r);c.position.set(0,8.646,93),c.castShadow=!0;const u=new A(new H(.117,10,8),r);u.position.set(0,8.49,93),w.add(c,u);for(const[t,a,s]of[[1,103.73,24],[-1,107.99,25],[1,118.305,27],[-1,131.2,26],[1,134.91,26],[-1,140.81,25],[-1,151.19,24],[1,164.84,27]]){const o=t*6.655;d(o,3.44,a,.095,.978,.63,5256483),f([o-.053*t,3.44,a],[0,.014,t*.55],[0,.89,-.022],0,s)}for(const[t,a]of[[-1,106],[-1,120],[1,120],[-1,146]])for(let s=0;s<3;s++)for(let o=0;o<20;o++){const e=o*Math.PI/10,n=(o+1)*Math.PI/10,m=.122+s*.017,z=(e+n)/2;f([t*5.73,2.69+.377*Math.cos(z),a+3.2+m*Math.sin(z)],[0,.377*(Math.cos(n)-Math.cos(e)),m*(Math.sin(n)-Math.sin(e))],[0,.025*Math.cos(z),.025*Math.sin(z)],10582090)}for(const t of[-1,1])for(let a=0;a<29;a++){const s=96+i()*77,o=t*(4.2+i()*2.4);for(let e=0;e<24;e++){const n=i()*6.283,m=.09+i()*.22;f([o+i()*.81-.4,2.036+i()*.011,s+i()*1.45-.7],[m*Math.sin(n),.013,m*Math.cos(n)],[.022*Math.cos(n),.006,-.022*Math.sin(n)],[9003063,13740136,10844486,12159817,6898465][e%5])}}const h=[12685925,7103062,9916729,13221285,5138025,10051911];for(const[t,a]of[[-1,133.3],[1,133]]){const s=6.595*t;for(let o=0;o<6;o++){const e=a+1+o*.745,n=.54+i()*.38;f([s,6.27-n*.5,e],[.007,.024,.6],[.125*t,-n,.045],h[(o+2*t+6)%6]),d(s,6.265,e,.22,.041,.603,h[(o+2*t+6)%6])}for(const o of[a-1,a-3.89]){d(s,5.376,o,.41,.312,1.58,7358513),d(s,5.528,o,.454,.056,1.613,9524793);for(let e=0;e<51;e++){const n=o+i()*1.39-.7,m=s+i()*.35-.17,z=.09+i()*.26;f([m,5.55+z/2,n],[0,.015,.089],[i()*.31-.15,z,i()*.36-.18],e%2?5268268:6846006),e%3===0&&f([m,5.55+z,n],[0,.012,.085],[.05,.082,0],e%2?14569253:14127410)}}}for(let t=0;t<19;t++){const a=t/18,s=102.079+7.84*a,o=4.973-.317*Math.sin(a*6.283)**2;f([6.43,o,s],[0,0,.48],[0,.021,0],9271122),f([6.43,o-.102,s],[-.084,-.204,.137],[0,.003,-.188],[10500900,14793846,5269605][t%3])}for(const t of[-1,1])for(let a=0;a<4;a++)f([t*5.75,3.43,96+15.97*a],[0,.01,t*.288],[0,.445,-.02],0,24+(a+(t+1))%4);y();const g=new C,M=new C;w.add(g,M);for(const[t,a]of[[g,28],[M,29]]){const s=D(t,p);s.quad([6.479,4.638,146],[0,0,4.18],[0,.84,0],0,a);for(const o of[-1,1])s.block(6.465,4.638,146+o*2.092,.066,.861,.053,7492928);if(t===g){for(const[o,e,n]of[[8.19,3.526,141.447],[7.94,2.817,142.032],[7.128,2.101,148.366]]){for(let m=0;m<7;m++)s.block(o+.039*i(),e+.041*m,n,.505,.04,.369,m%2===0?14072977:9729884);s.quad([o,e+.271,n],[0,0,.355],[.499,0,0],0,14),s.block(o,e+.279,n,.505,.009,.023,6504229)}for(let o=0;o<9;o++){const e=i()*6.28,n=4+i()*4.1;s.quad([n,n<6.63?2.049:2.12,142+i()*9],[.335*Math.cos(e),.013,.335*Math.sin(e)],[.468*Math.sin(e),.017,-.468*Math.cos(e)],0,14)}}else for(const o of[-1,1])for(const e of[-1,1])s.quad([8.689,3.647,146+o*3.54],[0,e*1.148,2.86],[0,.157,0],8672826);s.flush()}const x=D(v,p);for(const t of[0,1,2,3])x.block(-5.8+.078*t,3.703,-179.977,.024,3.341,.041,t%2?10839345:6899254);x.quad([-10.48,6.633,-179.645],[2.53,.895,0],[0,.166,0],6504491),x.block(-4.26,2.195,-174.61,.547,.387,.306,8537132);for(const t of[-1,1])x.block(-4.26+t*.17,2.195,-174.609,.048,.42,.342,4598818);x.block(-4.26,2.397,-174.609,.548,.091,.369,9852218),x.block(-4.213,2.448,-174.598,.351,.013,.262,14008460),x.quad([-4.21,2.459,-174.601],[.265,0,.03],[.015,0,-.195],0,13);for(const t of[2.082,2.476]){x.block(-3.825,t,-174.46,.292,.087,.291,4403748);for(const a of[-1,1])x.block(-3.825+.124*a,2.279,-174.46,.026,.391,.038,7357730)}x.block(-3.825,2.56,-174.46,.183,.09,.178,6832161),x.flush();const S=new A(new J(.102,.129,.339,9),new q({color:16767881,toneMapped:!1}));return S.position.set(-3.825,2.273,-174.46),v.add(S),{print:g,law:M}}function se(w,v,p){const b={value:0},i={value:0},f={value:0};function d(r,c,u=!1){const h=new G;h.setAttribute("position",new P(c.flat(),3));const g=new V({blending:u?Z:$,transparent:!0,depthWrite:!1,toneMapped:!1,uniforms:{time:b,rain:i,shut:f},defines:{SMOKE:u?1:0},vertexShader:`uniform float time,rain,shut; varying float gain,seed;void main(){vec3 pos=position;seed=float(gl_VertexID);float size;
#if SMOKE
float t=fract(seed*.134+time*.118);pos.y+=4.3*t;pos.x+=t*t*5.4+sin(t*7.0+seed)*t*.48;pos.z+=t*cos(t*4.0+seed)*.8;size=.61+t*2.47;gain=smoothstep(0.0,.18,t)*pow(1.-t,1.71)*.036;
#else
float lamp=step(0.,pos.z);size=mix(3.56,2.19,lamp);gain=(.65+.052*sin(time*11.+seed)+.03*cos(time*27.+seed))*(.47+rain*.43);if(lamp<.5)gain*=1.39;else if(abs(pos.z-146.)<1.2&&pos.x>0.)gain*=1.-shut;
#endif
vec4 mv=modelViewMatrix*vec4(pos,1.);mv.z+=.131;gain*=smoothstep(.12,1.45,-mv.z)*(1.-smoothstep(55.,145.,-mv.z));gl_PointSize=clamp(size*760./max(.1,-mv.z),1.,200.);gl_Position=projectionMatrix*mv;}`,fragmentShader:`varying float gain,seed;void main(){vec2 p=gl_PointCoord-.5;float d=2.*length(p);
#if SMOKE
d+=.14*sin(8.*p.y+seed)*sin(p.x*17.+seed);gl_FragColor=vec4(.43,.394,.365,gain*(1.-smoothstep(.1,.99,d)));
#else
float a=.94*exp(-d*7.43)+.162*exp(-d*3.2);gl_FragColor=vec4(1.,.55,.18,gain*a*(1.-smoothstep(.63,1.,d)));
#endif
}`}),M=new ee(h,g);M.renderOrder=2,r.add(M)}const y=[];for(const[r,c]of[[-1,[106,120,133.3,146,159.431,172.288]],[1,[106,120,133,146,159.32,172.274]]])for(const u of c)for(const h of[-1,1])y.push([r*8.559,4.094,u+1.143*h]);d(v,y),d(p,[[-3.601,4.397,-179.35],[-3.825,2.28,-174.46]]),d(v,[[-14.85,8.219,102.837],[-16.8,10.61,129.968],[16.8,10.214,136.026],[14.85,8.69,162.42]].flatMap(r=>Array(21).fill(r)),!0);const l=new Q(16759935,0,9,1.84);return l.position.set(-3.78,3.39,-174.19),w.add(l),(r,c,u)=>{b.value=r,i.value=c,f.value=u==="law"?1:0,l.intensity=(3.5+c*2.28)*(1+.045*Math.sin(r*4.1)+.013*Math.cos(r*15))}}function re(w){const v=new _({map:w,roughness:.88,vertexColors:!0});return v.customProgramCacheKey=()=>"weathered joinery",v.onBeforeCompile=p=>{p.vertexShader=`attribute vec2 boardSize; varying vec4 joinery;
`+p.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      int corner=gl_VertexID&3;
      vec2 coord=vec2((corner==1||corner==2)?1.:0.,corner>1?1.:0.);
      vec2 halfExtent=boardSize*.00025;
      joinery=vec4((coord*2.-1.)*halfExtent,halfExtent);
    `),p.fragmentShader=`varying vec4 joinery;
`+p.fragmentShader.replace("#include <color_fragment>",`
        #include <color_fragment>
        vec2 distances=joinery.zw-abs(joinery.xy);
        vec2 bounds=joinery.zw;
        if(bounds.y>bounds.x){distances=distances.yx;bounds=bounds.yx;}
        float fade=1.-smoothstep(.007,.044,length(fwidth(joinery.xy)));
        float grain=sampledDiffuseColor.r;
        float patina=texture2D(map,vMapUv*vec2(.47,.81)+.433).r;
        float splinters=texture2D(map,vMapUv*vec2(3.14,2.1)).r;
        float bevel=min(.012,.15*bounds.y);
        float edgeDist=min(distances.x,distances.y);
        float bevelMask=1.-smoothstep(.0,max(.0001,bevel),edgeDist);
        float wear=1.-smoothstep(.0,.028,edgeDist+.047*(patina-.65));
        float plank=step(.39,bounds.x)*step(.062,bounds.y)*step(bounds.y,.198);
        float nailPos=length(distances-vec2(.082,.032));
        float aa=max(.00035,.6*fwidth(nailPos));
        float nail=(1.-smoothstep(.006-aa,.006+aa,nailPos))*plank*fade;
        float pit=(1.-smoothstep(.006,.017,nailPos))*plank*fade;
        float growth=grain-.65+.39*(patina-.65)+.29*(splinters-.65);
        float grainGroove=smoothstep(.13,.42,.56-grain+.19*(.65-splinters));
        float weathering=clamp(.27+.57*wear+.71*grainGroove,0.,1.);
        vec3 pigment=diffuseColor.rgb;
        pigment*=clamp(1.+.74*growth-.56*pit-.38*grainGroove,.23,1.61);
        pigment+=vec3(.061,.042,.023)*wear*fade*smoothstep(.53,.83,patina);
        diffuseColor.rgb=mix(pigment,vec3(.031,.024,.021),nail);
        float depthWood=fade*(.0028*growth-.0012*grainGroove-.0037*bevelMask+.0019*nail-.0025*pit);
      `).replace("#include <roughnessmap_fragment>",`
        float age=clamp((.88-roughness)/.38,0.,1.);
        float roughnessFactor=mix(clamp(roughness+.27*(weathering-.4)+.162*(grain-.68)-.09*age,.28,.97),.325,nail);
      `).replace("#include <metalnessmap_fragment>","float metalnessFactor=.62*nail;").replace("#include <normal_fragment_maps>",`
        vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
        vec3 u=cross(dy,normal),v=cross(normal,dx);
        float det=dot(dx,u);
        vec3 slope=(u*dFdx(depthWood)+v*dFdy(depthWood))*sign(det)/max(.00000001,abs(det));
        normal=normalize(normal-slope*inversesqrt(1.+dot(slope,slope)*1.43));
      `)},v}function ie(w,v){const p=new _({vertexColors:!0,roughness:.157});return p.userData.glazing=!0,p.customProgramCacheKey=()=>"drawn sheet glass",p.onBeforeCompile=b=>{Object.assign(b.uniforms,w,{imperfections:{value:v}}),b.vertexShader=`varying vec2 glazing;
`+b.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      glazing=uv;
    `),b.fragmentShader=`
      varying vec2 glazing;
      uniform sampler2D shopfront,imperfections;
      uniform mat4 shopProjection;
      uniform vec2 shopSide;
    `+b.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      float lamp=step(.22,vColor.r);
      vec3 eyeRay=normalize(vViewPosition)*mat3(viewMatrix);
      vec3 wp=cameraPosition-vViewPosition*mat3(viewMatrix);
      vec3 paneNormal=normalize(vNormal)*mat3(viewMatrix);
      float incidence=clamp(dot(paneNormal,eyeRay),.0,1.);
      vec2 into=vec2(dot(eyeRay,cross(vec3(0.,1.,0.),paneNormal)),eyeRay.y)/max(.25,incidence);
      // Parallax between a wooden display shelf, a linen blind and the wall.
      vec2 wall=glazing-into*.87;
      vec2 shelf=glazing-into*.39;
      vec2 blind=glazing-into*.087;
      float noise=texture2D(imperfections,wp.yx*.69+wp.z*.17).r;
      float folds=.54+.41*sin(40.*blind.x+.27*sin(5.*blind.y))+.08*noise;
      float slat=1.-smoothstep(.013,.027,abs(fract(shelf.y*1.97)-.08));
      float vessel=step(.25,fract(shelf.x*4.91))*step(.08,fract(shelf.y*1.97))*
        step(fract(shelf.y*1.97),.48+.16*sin(floor(shelf.x*4.91)*18.));
      float curtain=1.-smoothstep(.07,.3,blind.x+.025*folds);
      float room=.56+.31*sin(wall.x*3.675+wp.z*.257)+.16*cos(wall.y*5.21);
      room=mix(room*(1.-.77*slat-.49*vessel),.51+.63*folds,curtain);
      vec3 glow=vec3(.318,.155,.053)*lamp*room;
      vec3 inside=vec3(.028,.017,.011)*room+glow;
      diffuseColor.rgb=vec3(.025,.029,.033)*(.72+.2*noise);
      vec3 fromStreet=reflect(-eyeRay,paneNormal);
      vec3 vista=mix(vec3(.034,.025,.019),vec3(.194,.257,.31),smoothstep(-.18,.35,fromStreet.y));
      vec4 projected=shopProjection*vec4(wp,1.);
      vec2 pos=projected.xy*.5/max(.0001,projected.w)+.5;
      float insidePane=1.-smoothstep(.44,.5,max(abs(pos.x-.5),abs(pos.y-.5)));
      float visible=step(8.,wp.x*shopSide.x)*insidePane*shopSide.y;
      if(visible>.001){
        vec2 wobble=vec2(sin(9.*glazing.y),cos(14.*glazing.x))*.00163+.001*(noise-.5);
        vec3 mirror=textureLod(shopfront,pos+wobble,.47+.91*(1.-noise)).rgb;
        vista=mix(vista,min(mirror,vec3(2.45)),visible);
      }
      vec3 windowColor=mix(inside,vista*vec3(.74,.903,.978),.266+.53*pow(1.-incidence,3.));
    `).replace("#include <opaque_fragment>",`
      outgoingLight=windowColor+.44*outgoingLight;
      #include <opaque_fragment>
    `)},p}async function fe(w,v){const p=new L,[{parts:b,blocks:i},f,d]=await Promise.all([te(),p.loadAsync("./models/townGrain.webp"),p.loadAsync("./models/townSigns.webp")]);f.wrapS=f.wrapT=I,f.colorSpace=d.colorSpace=O,f.anisotropy=d.anisotropy=4;const y={timber:re(f),glass:ie(v,f),print:new _({map:d,roughness:.86}),glow:new q({color:new B(16759895).multiplyScalar(4.15)})},l=new C,r=new C,c={};l.name="Mercy Creek",r.name="Farley Mill",w.add(l,r);const u={print:[],glow:[],glass:[]};for(const{name:a,kind:s,pose:o,geometry:e}of b){const n=new A(e,y[s]);if(n.name=a+"/"+s,n.castShadow=s==="timber",n.receiveShadow=s!=="glow",n.position.fromArray(o),n.rotation.y=o[3],n.matrixAutoUpdate=!1,n.updateMatrix(),a.startsWith("shop")&&s!=="timber"&&!(s==="glow"&&a==="shop1")){u[s].push(e.applyMatrix4(n.matrix));continue}(o[2]<-100?r:l).add(n),["shade","wheel","law","print","flag"].includes(a)&&(n.matrixAutoUpdate=!0,(c[a]??=[]).push(n))}for(const a of["print","glow","glass"]){const s=new A(T(u[a]),y[a]);s.receiveShadow=a!=="glow",l.add(s)}const h=ae(l,r,d),g=se(w,l,r),M=l.getObjectByName("shop1/glow");U(l,i.filter(a=>a[1]>0)),U(r,i.filter(a=>a[1]<0));const x=ne(r);let S=0;function t(a,{time:s=0,wet:o=0,ending:e=null,z:n=0}){l.visible=n>-150,r.visible=n<83,g(s,o,e),h.print.visible=e==="print",h.law.visible=e==="law",M.visible=e!=="law",y.timber.roughness=.88-.38*o,y.glow.color.setHex(16759895).multiplyScalar((3.12+3.18*o)*(1+.056*Math.sin(s*11))),y.timber.color.setScalar(1-.21*o),S=(S+a*(.27+.16*o))%(Math.PI*2);for(const m of c.wheel)m.rotation.x=S;x.clock.value=s,x.rain.value=o;for(const m of c.shade)m.scale.z=1-.89*Y.smoothstep(o,.03,.36);for(const m of c.flag)m.rotation.y=.56+.14*Math.sin(s*2.7)+.07*Math.sin(s*7.1);for(const m of c.print)m.visible=e==="print";for(const m of c.law)m.visible=e==="law"}return t(0,{}),{blocks:i,update:t}}export{fe as createTown};
