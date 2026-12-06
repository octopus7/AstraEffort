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
uniform sampler2D CanopyShadow;
uniform sampler2D _ScreenTexture;
float hash(vec2 p) {return fract(sin(dot(p,vec2(13.77,73.48)))*4191.73);}
float noise(vec2 p) {
    vec2 i=floor(p),t=fract(p); t=t*t*(3.0-2.0*t);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),t.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),t.x),t.y);
}
void main() {
    vec2 world=(sunCoord.xy-0.5)*32.0-vec2(0.64,-0.38)*0.006;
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
    slopes*=mix(0.52,1.,d);
    vec3 eye=normalize(Eye-vec3(world.x,0.006,world.y));
    vec3 normal=normalize(vec3(slopes.x,1.,slopes.y));
    float grazing=pow(1.-clamp(dot(eye,normal),0.,1.),2.6);
    vec2 bend=slopes*mix(0.002,0.047,d)*vec2(Viewport.y/max(Viewport.x,1.),1.);
    vec3 bed=texture2D(_ScreenTexture,clamp(screen+bend,0.001,0.999)).rgb;
    float netA=sin(p.x*11.4+p.y*6.3+4.0*curl-life*1.48);
    float netB=sin(p.y*16.3-p.x*6.0+2.7*curl+life*1.2);
    float caustic=smoothstep(0.73,0.96,1.-abs(netA+0.67*netB))*smoothstep(0.035,0.18,depth)*(1.-0.74*d);
    float shelter=smoothstep(0.008,0.12,texture2D(CanopyShadow,sunCoord.xy).r-sunCoord.z);
    bed+=vec3(0.13,0.14,0.075)*caustic*(1.-0.79*shelter);
    vec3 transmitted=bed*exp(-max(depth,0.)*vec3(3.58,1.62,1.63));
    vec3 color=transmitted+vec3(0.024,0.198,0.183)*(1.-exp(-depth*2.8))*(1.-0.35*shelter);
    vec3 reflected=texture2D(Reflection,clamp(vec2(screen.x,1.-screen.y)+slopes*vec2(0.12,0.20),0.002,0.998)).rgb;
    color=mix(color,reflected*vec3(0.81,0.94,0.92),0.08+0.46*grazing);
    float highlight=smoothstep(0.82,0.99,sin(phase))*smoothstep(0.52,0.89,curl+0.28*sin(crosswave));
    color+=vec3(0.11,0.145,0.13)*highlight*(0.2+0.8*d)*(1.-0.70*shelter);
    vec2 delta=world-StreamRock;
    float wake=length((delta-vec2(0.17,0.025))*vec2(0.76,1.02));
    float crest=0.5+0.5*cos(wake*68.-3.7*life+1.1*sin(delta.y*14.));
    float ripple=smoothstep(0.78,0.98,crest)*exp(-4.8*abs(wake-0.40))
        *smoothstep(-0.22,0.25,delta.x)*(0.63+0.37*sin(0.6*phase));
    color=mix(color,vec3(0.79,0.91,0.83),ripple*0.79);
    gl_FragColor=vec4(color,smoothstep(-0.008,0.028,depth));
}
