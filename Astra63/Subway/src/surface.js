// All albedo maps use display values. Shading and haze are mixed in linear space.
export const vertex = /* glsl */ `
attribute vec4 surface;
varying vec3 p;
varying vec3 norm;
varying vec2 v;
varying vec4 mat;
uniform mat4 sunCamera;
varying vec3 sh;
void main(){
  p=position;
  norm=normal;
  v=uv;
  mat=surface;
  sh=(sunCamera*vec4(position,1.)).xyz*.5+.5;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
export const common = /* glsl */ `
float hash(vec2 p){
  vec3 p3=fract(p.xyx*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise2(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}
float square(float a){return a*a;}
`
export const fragment=common+/* glsl */ `
varying vec3 p,norm,sh;
varying vec4 mat;
varying vec2 v;
uniform vec3 sun;
uniform sampler2D asphalt,concrete,stone,paint,shop,drink,signs,shadow;
uniform float pixel;
const vec3 sunlight=vec3(1.,.651,.352);

float shadowAt(vec3 q,float alpha){
  if(q.x<.001||q.y<.001||q.x>.999||q.y>.999) return 1.;
  float a=hash(gl_FragCoord.xy)*6.283;
  vec2 rot=vec2(cos(a),sin(a));
  float s=0.;
  float bias=.00005+.00034*(1.-alpha);
  for(int i=0;i<12;i++){
    vec2 offset=rot*(.48+float(i)*.145);
    float d=textureLod(shadow,q.xy+pixel*offset,0.).r;
    s+=smoothstep(-.000052,.000052,d-q.z+bias);
    rot=mat2(-.7374,.6755,-.6755,-.7374)*rot;
  }
  return s/12.;
}
float seam(float x,float width){
  float a=min(.45,fwidth(x)*.61+.00001);
  return 1.-smoothstep(width-a,width+a,abs(fract(x+.5)-.5));
}
float grid(vec2 q,vec2 width){
  return max(seam(q.x,width.x),seam(q.y,width.y));
}
vec3 tiles(vec2 t,vec2 dim,vec3 base){
  vec2 coord=t/dim;
  float gr=grid(coord,.0024/dim);
  return base*(.897+.104*hash(floor(coord)))*(1.-.32*gr);
}
void main(){
  vec3 N=normalize(norm)*(gl_FrontFacing?1.:-1.);
  vec3 toCam=cameraPosition-p;
  float dist=length(toCam);
  vec3 V=toCam/max(.0001,dist);
  vec3 albedo=mat.rgb;
  vec3 emission=vec3(0.);
  vec3 s=abs(N);
  vec2 t=s.y>.68?p.xz:s.x>.68?p.zy:p.xy;
  int id=int(mat.w+.5);
  float metal=0.,gloss=.15;
  float relief=0.;
  float hemi=clamp(.54+.46*N.y,0.,1.);
  if(id==1){
    vec3 tex=texture2D(asphalt,t/1.89).rgb;
    vec3 alt=texture2D(asphalt,(t.yx+.54)*.34).rgb;
    albedo=(.59*tex+.23*alt+.18*vec3(.338,.303,.282))*vec3(1.19,1.17,1.13);
    albedo*=.812+.23*noise2(t*.73)+.098*noise2(t*5.7);
    float dirt=smoothstep(.782,.95,noise2(t*3.91)*.83+.17*noise2(t*19.2)+(alt.r-.31)*.45);
    albedo*=1.-.204*dirt;
    albedo*=1.-.43*max(seam(t.x/3.28,.001),seam(t.y/6.4-.261,.00087));
    float path=1.-smoothstep(.0,1.21,abs(abs(p.x)-4.9));
    albedo*=1.+.072*path;
    relief=tex.g*.0033;
    gloss=.158;
  }else if(id==2||id==7||id==17||id==18){
    vec3 tex=texture2D(concrete,t/(id==17?.78:3.01)).rgb;
    albedo*=tex*1.29;
    if(id==18){albedo=tiles(t,vec2(.455,.302),mix(mat.rgb,albedo,.19));gloss=.35;}
    if(id==17)albedo*=.87+.17*hash(vec2(floor(p.z/.637+.5),5.));
    relief=tex.g*.007;
  }else if(id==3){
    vec3 tex=texture2D(stone,t/1.06).rgb;
    albedo=tex*vec3(.99,.96,.93);
    relief=tex.g*.036;
    albedo*=.73+.25*smoothstep(.04,.29,abs(fract(p.z/.637+.5)-.5));
  }else if(id==4||id==13){
    vec3 tex=texture2D(paint,t/1.57).rgb;
    albedo*=tex*vec3(1.06,1.092,1.18);
    if(id==13){
      float phase=p.z*53.;
      float clear=1.-smoothstep(.9,3.,fwidth(phase));
      albedo*=.93+.07*sin(phase)*clear;
      N.z+=.37*cos(phase)*clear;
      N=normalize(N);
      albedo*=1.-.18*seam(p.z/3.2,.004);
    }
    if(id==4&&s.y<.5){
      float e=pow(abs(v.x-.5)*2.,20.);
      float rust=smoothstep(.52,.82,noise2(t*23.)+.19*e);
      albedo=mix(albedo,vec3(.324,.198,.123),rust*e*.92);
      albedo*=.78+.22*smoothstep(.1,.74,p.y);
    }
    relief=.006*tex.g;
    gloss=.31;
  }else if(id==5){
    vec2 t1=t/.06;
    vec2 r=fract(t1+.5)-.5;
    bool bars=abs(p.x)<5.43&&abs(p.x)>4.1;
    if(bars)r.x=0.;
    if((abs(p.x)>5.5&&abs(p.x)<5.9&&abs(fract(p.z/6.+.5)-.5)>.075)||(abs(p.x)>2.79&&abs(p.x)<3.23&&p.z>1.03&&p.z<2.17))r.y=0.;
    float radius=length(r),clear=1.-smoothstep(.12,.73,length(fwidth(t1)));
    float dotMask=(1.-smoothstep(.185,.251,radius))*clear;
    float slope=smoothstep(.115,.196,radius)*dotMask;
    N=normalize(N+vec3(r.x,0.,r.y)*slope*4.4);
    albedo=tiles(t+.027,vec2(.30),albedo);
    albedo*=.8+.224*texture2D(concrete,t).r+.122*dotMask;
    albedo*=1.-.33*(1.-smoothstep(.16,.315,length(r+vec2(.061,-.052))))*clear*(1.-dotMask);
    gloss=.33;
  }else if(id==6){
    vec3 tex=texture2D(concrete,t/1.54).rgb;
    albedo=tiles(t,vec2(.592,.75),albedo)*tex*1.28;
    float strip=smoothstep(6.07,6.09,abs(p.x))*(1.-smoothstep(6.398,6.422,abs(p.x)));
    albedo*=1.-.61*strip*seam(t.y/.049,.185);
    relief=tex.g*.005;
  }else if(id==8){
    albedo=texture2D(shop,v).rgb*mat.rgb;
    emission=albedo*albedo*.217;
  }else if(id==9){
    albedo=texture2D(drink,v).rgb;
    float display=1.-smoothstep(.52,.58,v.y);
    emission=albedo*albedo*(.14+display*.65);
    gloss=.36;
  }else if(id==10||id==11){
    albedo*=texture2D(signs,v).rgb;
    if(id==11){
      emission=albedo*albedo*(v.y<.138?1.59:.59);
      albedo*=.593;
    }
  }else if(id==12){
    metal=.79;gloss=.74;
    albedo*=texture2D(concrete,t*.54).g*.33+.76;
  }else if(id==14){
    albedo=tiles(t,vec2(.50),albedo);gloss=.38;
  }else if(id==15){
    albedo*=.77+.16*V.x;
    metal=.53;gloss=.94;
  }else if(id==16){
    emission=albedo*albedo*1.63;
  }else if(id==20){
    gloss=.44;
    albedo*=.94+.086*texture2D(concrete,t*1.55).g;
  }
  if(relief>0.){
    vec3 dx=dFdx(p),dy=dFdy(p);
    vec3 ux=cross(dy,N),uy=cross(N,dx);
    float det=dot(dx,ux);
    vec3 gf=sign(det)*(dFdx(relief)*ux+dFdy(relief)*uy);
    N=normalize(N-gf/max(.000001,abs(det)));
  }

  float ndl=max(0.,dot(N,sun));
  float lit=ndl>.0?shadowAt(sh,ndl):0.;
  float indoor=1.-smoothstep(-3.8,-.18,p.y);
  indoor*=1.-smoothstep(6.,6.55,abs(p.x));
  float cover=(1.-smoothstep(4.,7.4,abs(p.x)))*(1.-smoothstep(40.,44.,abs(p.z+2.)));
  float cap=1.-smoothstep(3.92,4.8,p.y);
  float sky=(1.-.56*cover*cap);
  float edge=smoothstep(1.55,6.54,abs(p.x));
  float base=1.-.25*exp(-max(0.,p.y)*2.95)*(1.-s.y)*cover;
  vec3 bounce=vec3(.158,.114,.076)*(1.-hemi*.66);
  vec3 amb=(mix(vec3(.111,.108,.104),vec3(.526,.561,.671),hemi)*sky+bounce)*base;
  amb+=vec3(.071,.037,.013)*max(0.,N.x)*edge;
  vec3 underGlow=vec3(.54,.51,.423)*(.42+.37*hemi+.12*cos(p.x*2.6));
  amb=mix(amb,underGlow,indoor);
  if(id==8)amb*=.99;
  if(id==18)amb+=vec3(.28,.24,.161)*(1.-indoor*.62);
  if(id==13)amb*=.82;
  vec3 H=normalize(V+sun);
  float halo=pow(1.-abs(dot(N,V)),4.);
  float power=mix(16.,142.,gloss);
  float spec=pow(max(.0,dot(H,N)),power)*gloss*(.21+metal*2.4);
  vec3 reflected=reflect(-V,N);
  float refl=.066+smoothstep(.08,.31,reflected.y)*.108+.48*exp(-abs(reflected.y-.09)*13.);
  if(id==12) {
    float line=abs(reflected.y-.52);
    refl+=.5*exp(-line*31.)+.31*exp(-abs(reflected.y+.165)*46.);
    albedo*=mix(.67,1.,smoothstep(-.27,.45,reflected.y));
  }
  float sunlightStrength=abs(p.x)>12.?.984:2.9;
  vec3 col=albedo*albedo*(amb+sunlight*sunlightStrength*ndl*lit)+emission;
  col+=vec3(1.,.916,.79)*refl*(metal*.57+halo*gloss*.155)*mix(.14,1.,sky);
  col+=sunlight*(spec+halo*.042)*lit*max(.0,sign(ndl));
  // Ground contact along edge stones, stair cladding, rails and post feet.
  if(N.y>.5&&p.y>-.08&&p.y<.04){
    vec2 cp=vec2(abs(p.x)-4.57,mod(p.z-1.66+3.2,6.4)-3.2);
    float d=length(max(abs(cp)-.231,0.));
    float wallDist=length(max(abs(vec2(abs(p.x)-3.01,p.z+3.6))-vec2(1.188,4.22),0.));
    float vending=length(max(abs(vec2(abs(p.x)-1.43,p.z+.31))-vec2(.558,.393),0.));
    float seat=length(max(abs(vec2(p.x,p.z+1.58))-vec2(.996,.57),0.));
    col*=1.-.49*exp(-min(d,min(vending,wallDist))*6.5);
    col*=1.-.27*exp(-seat*4.);
    col+=vec3(.028,.036,.054)*exp(-vending*2.55);
  }
  if(id==3)col*=.67+.46*smoothstep(.0,.61,abs(abs(p.x)-6.57));
  if(id==8){
    float rim=smoothstep(.82,1.,abs(fract(v.x*4.)-.5)*2.);
    col*=1.-.14*rim;
  }
  if(abs(p.x)>9.6&&abs(p.x)<9.99&&id==2){
    col*=.72+.28*smoothstep(-.9,.07,p.y);
    col*=1.-.28*seam(p.z/1.74,.003);
  }
  float viewSun=pow(max(.0,dot(-V,sun)),6.);
  float fog=1.-exp(-pow(max(.0,dist-4.)*.0106,1.65));
  vec3 mist=mix(vec3(.825,.707,.626),vec3(1.1,.681,.379),viewSun);
  col=mix(col,mist,fog*.98);
  float radiance=max(0.,dot(-V,sun));
  col+=sunlight*(viewSun*.043+pow(radiance,48.)*.095+pow(radiance,460.)*.152)*(1.-indoor)*smoothstep(2.,21.,dist);
  if(p.y>2.7&&p.y<4.96&&cover>.01){
    float crossBeam=abs(mod(p.z-1.66+3.2,6.4)-3.2);
    float column=length(vec2(abs(p.x)-4.57,crossBeam));
    col*=1.-cover*(.22*exp(-crossBeam*4.6)+.18*exp(-column*1.5)+.092*exp(-abs(p.x)*1.2));
  }
  // Soft shoulder preserves warm highlights.
  vec3 hi=max(col-.63,vec3(0.));
  col=(col-hi)+hi/(1.+hi*2.5);
  gl_FragColor=vec4(sqrt(max(vec3(.0),col)),1.);
}`
