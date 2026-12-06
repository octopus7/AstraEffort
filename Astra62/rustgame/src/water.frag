#version 100
#ifdef GL_ES
precision highp float;
#endif
varying mediump vec4 paint;
varying mediump vec2 uv;
varying mediump float depth;
varying mediump vec3 sunCoord;
uniform float Seconds;
uniform vec2 Viewport;
uniform vec3 Eye;
uniform vec2 StreamRock;
uniform sampler2D Reflection;
// LOCAL_SUNLIGHT
uniform sampler2D _ScreenTexture;
float hash(vec2 p) {return fract(sin(dot(p,vec2(13.77,73.48)))*4191.73);}
float noise(vec2 p) {
    vec2 i=floor(p),t=fract(p); t=t*t*(3.0-2.0*t);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),t.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),t.x),t.y);
}
// A lens of reflected sky has tapered ends and a shallow transverse arc.
// Leave gaps and different lengths so parallel highlights do not read as hatching.
float skyThread(vec2 p) {
    vec2 cell=vec2(p.x/1.57,p.y/0.25);
    cell.x+=0.41*floor(cell.y);
    vec2 id=floor(cell), f=fract(cell);
    float seed=hash(id+2.7);
    float halfLength=0.12+0.34*hash(id+7.1);
    float t=(f.x-0.50)/halfLength;
    float cap=1.-smoothstep(0.65,1.,abs(t));
    float line=0.20+0.53*seed+(0.04+0.12*seed)*t*t+0.045*sin(t*3.7+seed*6.);
    float thick=0.023+0.027*hash(id-1.3);
    float stroke=1.-smoothstep(thick*0.30,thick+0.024,abs(f.y-line));
    return cap*stroke*smoothstep(0.39,0.78,seed);
}
void main() {
    // fragment colour is composed from the opaque bed, the mirrored scene
    // and narrow sky glints carried downstream past the emergent stones.
    float level=sunCoord.z*(255.0/28.0)-1.0;
    vec2 world=(sunCoord.xy-0.5)*32.0-vec2(0.64,-0.38)*level;
    vec2 screen=gl_FragCoord.xy/Viewport;
    vec2 p=uv;
    float life=Seconds, speed=paint.r;
    // Two advected fields exchange weight before their UV distortion grows.
    // This keeps neighbouring lanes from shearing apart over long runs.
    float clock=life*0.19;
    vec2 slide=vec2(speed*2.9,0.06*sin(p.x*0.31));
    vec2 q=p-slide*fract(clock);
    vec2 q2=p-slide*fract(clock+0.5);
    float fade=abs(fract(clock)*2.-1.);
    float curl=mix(noise(q*vec2(0.85,1.65)),noise(q2*vec2(0.85,1.65)),fade);
    float phase=p.x*7.2+p.y*9.7-2.3*life+curl*7.+0.64*sin(p.y*4.-p.x*0.8);
    float crosswave=p.y*17.9-p.x*2.85+life*1.75+curl*8.;
    float d=smoothstep(0.01,0.55,depth);
    vec2 slopes=vec2(cos(phase)*0.056+cos(crosswave)*0.032,cos(phase+0.7)*0.047-cos(crosswave)*0.082);
    float windPhase=life*1.43-world.x*0.90-world.y*0.39+0.43*sin(world.y*0.48+life*0.27);
    float breeze=pow(0.5+0.5*cos(windPhase),4.);
    slopes*=mix(0.52,1.,d)*(0.86+0.31*breeze);
    vec3 eye=normalize(Eye-vec3(world.x,level,world.y));
    vec3 normal=normalize(vec3(slopes.x+paint.b*0.72,1.,slopes.y));
    float grazing=pow(1.-clamp(dot(eye,normal),0.,1.),2.6);
    vec2 bend=slopes*mix(0.002,0.047,d)*vec2(Viewport.y/max(Viewport.x,1.),1.);
    vec3 bed=texture2D(_ScreenTexture,clamp(screen+bend,0.001,0.999)).rgb;
    float netA=sin(p.x*11.4+p.y*6.3+4.0*curl-life*1.48);
    float netB=sin(p.y*16.3-p.x*6.0+2.7*curl+life*1.2);
    float caustic=smoothstep(0.73,0.96,1.-abs(netA+0.67*netB))*smoothstep(0.035,0.18,depth)*(1.-0.74*d);
    float shelter=1.-sunVisibility(sunCoord.xy,level);
    bed+=vec3(0.13,0.14,0.075)*caustic*(1.-0.79*shelter);
    // A shallow sightline travels farther through the water to the same bed.
    // Keep the sun-warmed margin legible while the thalweg turns blue-green.
    float optical=max(depth,0.)*mix(1.0,1.88,smoothstep(0.17,0.76,1.-eye.y)*smoothstep(0.04,0.43,depth));
    vec3 transmitted=bed*exp(-optical*vec3(4.65,1.81,1.64));
    vec3 color=transmitted+vec3(0.012,0.212,0.206)*(1.-exp(-optical*3.0))*(1.-0.35*shelter);
    vec3 reflected=texture2D(Reflection,clamp(vec2(screen.x,1.-screen.y)+slopes*vec2(0.12,0.20),0.002,0.998)).rgb;
    color=mix(color,reflected*vec3(0.66,0.91,0.88),0.039+0.49*grazing);
    float highlight=smoothstep(0.82,0.99,sin(phase))*smoothstep(0.52,0.89,curl+0.28*sin(crosswave));
    color+=vec3(0.11,0.145,0.13)*highlight*(0.2+0.8*d)*(1.-0.70*shelter);
    float threads=mix(skyThread(q),skyThread(q2),fade);
    float longSky=mix(skyThread(q*vec2(0.46,0.74)+7.72),skyThread(q2*vec2(0.46,0.74)+7.72),fade);
    color=mix(color,vec3(0.72,0.92,0.85),(0.52*threads+0.69*longSky)*(0.20+0.43*d)*(1.-0.73*shelter));
    vec2 delta=world-StreamRock;
    vec2 current=normalize(vec2(1.,paint.g/0.58-0.5));
    float dx=dot(delta,current);
    float dz=dot(delta,vec2(-current.y,current.x));
    float shoulder=length(vec2((dx+0.02)/0.42,dz/0.30));
    float bow=exp(-22.*abs(shoulder-1.0))*(1.-smoothstep(-0.35,0.22,dx));
    float distanceDown=max(0.,dx);
    float flank=0.232+0.092*distanceDown+0.033*sin(dx*9.-life*2.1)+0.024*sin(dx*15.+life);
    float width=0.017+0.033*distanceDown;
    float strandDistance=(abs(dz)-flank)/width;
    float vein=exp(-strandDistance*strandDistance)*smoothstep(-0.11,0.24,dx)*(1.-smoothstep(0.91,2.07,dx));
    float lacing=noise(vec2(dx*15.-life*3.7,dz*30.));
    float bead=exp(-pow((abs(dz)-flank+0.075)/0.028,2.))*smoothstep(0.25,0.55,dx)*(1.-smoothstep(0.76,1.74,dx));
    float foam=bow*(0.4+0.6*lacing)+vein*smoothstep(0.18,0.74,lacing)+0.64*bead*smoothstep(0.53,0.76,lacing);
    color=mix(color,vec3(0.85,0.95,0.86),min(foam,1.)*0.86);
    // Braids accelerate over the lip and break into aerated pockets at the foot.
    float course=world.x+0.13*uv.y+0.071*sin(uv.y*4.8+0.6);
    float pool=min(abs(course+7.48),min(abs(course+8.53),abs(course+9.40)));
    float eddy=exp(-pool*pool*22.0)*(1.-smoothstep(0.58,1.02,abs(uv.y)));
    float filament=noise(vec2(p.x*3.7-life*2.9,p.y*15.+0.47*sin(p.x*9.-life*2.3)));
    float striation=noise(vec2(p.x*8.3-life*5.5,p.y*34.+1.35*filament));
    float spray=paint.b*(0.17+0.40*smoothstep(0.27,0.71,filament)+0.51*smoothstep(0.32,0.76,striation))
        +0.63*eddy*smoothstep(0.39,0.78,noise(p*vec2(14.,24.)-vec2(life*3.9,0.)));
    color=mix(color,vec3(0.79,0.91,0.86),clamp(spray*smoothstep(0.00,0.07,depth),0.,0.93));
    gl_FragColor=vec4(color,smoothstep(-0.008,0.028,depth));
}
