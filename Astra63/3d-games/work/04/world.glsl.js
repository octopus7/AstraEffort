import {shadeGLSL} from './weather.js'
// Deliberately shaded in display space, with a small radiance headroom.
export const common=`
uniform float clock;
uniform sampler2D grit;
uniform highp sampler3D lightmap;
uniform float mirrorSide;
uniform vec4 fox;
varying vec3 wp;
vec3 lightAt(vec3 p){
  return texture(lightmap,(p+vec3(32.,1.,36.))/vec3(64.,20.,64.)).rgb*2.8;
}
vec3 mist(vec3 col, vec3 dir){
  float f=length(dir);
  float haze=1.-exp(-.011*f-.00041*f*f);
  vec3 air=mix(vec3(.205,.185,.383),vec3(.067,.073,.205),smoothstep(2.,35.,wp.y));
  return mix(col,air,haze);
}
`
export const vert=`
uniform float clock;
uniform vec3 ferry;
uniform float chime[14];
attribute vec4 surface;
attribute vec3 maps;
varying vec3 wp, norm, uvData;
varying vec4 paint;
void main(){
  vec3 p=position,N=normal;
  if(maps.z< -5.5){
    float i=-maps.z-6.;
    float h=mod(i*.092+clock*(.312+.061*sin(i*2.79)),1.93);
    p.y+=h-i*.092;
    p.x+=.039*sin(h*9.+i*1.71);
  }
  if(maps.z>4.03&&maps.z<4.39){
    float x=(maps.z-4.21)*500.;
    float center=mod(x+.186*clock+82.48,174.)-87.;
    float back=(ferry.x-center)*ferry.z;
    float dock=smoothstep(34.,41.,abs(center));
    float bank=max(dock,1.-smoothstep(6.,23.,abs(back)));
    float wake=smoothstep(1.,6.,back)*(1.-smoothstep(6.,21.,back));
    float a=.064*sin(1.74*clock+2.91*x)+wake*.146*sin(back*1.91);
    p.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*vec2(p.x-x,p.y);
    p.x+=center;
    p.y+=.024*sin(2.13*clock+1.3*x)+wake*.064*cos(back*1.91)-smoothstep(54.,56.,p.x);
    // The stern wave lifts the paper floats. Keep every corner clear of the hull.
    p.z+=bank*max(0.,.122+.39*dock-1.585*cos(floor(x/3.55+.5)*2.6+.157));
    p.z+=.093*cos(.81*clock+3.7*x);
  }
  if(maps.z>6.18&&maps.z<6.235){
    // Each pearl moves as a unit, with the wrap hidden behind the shelves.
    float seed=(maps.z-6.18)*50.;
    float u=mod(seed+clock*(.168+.044*sin(61.*seed)),2.55);
    p.y+=u-seed;
    p.z+=.035*sin(u*4.13+seed*19.);
  }
  if(maps.z>6.42&&maps.z<6.49){
    float h=max(0.,p.y-(maps.z<6.45?.96:1.72));
    float u=dot(p.xz,vec2(2.1,1.7));
    p.xz+=h*vec2(.061,.04)*(sin(clock*1.71+u)+.49*sin(clock*3.84+.61*u));
  }
  if(maps.z>6.49&&maps.z<6.5){
    float h=max(0.,-.17-p.y),wave=2.74*clock-4.41*h+3.*p.x;
    p.xz+=h*vec2(.088*sin(wave),.049*cos(1.36*wave));
  }
  if(maps.z>15.5&&maps.z<27.5){
    float t=clock*(4.4+.07*maps.z)+maps.z*2.88;
    float s=max(.211-p.x,0.),w=t+6.*p.x;
    p.z+=.272*s*s*sin(w);
    N.x+=.544*s*N.z*(sin(w)-3.*s*cos(w));
    p.y+=.28*max(abs(p.z)-.141,0.)*sin(t);
  }
  vec4 pos=modelMatrix*vec4(p,1.);
  wp=pos.xyz;
  norm=mat3(modelMatrix)*N;
  paint=surface;
  uvData=maps;
  if(maps.z>3.55&&maps.z<3.9)paint.w=chime[clamp(int(floor(.5+(maps.z-3.6)*50.)),0,13)];
  if(maps.z>=50.){
    uvData.z-=50.;
    paint*=1.-smoothstep(41.8,52.,abs(wp.x));
    if(maps.x>=0.&&ferry.z<0.)uvData.x=1.875-maps.x;
  }
  gl_Position=projectionMatrix*viewMatrix*pos;
}
`
export const frag=common+`
uniform sampler2D atlas,attract,labels;
uniform float bands[16];
// The back plate sits behind a real miniature, a brass rim and a strip of carved waves.
vec3 harbor(vec2 q,float id,float hit){
  float r=length(q),dusk=step(6.5,id);
  float az=atan(q.y,q.x+.00001);
  float t=clock+id*2.731;
  vec3 ink=mix(vec3(.024,.047,.247),vec3(.172,.041,.316),dusk);
  vec3 light=mix(vec3(.205,.906,1.),vec3(1.,.53,.363),dusk);
  vec3 gold=vec3(1.28,.911,.57);
  vec3 col=mix(ink,light,.74*pow(1.-smoothstep(-.46,1.,q.y),1.39));
  col+=vec3(.18,.04,.39)*(.45+.37*sin(q.x*4.81+q.y*2.1+id));
  vec2 sky=q*vec2(7.,6.);
  float seed=fract(sin(dot(floor(sky),vec2(27.71,5.813))+id)*712.43);
  vec2 dotUV=abs(fract(sky)-.5);
  float flick=.685+.361*cos(t*1.58+seed*41.);
  float crossLight=1.-smoothstep(.01,.047,(dotUV.x+.031)*(dotUV.y+.031)*3.);
  col+=step(.72,seed)*crossLight*flick*gold*(.63+1.34*hit);
  bool whale=id==0.||id==3.||id==9.;
  bool balloon=id==5.||id==8.||id==10.||id==13.;
  float side=mod(id,2.)<.5?-1.:1.;
  vec2 m=q-(whale?vec2(id==3.?.243:-.243,.652):balloon?vec2(side*.603,.362):vec2(side*.48,.454));
  float moon=1.-smoothstep(.147,.158,length(m)+(balloon?.036:0.));
  col+=gold*(.255+.273*hit)*exp(-6.3*length(m));
  col=mix(col,vec3(1.25,1.083,.65),moon);
  if(id==2.||id==6.||id==11.){
    float beam=cos(.97*t+hit*.47);
    float edge=abs(q.y-.45-.088*q.x*sin(t));
    col+=gold*(.26+.46*hit)*smoothstep(-.17,.11,q.x*beam)*(1.-smoothstep(.097,.164,edge/(abs(q.x)+.11)));
  }
  for(int j=0;j<3;j++){
    float k=float(j);
    float wave=q.y+.173+.195*k+.042*sin(q.x*10.+.9*t+4.*k)+.028*sin(q.x*17.-t*1.61+1.4*k);
    vec3 water=mix(ink,light,.51-.143*k);
    water+=vec3(.071,.117,.138)*cos(9.*wave);
    water+=gold*(.205+.29*hit)*smoothstep(.713,.972,cos(m.x*3.65+.144*sin(74.*wave+2.*t)));
    col=mix(col,water,1.-smoothstep(-.009,.006,wave));
    col+=light*.86*(1.-smoothstep(.005,.022,abs(wave)));
  }
  col*=1.-.4*smoothstep(.749,.95,r);
  float bead=1.-smoothstep(.14,.18,abs(fract(az*3.82+.5)-.5));
  col+=gold*bead*(.64+hit)*(1.-smoothstep(.009,.026,abs(r-.865)));
  col+=light*(.31+hit*1.72)*(1.-smoothstep(.007,.023,abs(r-.92)));
  return col*.866+hit*vec3(.125,.086,.032);
}
varying vec3 norm,uvData;
varying vec4 paint;
// In-world CRTs and vinyl. The displays have local UVs so both mirror and eye see the same image.
vec3 shopScreen(vec2 uv,float kind){
  vec2 q=uv*2.-1.;
  float t=clock;
  vec3 cyan=vec3(.12,1.06,1.27),rose=vec3(1.21,.13,.55),gold=vec3(1.2,.76,.21);
  float radius=length(q);
  if(kind>14.38){
    // Concentric foam surround and dust cap, driven by the bass of the actual mix.
    // Keep all pixels inside the dark rectangular baffle.
    float n=dot(q,vec2(-.428,.819));
    float r=radius*(1.+.046*(bands[0]+bands[1]));
    vec3 col=vec3(.104,.087,.15)*(.87-.68*n+.138*cos(r*84.));
    if(r<.335)col=vec3(.188,.145,.222)*(1.+n*2.61);
    if(radius>.715)col=vec3(.098,.083,.15)*(.86+.73*n*sin(41.*radius));
    if(radius>.904)col=mix(gold,rose,.164)*(.64+.383*n)*(.79+.19*bands[1]);
    return radius>.988?vec3(.031,.028,.066):col;
  }
  if(kind>14.1){
    vec2 m=vec2(fract(uv.x*2.)*2.-1.,uv.y+.31);
    float f=atan(m.x*.521,m.y),r=length(vec2(m.x*.521,m.y));
    float value=uv.x<.5?max(bands[0],bands[1]):max(bands[4],bands[6]);
    vec3 face=vec3(1.13,.729,.34)*(.976-.152*m.y);
    if(abs(m.x)>.956||uv.y<.05||uv.y>.95)return vec3(.108,.071,.08);
    if(abs(f)<.433&&r>.991&&r<1.105&&fract(f*22.13)<.38)face*=f>.226?vec3(.818,.131,.047):vec3(.25,.21,.19);
    if(abs(f+.401-.788*value)<.017&&r<1.128)face*=vec3(.43,.065,.106);
    return face;
  }
  if(kind>13.5){
    vec2 pix=uv*vec2(16.,10.);
    float h=bands[min(int(pix.x),15)];
    float on=step(floor(pix.y)+.51,h*10.);
    float bar=step(.139,fract(pix.x))*step(.149,fract(pix.y));
    return bar*(.056+.941*on)*mix(cyan,rose,uv.y)+vec3(.039,.035,.103);
  }
  if(kind>12.5){
    float angle=atan(q.y,q.x+.00001);
    float shine=pow(abs(sin(angle+.44+.061*sin(t*2.))),8.);
    float ring=step(.06,fract(radius*7.));
    vec3 record=vec3(.061,.045,.119)+vec3(.42,.28,.47)*shine*(.42+.29*ring+.161*sin(radius*164.));
    if(radius<.327){
      float phase=angle+t*3.49;
      record=mix(rose,gold,step(.47,sin(phase)));
      if(radius>.185&&radius<.277&&fract(phase*1.91)<.24)record*=vec3(.38,.126,.33);
      if(radius<.046)record=vec3(.057,.034,.131);
    }else if(radius>.92)record=radius<.948?cyan*(.621+.411*bands[2]):vec3(.103,.057,.122);
    return record;
  }
  bool title=fract(kind+.05)>.18;
  vec2 p=q*(title?1.:.971+.048*radius*radius);
  float r=length(max(abs(p)-vec2(.88,.841),0.)*vec2(1.34,1.));
  vec2 size=vec2(104.,title?26.:76.);
  vec2 pixel=clamp((vec2(p.x,-p.y)*.5+.5)*size,vec2(.5),size-.5);
  vec2 base=vec2(floor(kind-9.95)*104.,title?76.:0.);
  vec3 ink=texture2D(attract,(base+pixel)/vec2(312.,102.)).rgb;
  if(title)return ink*.923;
  float scan=1.-.072*cos(6.283*pixel.y)*(1.-smoothstep(.26,.61,fwidth(pixel.y)));
  float sheen=.12*(1.-smoothstep(.0,.16,abs(p.x-.5*p.y+.86)));
  vec3 glass=ink*scan*(.735-.051*radius*radius)+vec3(.127,.197,.312)*(.14+sheen);
  return mix(glass,vec3(.049,.034,.114),smoothstep(.142,.166,r));
}
void main(){
  vec3 n=normalize(norm);
  vec3 v=cameraPosition-wp;
  float a=uvData.z;
  if(a>3.55&&a<3.9){
    gl_FragColor=vec4(mist(harbor(uvData.xy*2.-1.,floor(.5+(a-3.6)*50.),paint.w),v),1.);
    return;
  }
  if(a< -5.5){
    float rim=1.-abs(dot(n,normalize(v)));
    gl_FragColor=vec4(vec3(.065,.398,.555)+.56*max(rim,step(.69,n.y)),1.);return;
  }
  if(a< -4.5){
    vec2 u=wp.xz*.23+vec2(clock*.043,-clock*.052);
    float rip=texture2D(grit,u).b+.203*texture2D(grit,u.yx*.65).g;
    vec3 shade=mix(vec3(.014,.22,.37),vec3(.12,.715,.82),rip);
    shade+=vec3(.32,.37,.41)*(1.-smoothstep(.0,.077,abs(rip-.626)));
    if(a< -5.1)shade*=vec3(.66,.637,.741);
    gl_FragColor=vec4(mist(shade,v),1.);return;
  }
  if(a< -2.5){
    vec3 ink=texture2D(labels,uvData.xy).rgb;
    vec3 eye=normalize(v);
    float f=max(.0,dot(n,eye));
    float gleam=pow(max(.0,dot(n,normalize(eye+vec3(-.54,.04,.68)))),38.);
    vec3 hi=vec3(.49,.78,1.)*pow(1.-f,3.)+.21*gleam;
    vec3 c=ink*(.397+.493*f+.094*n.y)+hi*.54;
    gl_FragColor=vec4(mist(c,v),1.);return;
  }
  if(a<-.5){
    // Group panes by apartment, floor and tower. The dark glass also catches light.
    vec2 uv=uvData.xy;
    float h=paint.a,style=-a*4.-4.;
    float floors=floor(h*.732+.56);
    vec2 g=uv*vec2(6.+2.*style,floors);
    vec2 cell=floor(g),f=fract(g);
    float b=fract(h*7.37+.347*n.x+.41*n.z);
    vec3 room=texture2D(grit,(vec2(floor(cell.x*.5),cell.y)+floor(b*191.)+.5)/256.).rgb;
    vec3 lamp=texture2D(grit,(cell+.5+floor(b*93.)+26.)/256.).rgb;
    float mood=smoothstep(.891,.999,sin(6.28*room.g+clock*(.061+.117*room.b)));
    float on=smoothstep(.46,.68,room.r*.65+lamp.r*.35-.366*mood)*smoothstep(.94,2.33,wp.y);
    float frame=style<.5?.141:style<1.5?.091:.055;
    vec2 d=abs(f-.5),aa=min(vec2(.26),fwidth(g)*.62);
    vec2 mask=1.-smoothstep(vec2(.5-frame,.292)-aa,vec2(.5-frame,.292)+aa,d);
    float pane=mask.x*mask.y;
    float slat=step(.78,fract(f.y*5.))*(1.-smoothstep(.04,.119,aa.y));
    float facing=.73+.27*n.z-.21*n.x;
    float rim=1.-smoothstep(.0,.121,min(uv.x,1.-uv.x));
    vec3 tint=paint.rgb;
    vec3 c=vec3(.047,.063,.138)+tint*(.039+.054*uv.y+.085*rim);
    c+=vec3(.055,.102,.163)*smoothstep(.42,.6,d.y);
    c*=facing*(.72+.45*uv.y);
    vec3 glow=mix(vec3(1.,.667,.364),vec3(.43,.683,.94),step(.47,room.b));
    glow=mix(glow,tint,.71*step(.677,lamp.b));
    float shade=.84-.34*step(f.y,room.g-.124)+.16*f.y-.174*slat;
    vec3 glass=vec3(.052,.084,.183)+tint*(.064+.17*lamp.g)*(.18+f.y);
    glass+=glow*on*shade*(.38+.69*lamp.r);
    if(style>1.5)glass+=vec3(.052,.118,.162)*step(.704,room.g);
    c=mix(c,glass,pane);
    c+=tint*.11*on*(1.-mask.x);
    c+=vec3(.055,.034,.086)*smoothstep(.15,.97,uv.y);
    float fog=1.-exp(-.000123*dot(v,v)-.0021*length(v));
    vec3 dusk=mix(vec3(.244,.18,.407),vec3(.105,.128,.322),smoothstep(2.,28.,wp.y));
    gl_FragColor=vec4(mix(c,dusk,fog),1.);return;
  }
  if(a>6.1&&a<6.4){
    float rim=1.-abs(dot(n,normalize(v)));
    vec3 color=paint.rgb*(.28+.86*rim+.34*max(0.,-n.y));
    color+=vec3(1.17)*smoothstep(.61,.93,n.y+.31*n.x);
    gl_FragColor=vec4(color,1.);return;
  }
  if(a>6.4&&a<6.42){
    vec3 eye=normalize(v);
    float rim=1.-abs(dot(n,eye));
    vec3 c=paint.rgb*(.611+.22*n.y+.37*rim);
    c+=vec3(.41,.86,1.)*(.013+.55*rim*rim+.192*max(0.,-n.y));
    c+=vec3(.97)*pow(max(0.,dot(n,normalize(eye+vec3(-.461,.62,.46)))),41.);
    gl_FragColor=vec4(mist(c,v),1.);return;
  }
  if(a>28.5){
    float d=length(wp-vec3(fox.z,.368,fox.w));
    float rim=pow(1.-abs(dot(n,normalize(v))),2.37);
    vec3 tint=mix(vec3(.161,.51,.77),vec3(.92,.324,.193),smoothstep(-.37,.63,n.x));
    vec3 flame=vec3(.946,.42,.08)*exp(-3.3*d);
    vec3 c=paint.rgb*(.478+.186*n.y+.351*paint.w+.076*n.z+
           .213*min(vec3(1.),lightAt(wp+n*.16))+flame);
    c+=rim*tint*.32+flame*.072;
    if(paint.w>1.2)c=paint.rgb*(1.117+.123*abs(n.y)+.053*sin(clock*6.3));
    gl_FragColor=vec4(mist(c,v),1.);return;
  }
  if(a>27.5){
    vec3 c=paint.rgb;
    if(abs(paint.w-1.)<.01){
      float y=uvData.y;
      float stripe=abs(fract((uvData.x+.04*sin(12.*y))/.133+.5)-.5);
      c=mix(c,vec3(.61,.202,.053),smoothstep(-.056,.053,y)*(1.-smoothstep(.122,.161,stripe-.44*y)));
    }
    vec3 edge=mix(vec3(.137,.492,.915),vec3(1.,.393,.186),smoothstep(-.52,.76,n.x));
    float rim=pow(1.-abs(dot(n,normalize(v))),2.);
    c*=.556+.205*n.y+.077*paint.w;
    c+=edge*(.024+.302*rim)*(.72+.28*n.y)+min(.21,lightAt(wp+.42*n).g)*.118;
    if(paint.w>1.1)c=vec3(1.);
    gl_FragColor=vec4(mist(c,v),1.);return;
  }
  if(a>15.5){
    // Pigment and scale rows use rest coordinates. Water caustics pass over the swimming body.
    vec2 uv=uvData.xy;
    vec3 c=paint.rgb;
    if(paint.w>.97){
      a=floor(a+.5);
      float variation=mod(a-16.,3.);
      vec3 spot=variation==1.?vec3(.99,.181,.072):vec3(1.,.934,.756);
      float f=sin(uv.x*33.+a*1.9)+.43*sin(uv.y*39.+uv.x*54.)+uv.y*6.;
      c=mix(c,spot,smoothstep(.49,.63,f)*(1.-smoothstep(.131,.192,uv.x)));
      if(variation==1.)c=mix(c,spot,1.-smoothstep(.062,.068,length(uv-vec2(.165,.093))));
      if(mod(a,2.)>.5)c=mix(c,vec3(.076,.065,.144),1.-smoothstep(.034,.041,length(uv-vec2(-.122,.018))+.012*sin(55.*uv.y+a)));
      vec2 scales=uv*vec2(22.,28.);
      scales.x+=.5*floor(scales.y);
      float detail=(1.-smoothstep(.06,.54,fwidth(uv.x)*24.))*(1.-smoothstep(.09,.18,uv.x));
      float rim=smoothstep(.31,.48,length(fract(scales)-.5));
      c*=1.-.118*rim*detail;
      c=mix(c,vec3(1.,.875,.68),.53*(1.-smoothstep(-.125,-.057,uv.y)));
    }
    float lamp=.652+.225*n.y+.079*n.x;
    float shimmer=sin(wp.z*11.-wp.x*5.+clock*1.5)+cos(wp.y*14.+clock*.7+sin(wp.z*8.));
    c*=lamp+.12*smoothstep(1.4,1.99,shimmer);
    c+=vec3(.06,.173,.231)*pow(1.-abs(dot(n,normalize(v))),3.);
    c+=vec3(.184,.24,.28)*pow(max(dot(n,normalize(normalize(v)+vec3(.25,1.,.3))),0.),29.);
    if(paint.w>.89&&paint.w<.94)c=vec3(1.);
    gl_FragColor=vec4(mist(c,v),1.);return;
  }
  if(a>14.5){
    vec2 p=uvData.xy;
    float t=clock*.44;
    vec2 field=p*vec2(2.81,1.);
    float q=texture2D(grit,field*.205+vec2(t*.064,t*.03)).b;
    float w=texture2D(grit,(field+q*.44)*.116-vec2(t*.04,t*.023)).g;
    float rays=pow(.5+.5*cos(37.*(p.x-p.y*.105)+1.35*q+t),4.)*.168;
    vec3 tank=mix(vec3(.013,.036,.142),vec3(.017,.583,.721),p.y*.76+w*.24);
    float filaments=1.-smoothstep(.0,.048,abs(q+.14*w-.619));
    tank+=vec3(.19,.77,.81)*(rays*p.y+.128*filaments+.083*smoothstep(.6,.8,q+w*.2));
    float band=p.y+.007*sin(31.*p.x+t)+.009*sin(74.*p.x-1.91*t);
    tank+=vec3(.42,.66,.89)*(1.-smoothstep(.0,.022,abs(band-.948)));
    gl_FragColor=vec4(mist(tank,v),1.);return;
  }
  if(a>9.5){gl_FragColor=vec4(mist(shopScreen(uvData.xy,a),v),1.);return;}
  vec3 color=paint.rgb;
  if(uvData.x>=0.)color*=texture2D(atlas,uvData.xy).rgb;
  vec2 loc=vec2(wp.x+wp.z,wp.y);
  vec2 noise=texture2D(grit,loc*.31).rg;
  vec3 baked=lightAt(wp+n*.28);
  vec3 ambient=vec3(.16,.178,.295)*(.74+.36*n.y+.21*n.x);
  float hsh=.69+.22*abs(n.z)+.23*n.y;
  float ao=mix(.48,1.,smoothstep(.0,.49,wp.y));
  float emit=paint.w;
  if(a>.5&&a<1.5){
    float blind=step(.76,fract(wp.y*11.));
    emit*=.87+.14*sin(wp.y*3.)-.18*blind-.13*step(.92,fract(loc.x*3.6));
  } else if(a>1.5&&a<2.5){
    emit*=(.72+.3*abs(dot(n,normalize(v))))*(1.-.17*step(.76,fract(wp.y*27.)));
    color+=vec3(.0,.24,.06)*pow(abs(dot(n,normalize(v))),4.);
  } else if(a>2.5&&a<3.5){
    vec2 b=loc*vec2(1.92,4.3);
    b.x+=mod(floor(b.y),2.)*.5;
    color*=.79+.2*smoothstep(.0,.09,min(fract(b.x),fract(b.y)))+.17*noise.y;
  } else if(a>4.5&&a<6.){
    color*=.77+.22*noise.x+.08*sin(loc.x*163.);
  }
  if(a>4.03&&a<4.39&&abs(emit-1.19)<.002){
    float v=abs(wp.y-.309);
    color+=vec3(.07,.13,.09)*(1.-smoothstep(.04,.25,v));
    emit*=.96-v*1.31+.047*sin(clock*4.+a*96.);
  }
  float lit=clamp(emit*1.55,0.,1.);
  vec3 direct=ambient+baked*(.56+.27*n.y+.15*abs(n.x));
  vec3 col=color*(direct*ao*hsh*(.9+.17*noise.x)*(1.-.87*lit)+emit);
  col+=baked*(.028+.04*pow(1.-abs(dot(n,normalize(v))),3.))*(1.-lit)*ao;
  if(a>6.5){
    float depth=length(v);
    vec3 haze=mix(vec3(.195,.174,.357),vec3(.073,.062,.204),smoothstep(1.,38.,wp.y));
    float landmark=step(.92,emit);
    float falloff=mix(.000221,.000085,landmark);
    if(a>8.5){
      vec2 offset=wp.zy-vec2(-4.,12.76);
      float around=atan(offset.y,offset.x);
      float phase=around*3.-clock*.53;
      vec3 bulbs=.62+.57*cos(phase+vec3(0.,2.09,4.19));
      col=bulbs*(.81+.53*pow(.5+.5*cos(around*5.-clock*1.41),4.))+.065;
    }else if(a>7.5)col*=.36+1.28*pow(.5+.5*cos(clock*3.8),5.);
    col=mix(col,haze,1.-exp(-falloff*depth*depth-.0046*depth));
    gl_FragColor=vec4(col,1.);
  }else gl_FragColor=vec4(mist(col,v),1.);
}
`
export const plainVert=`
varying vec3 wp;
void main(){
  vec4 pos=modelMatrix*vec4(position,1.);
  wp=pos.xyz; gl_Position=projectionMatrix*viewMatrix*pos;
}
`
export const road=common+shadeGLSL+`
uniform sampler2D mirrored;
uniform vec3 ferry;
uniform sampler2D contactMap;
uniform sampler2D iron;
uniform vec3 plates[3];
uniform vec3 ripples[3];
uniform vec3 pawPrints[4];
uniform vec3 feet[4];
uniform vec3 boots[2],bootWave[2];
uniform vec3 impacts[6];
uniform vec4 catShadow;
uniform float shower;
// Each rain cell emits an expanding wave with a smaller, offset crest.
float rainRing(vec2 point,float speed){
  vec2 cell=floor(point);
  vec3 h=fract(vec3(cell.xyx)*vec3(.1071,.1152,.0973));
  h+=dot(h,h.yzx+33.33);
  vec3 salt=fract((h.xxy+h.yzz)*h.zyx);
  vec2 offset=fract(point)-.5-(salt.xy-.5)*.49;
  float age=fract(clock*(speed+.29*salt.z)+salt.y);
  float radius=age*.29;
  float x=length(offset)-radius;
  float crest=(1.-smoothstep(.002,.026,abs(x)))+.46*(1.-smoothstep(.001,.014,abs(x+.05)));
  return crest*smoothstep(.0,.078,age)*(1.-smoothstep(.11,.82,age));
}
float stepRing(vec2 point,vec3 stepInfo){
  float age=clock-stepInfo.z;
  vec2 diff=point-stepInfo.xy;
  float w=length(diff)-.52*age;
  float v=1.-smoothstep(.002,.029,abs(w));
  return (v+.41*(1.-smoothstep(.002,.02,abs(w+.08))))*(1.-smoothstep(.17,.83,age));
}
uniform vec2 pixelSize;
float stroke(float x,float w){return 1.-smoothstep(w,w+fwidth(x)*.88,abs(x));}
void main(){
  vec3 v=cameraPosition-wp;
  if(wp.z< -28.44||wp.x>31.615){
    vec2 waveUV=(wp.x>31.615?wp.zx:wp.xz)*vec2(.074,.267);
    vec3 water=texture2D(grit,waveUV+vec2(.032*clock,.025*clock)).rgb;
    vec3 chop=texture2D(grit,waveUV*.47-vec2(.013*clock,.029*clock)).rgb;
    vec2 shift=(water.gb-.5)*.67+(chop.bg-.5)*.52;
    float aft=(ferry.x-wp.x)*ferry.z+4.21;
    float flank=abs(wp.z-ferry.y);
    float lane=smoothstep(-.41,.64,aft)*(1.-smoothstep(8.,22.,aft))*(1.-smoothstep(41.8,49.,abs(wp.x)));
    float path=flank-clamp(.39*aft,0.,.87)-.261*max(0.,aft-5.)+.32*(chop.r-.5);
    float curl=lane*(1.-smoothstep(.035,.35+.026*max(aft,0.),abs(path)));
    float foamTrail=lane*smoothstep(7.,10.,aft)*(1.-smoothstep(.3,1.25,flank));
    shift+=vec2(.062,.175)*curl*sin(19.*path-6.3*clock);
    vec2 uv=vec2(gl_FragCoord.x*pixelSize.x,1.-gl_FragCoord.y*pixelSize.y);
    uv+=shift*vec2(.067,.23);
    vec3 refl=texture2D(mirrored,uv).rgb*.48;
    vec2 spread=vec2(.001,.013);
    refl+=(texture2D(mirrored,uv-spread).rgb+texture2D(mirrored,uv+spread).rgb)*.26;
    float ring=rainRing(wp.xz*1.49,.807);
    vec3 col=refl*vec3(.81,.88,.997)*(.767+.32*water.b)+vec3(.024,.058,.121)+ring*.066;
    float foam=smoothstep(.61,.93,water.y*.65+chop.x*.35);
    col+=foam*vec3(.086,.125,.18);
    col+=vec3(.41,.701,.86)*(curl+.57*foamTrail)*smoothstep(.38,.74,.4*chop.g+.6*water.b);
    col+=vec3(.32,.088,.019)*lane*smoothstep(.11,.73,water.b)*(1.-smoothstep(.8,2.1,flank))*(1.-smoothstep(2.2,3.91,abs(aft-4.21)));
    float distanceOut=wp.x>31.615?smoothstep(23.,64.,length(v)):smoothstep(18.,52.,length(v));
    gl_FragColor=vec4(mix(col,vec3(.13,.131,.249),distanceOut),1.);
    return;
  }
  vec2 g=wp.xz+vec2(0.,4.);
  vec2 rel=mod(g+10.5,21.)-10.5;
  vec2 cell=abs(rel);
  float side=min(cell.x,cell.y);
  vec2 st=cell.x<cell.y?g:g.yx;
  vec2 ss=cell.x<cell.y?rel:rel.yx;
  vec4 a=texture2D(grit,g*.19),b=texture2D(grit,g*.052),c=texture2D(grit,g*.85);
  float water=.56*sin(wp.x*2.37+wp.z*1.86)+.32*sin(wp.z*4.13-wp.x*1.12)+.23*cos(wp.x*3.71-wp.z*.72);
  float wet=smoothstep(.133,.308,water+(b.g-.5)*.21);
  float puddle=mix(smoothstep(.3,.64,b.b*.63+a.g*.27+c.g*.1),wet,.59);
  float shelter=max(fabric(wp.xz),pierRoof(wp.xz));
  puddle*=1.-.65*shelter;
  float nearby=1.-smoothstep(4.,11.8,length(v));
  float crests=0.;
  if(nearby>0.){
    crests=shower*(1.-shelter)*(rainRing(g*1.49,.71)+rainRing(g*2.221+5.1,1.43));
    crests+=1.42*(stepRing(wp.xz,ripples[0])+stepRing(wp.xz,ripples[1])+stepRing(wp.xz,ripples[2]));
    if(length(wp.xz-fox.xy)<1.91)crests+=1.17*(stepRing(wp.xz,bootWave[0])+stepRing(wp.xz,bootWave[1]));
    if(length(wp.xz-catShadow.xy)<1.28){
      for(int j=0;j<4;j++){
        vec3 paw=pawPrints[j];
        float age=clock-paw.z;
        float r=length(wp.xz-paw.xy)-.306*age;
        crests+=(1.-smoothstep(.002,.016,abs(r)))*(1.-smoothstep(.08,.47,age))*.92;
      }
    }
    crests*=nearby*(.13+.87*puddle);
    if(abs(abs(wp.x)-1.775)<.41&&abs(wp.z-10.)<2.87){
      for(int j=0;j<6;j++){
        vec3 info=impacts[j];
        float a=info.z;
        if(a>=0.&&a<.77){
          float r=length(wp.xz-info.xy)-.46*a;
          float front=1.-smoothstep(.002,.025,abs(r));
          float back=.46*(1.-smoothstep(.002,.016,abs(r+.076)));
          crests+=(front+back)*1.21*(1.-smoothstep(.07,.77,a))*nearby;
        }
      }
    }
  }
  float gritVal=(a.r+b.g+c.r)*.333;
  float paint=0.;
  paint+=stroke(abs(ss.x)-1.99,.044)*step(3.64,abs(ss.y));
  paint+=stroke(abs(ss.y)-3.75,.07)*step(abs(ss.x),1.97);
  float crossing=stroke(abs(ss.y)-2.97,.46)*step(abs(ss.x),1.94);
  paint+=crossing*stroke(fract(ss.x/.53)-.5,.29);
  paint*=smoothstep(.16,.45,c.r)*.84;
  float pavement=smoothstep(2.16,2.21,side);
  vec2 block=st*vec2(2.,1.);
  float seam=max(stroke(fract(block.x)-.5,.016),stroke(fract(block.y)-.5,.012));
  float tile=mix(1.,1.52-.93*seam,pavement);
  vec3 source=lightAt(wp+vec3(0.,.52,0.));
  vec3 col=(vec3(.052,.056,.101)+source*.20)*(gritVal+.48)*tile;
  col+=vec3(.19,.19,.204)*paint*(.77+source);
  if(wp.z>20.35){
    // Irregular blocks edging a wider path of worn granite paving slabs.
    vec2 block=wp.xz*vec2(1.34,1.95);
    block.x+=mod(floor(block.y),2.)*.5;
    float edge=min(abs(fract(block.x)-.5),abs(fract(block.y)-.5));
    float seal=smoothstep(.008,.049,edge);
    float tint=fract(sin(dot(floor(block+.5),vec2(17.6,6.3)))*271.94);
    float moss=smoothstep(.29,.76,b.b+.316*(1.-seal));
    float path=min(abs(wp.z-25.14),min(abs(wp.x),abs(abs(wp.x)-21.)));
    float margin=smoothstep(1.46,1.54,path);
    vec3 stone=mix(vec3(.155,.159,.208),vec3(.062,.153,.128),moss*margin);
    col=(stone*(.76+.29*tint)+source*.227)*(.57+.43*seal)*(.72+.44*c.g);
    col+=stroke(path-1.49,.028)*vec3(.25,.2,.14);
    paint=0.;pavement=.41;side=0.;
  }
  if(wp.z< -24.83){
    vec2 brick=wp.xz*vec2(1.49,2.73);
    brick.x+=.5*mod(floor(brick.y),2.);
    float mortar=max(stroke(fract(brick.x)-.5,.012),stroke(fract(brick.y)-.5,.021));
    float ground=(1.-.55*mortar)*(.76+.39*c.g);
    col=(vec3(.107,.14,.211)+.213*source)*ground;
    float strip=stroke(wp.z+25.35,.113);
    col=mix(col,vec3(.49,.314,.153),strip*.79);
  }
  if(wp.x>24.47){
    // Cedar planks, staggered end seams and flush screw heads at the joists.
    vec2 board=wp.xz*vec2(4.16,.32);
    board.y+=mod(floor(board.x),2.)*.5;
    vec2 uvb=fract(board);
    float joint=max(stroke(uvb.x-.5,.024),stroke(uvb.y-.5,.005));
    float nail=stroke(abs(uvb.x-.5)-.303,.057)*stroke(abs(uvb.y-.5)-.022,.005);
    float timber=texture2D(grit,wp.xz*vec2(1.73,.093)).g;
    float stain=fract(sin(floor(board.x+.5)*12.471)*311.93);
    col=(vec3(.133,.092,.106)+vec3(.181,.134,.119)*source)*(.49+.71*timber+.33*stain);
    col*=1.-.74*joint;
    col+=nail*.127;
    float paintLine=stroke(wp.x-30.88,.036);
    col+=vec3(.269,.151,.072)*paintLine;
    paint=0.;side=0.;pavement=.45;
  }
  if(wp.x< -24.43&&wp.z> -27.921){
    // Dry, patterned stone under glass. The entrance remains wet for the first few metres.
    vec2 mosa=wp.xz*1.67;
    vec2 cell=abs(fract(mosa)-.5);
    float diamond=cell.x+cell.y;
    float border=stroke(diamond-.34,.019)+stroke(diamond-.39,.011);
    vec3 base=mix(vec3(.111,.092,.136),vec3(.198,.216,.248),step(.38,diamond));
    vec3 chalk=vec3(.371,.238,.119)*border;
    float trim=stroke(abs(wp.x+29.18)-1.565,.078);
    col=(base+chalk+trim*vec3(.47,.16,.08))*(vec3(.74)+source*.58)*(.75+.48*c.r);
    col*=.97-.53*stroke(max(cell.x,cell.y)-.492,.012);
    float cover=smoothstep(24.42,27.62,-wp.x);
    paint=0.;side=0.;pavement=.24;puddle=mix(puddle,.19,cover);crests*=1.-cover;
  }
  float ripple=texture2D(grit,g*.32+vec2(clock*.012,0.)).b;
  vec2 dev=(a.rg-.5)*.37+(b.rg-.5)*.23+(c.rg-.5)*.42;
  dev.y+=(ripple-.51)*.22+crests*.47;
  vec2 uv=gl_FragCoord.xy*pixelSize;
  uv.y=1.-uv.y;
  vec2 delta=dev*vec2(.065,.136)*mix(1.,.28,puddle)/max(1.,length(v)*.124);
  vec2 q=uv+delta;
  vec2 blur=vec2(.0018,.0085)*(1.1-puddle*.65);
  vec3 refl=texture2D(mirrored,q).rgb*.36;
  refl+=.16*(texture2D(mirrored,q+blur).rgb+texture2D(mirrored,q-blur).rgb
        +texture2D(mirrored,q+vec2(-blur.x,blur.y*2.)).rgb+texture2D(mirrored,q-vec2(-blur.x,blur.y*2.)).rgb);
  float fresnel=.31+.69*pow(1.-max(0.,normalize(v).y),2.);
  col+=refl*vec3(.97,.96,1.)*(.32+.76*puddle)*fresnel*(1.-.26*paint)*(1.-pavement*.48);
  col*=mix(1.,.43,smoothstep(2.66,3.55,side));
  col+=crests*(vec3(.117,.125,.156)+source*.32+refl*.58);
  // The same pavement reflection catches on wet enamel. Shallow rivulets flow into the slots.
  vec2 scale=vec2(.3472222,1.0416667);
  vec2 ax=dFdx(wp.xz)*scale,ay=dFdy(wp.xz)*scale;
  if(nearby>0.){
    for(int i=0;i<3;i++){
      vec2 d=wp.xz-plates[i].xy;
      if(dot(d,d)<.81){
        float r=length(d),mask=1.-smoothstep(.564,.892,r+.121*(b.g-.5));
        float proximity=1.-smoothstep(5.88,7.55,length(v));
        float phase=clock*6.7+r*53.+sin(dot(d,vec2(8.,7.)))+a.g*5.67;
        float stream=smoothstep(.6,.99,sin(phase))*smoothstep(.37,.68,b.g*.48+a.g*.52);
        vec3 light=vec3(.137,.182,.26)+source*.52+refl*.63;
        vec3 pool=col*.814+refl*.097+light*(.044+.292*stream*shower);
        if(r<.496){
          vec2 tc=d*scale+vec2((.5+plates[i].z)/3.,.5);
          vec3 metal=textureGrad(iron,tc,ax,ay).rgb;
          float polish=smoothstep(.041,.48,max(max(metal.r,metal.g),metal.b));
          float ridge=metal.g-textureGrad(iron,tc-vec2(.00124,.0053),ax,ay).g;
          float patina=.68+.26*c.r+.19*b.g;
          vec3 cover=metal*(vec3(.394,.402,.512)+source*.592)*patina;
          cover+=refl*(.29+.57*polish)*(.18+fresnel);
          cover+=ridge*(vec3(.244,.26,.298)+.5*source);
          cover+=light*(.015+polish*(.31*crests+.135*stream*shower+.063*c.r));
          pool=mix(cover,pool,smoothstep(.465,.48,r));
        }
        col=mix(col,pool,proximity*mask);
      }
    }
  }
  col*=texture2D(contactMap,(wp.xz+vec2(32.,36.))/64.).r;
  vec2 shadow=wp.xz-fox.xy;
  if(dot(shadow,shadow)<3.52){
    float dist=length(wp.xz-fox.zw);
    col+=vec3(.374,.143,.029)*exp(-3.94*dist)*(.79+.33*gritVal);
    col*=1.-.51*exp(-6.5*dot(shadow,shadow));
    for(int j=0;j<2;j++){
      vec2 toe=wp.xz-boots[j].xy;
      col*=1.-.84*exp(-46.*dot(toe,toe)-boots[j].z*18.);
    }
  }
  vec2 diff=wp.xz-catShadow.xy;
  float sideCat=dot(diff,vec2(catShadow.w,-catShadow.z));
  col*=1.-.76*exp(-9.*dot(diff,diff)-26.*sideCat*sideCat);
  if(dot(diff,diff)<.36){
    for(int j=0;j<4;j++){
      vec2 d=wp.xz-feet[j].xy;
      float side=dot(d,vec2(catShadow.w,-catShadow.z));
      float h=feet[j].z;
      col*=1.-(.87-9.*h)*exp(-(dot(d,d)+side*side)/(.0036+.04*h));
    }
  }
  gl_FragColor=vec4(mist(col,v),1.);
}
`
export const sky=`
varying vec3 wp;
uniform sampler2D grit;
uniform float clock,shower;
void main(){
  vec3 ray=normalize(wp-cameraPosition);
  float a=max(ray.y,0.);
  vec3 col=mix(vec3(.31,.17,.395),vec3(.028,.032,.116),smoothstep(.0,.82,a));
  col+=vec3(.006,.054,.14)*exp(-pow(abs(a-.31)*4.,2.));
  vec2 sky=ray.xz/(a+.245);
  vec2 uv=sky*vec2(.061,.114);
  float t=clock*.00093;
  float deck=.68*texture2D(grit,uv+vec2(t,0.)).b+.22*texture2D(grit,uv*2.92+vec2(t*1.9,.013)).b+.10*texture2D(grit,uv*7.61+vec2(t*5.4,.14)).g;
  float cloud=smoothstep(.36,.63,deck+.043*shower-.055);
  vec3 delta=ray-normalize(vec3(-.239,.748,-1.));
  float r=length(delta);
  float glow=exp(-5.8*r);
  col+=vec3(.196,.325,.596)*glow+vec3(.34,.343,.393)*exp(-29.*r);
  col+=vec3(.151,.141,.263)*cloud*(.39+glow);
  float edge=1.-smoothstep(.056,.059,r);
  float rock=texture2D(grit,delta.xy*.405).b+.33*texture2D(grit,delta.xy*1.74).g;
  float maria=.633+.234*smoothstep(.428,.751,rock);
  vec3 moon=vec3(1.,.963,.886)*(maria+.104*smoothstep(.044,.056,r));
  col=mix(col,moon,edge);
  vec3 haze=mix(vec3(.249,.137,.326),vec3(.059,.072,.183),smoothstep(.24,.84,a));
  col=mix(col,haze+glow*vec3(.31,.44,.696),cloud*.66);
  gl_FragColor=vec4(col,1.);
}
`
export const finalVert=`
varying vec2 st;
void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}
`
export const finalFrag=`
uniform sampler2D sceneMap;
uniform sampler2D bloom;
uniform float clock,smoothEdge;
uniform vec2 pixelSize;
varying vec2 st;
void main(){
  vec3 c=texture2D(sceneMap,st).rgb;
  if(smoothEdge>.5){
    vec2 a=pixelSize*.5,b=a*vec2(-1.,1.);
    vec3 m=(texture2D(sceneMap,st+a).rgb+texture2D(sceneMap,st-a).rgb+texture2D(sceneMap,st+b).rgb+texture2D(sceneMap,st-b).rgb)*.25;
    c=mix(c,m,.59*smoothstep(.036,.24,length(m-c)));
  }
  vec3 glow=texture2D(bloom,st).rgb;
  c+=glow*.63;
  c=(c-.206)*1.105+.188;
  c+=vec3(.004,.008,.032);
  vec2 e=(st-.5)*1.58;
  c*=1.-.26*dot(e,e);
  // Roll neon highlights off gently to preserve colour in the tubing and lit lettering.
  vec3 h=max(c-.81,vec3(0.));
  c-=h*h/(h+.265);
  float g=fract(52.982*fract(dot(gl_FragCoord.xy+fract(clock)*21.31,vec2(.06711056,.00583715))));
  gl_FragColor=vec4(c+(g-.5)*.021,1.);
}
`
export const bloomFrag=`
varying vec2 st;
uniform sampler2D inputMap;
uniform vec2 stepDir,pixelSize;
uniform float extract;
vec3 light(vec2 p){
  vec3 c=texture2D(inputMap,p).rgb;
  return c*smoothstep(.51,.936,max(max(c.r,c.g),c.b));
}
vec3 tap(float a){
  vec2 p=st+a*stepDir;
  vec3 result=texture2D(inputMap,p).rgb;
  if(extract>.5){
    // Cover each 4 × 4 block with four bilinear taps before the separable blur.
    vec2 q=pixelSize*vec2(1.,-1.);
    result=(light(p+pixelSize)+light(p-pixelSize)+light(p+q)+light(p-q))*.25;
  }
  return result;
}
void main(){
  vec3 c=tap(0.)*.227;
  c+=(tap(1.385)+tap(-1.385))*.316;
  c+=(tap(3.231)+tap(-3.231))*.0705;
  gl_FragColor=vec4(c,1.);
}
`

