#version 100
#ifdef GL_ES
precision highp float;
#endif
varying mediump vec4 paint;
varying mediump vec2 uv;
varying mediump float depth;
uniform float Seconds;

float hash(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*4375.5453); }
float noise(vec2 p) {
    vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}
void main() {
    float deep=smoothstep(0.0,0.40,depth);
    vec2 flow=vec2(uv.x-Seconds*0.57,uv.y);
    float warp=noise(flow*vec2(0.83,2.5));
    float reeds=noise(vec2(flow.x*3.2,flow.y*18.0+warp*6.8));
    float crest=sin(flow.y*58.0+warp*11.0+reeds*2.5+flow.x*2.6);
    float glint=smoothstep(0.86,0.99,crest)*smoothstep(0.54,0.81,reeds)*smoothstep(0.35,0.61,warp);
    float band=sin(flow.y*27.0+warp*7.0+flow.x*1.5);
    vec3 c=mix(vec3(0.43,0.77,0.63),vec3(0.12,0.52,0.49),deep);
    c=mix(c,vec3(0.18,0.43,0.41),paint.r*0.52);
    c+=vec3(0.09,0.12,0.08)*(warp-0.42)+0.014*band;
    float caustic=1.0-smoothstep(0.015,0.105,abs(reeds-0.55));
    c+=vec3(0.21,0.19,0.08)*caustic*(1.0-deep);
    c=mix(c,vec3(0.86,0.96,0.86),glint*0.89);
    gl_FragColor=vec4(c,clamp(0.11+0.61*deep+glint*0.35,0.1,0.92));
}
