#version 100
#ifdef GL_ES
precision highp float;
#endif
varying mediump vec4 paint;
varying mediump vec3 sunCoord;
varying mediump float grain;
varying mediump vec2 uv;
uniform sampler2D CanopyShadow;
float cover(vec2 offset) {
    float upper=texture2D(CanopyShadow,sunCoord.xy+offset/768.0).r;
    return smoothstep(0.009,0.023,upper-sunCoord.z);
}
void main() {
    float shadow=0.25*(cover(vec2(-1,-1))+cover(vec2(1,-1))+cover(vec2(-1,1))+cover(vec2(1,1)));
    if(any(lessThan(sunCoord.xy,vec2(0.0))) || any(greaterThan(sunCoord.xy,vec2(1.0)))) shadow=0.0;
    vec3 shade=paint.rgb*vec3(0.65,0.72,0.81)+vec3(0.022,0.025,0.03);
    vec3 color=mix(paint.rgb,shade,shadow);
    if (grain>0.5) {
        vec2 cell=floor(uv*29.0);
        float seed=fract(sin(dot(cell,vec2(53.7,131.3)))*4231.1);
        vec2 fleck=fract(uv*29.0)-vec2(0.27+0.38*seed,0.48);
        float grit=(1.0-smoothstep(0.13,0.24,length(fleck*vec2(0.8,1.3))))*smoothstep(0.48,0.85,seed);
        color*=1.0+0.020*sin(uv.x*13.2+sin(uv.y*21.8))*cos(uv.y*12.2)+grit*(seed-0.72)*0.24;
    }
    gl_FragColor=vec4(color,1);
}
