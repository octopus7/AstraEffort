#version 100
#ifdef GL_ES
precision highp float;
#endif
varying mediump vec4 paint;
varying mediump vec3 sunCoord;
varying mediump float grain;
varying mediump float depth;
varying mediump vec2 uv;
uniform sampler2D CanopyShadow;
uniform float Reflecting;
float hash(vec2 p) {
    return fract(sin(dot(p,vec2(43.81,119.73)))*9273.9);
}
float patchNoise(vec2 p) {
    vec2 cell=floor(p), t=fract(p);
    t=t*t*(3.0-2.0*t);
    return mix(mix(hash(cell),hash(cell+vec2(1,0)),t.x),
               mix(hash(cell+vec2(0,1)),hash(cell+vec2(1,1)),t.x),t.y);
}
// All patterns are anchored in face coordinates (metres). The damp line is
// measured from the surrounding land rather than from the building origin.
vec3 buildingSurface(vec3 base,vec2 p,float h,float finish) {
    float broad=patchNoise(p*2.7);
    float broken=patchNoise(p*11.0+1.8*broad);
    float pores=patchNoise(p*48.0);
    vec3 color=base;
    if(finish<1.5) {
        float wash=0.59*broad+0.29*broken+0.12*pores;
        color*=0.89+0.22*wash;
        float thin=smoothstep(0.54,0.73,wash);
        color=mix(color,base*vec3(0.84,0.74,0.66),thin*0.40);
    } else if(finish<2.5) {
        float fiber=patchNoise(vec2(p.x*74.0+broad*3.4,p.y*3.5));
        float split=smoothstep(0.67,0.91,fiber)*smoothstep(0.33,0.68,broken);
        color*=0.82+0.19*broad+0.16*fiber-0.18*split;
    } else if(finish<3.5) {
        color*=0.80+0.23*broken+0.15*broad;
        color+=vec3(0.045,0.040,0.030)*smoothstep(0.73,0.90,pores);
    } else {
        color*=0.93+0.10*broad+0.05*broken;
    }
    float splashHeight=0.19+0.39*patchNoise(vec2(p.x*2.4,4.3))+0.16*broken;
    float stain=1.0-smoothstep(0.02,splashHeight+0.15,h+0.10*(pores-0.5));
    float mud=stain*(0.43+0.34*broken);
    return mix(color,color*vec3(0.63,0.52,0.43)+vec3(0.045,0.028,0.012),mud);
}
// Jitter and rotate each stone independently. The same deposit extends through
// the waterline, so the underwater pattern stays fixed when the current moves.
vec3 gravel(vec2 pos,vec3 sand,float coverage) {
    vec2 grid=pos*vec2(6.8,8.4);
    grid+=0.21*vec2(sin(pos.y*5.1+pos.x),cos(pos.x*4.4));
    vec2 cell=floor(grid), local=fract(grid);
    float best=2.0, tone=0.0, light=0.0;
    for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++) {
        vec2 offset=vec2(float(i),float(j));
        vec2 id=cell+offset;
        float seed=hash(id);
        vec2 d=local-offset-0.18-0.64*vec2(seed,hash(id+9.1));
        float turn=hash(id+1.2)*3.14;
        d=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*d;
        vec2 q=d*vec2(1.0,1.5+0.55*seed)/(0.27+0.34*hash(id+3.3));
        float radius=length(q);
        if(radius<best){best=radius;tone=seed;light=clamp(0.64-0.36*q.x+0.26*q.y,0.0,1.0);}
    }
    float island=0.70+0.22*sin(pos.x*2.2+sin(pos.y*3.2))+0.08*cos(pos.y*4.3);
    float edge=smoothstep(0.10,0.75,coverage)*island;
    vec3 stone=mix(vec3(0.59,0.46,0.38),vec3(0.91,0.80,0.61),tone)*(0.84+0.22*light);
    vec3 base=sand*(1.0-0.14*edge*(1.0-smoothstep(0.78,1.18,best)));
    return mix(base,stone,edge*(1.0-smoothstep(0.76,1.00,best)));
}
float cover(vec2 offset) {
    float upper=texture2D(CanopyShadow,sunCoord.xy+offset/768.0).r;
    return smoothstep(0.009,0.023,upper-sunCoord.z);
}
void main() {
    if(Reflecting>0.5 && sunCoord.z<1.006*28.0/255.0) discard;
    float shadow=0.25*(cover(vec2(-1,-1))+cover(vec2(1,-1))+cover(vec2(-1,1))+cover(vec2(1,1)));
    if(any(lessThan(sunCoord.xy,vec2(0.0))) || any(greaterThan(sunCoord.xy,vec2(1.0)))) shadow=0.0;
    vec3 shade=paint.rgb*vec3(0.65,0.72,0.81)+vec3(0.022,0.025,0.03);
    vec3 color=mix(paint.rgb,shade,shadow);
    if(grain< -0.5) color=buildingSurface(color,uv,depth,-grain);
    if (grain>0.5) {
        vec2 cell=floor(uv*29.0);
        float seed=fract(sin(dot(cell,vec2(53.7,131.3)))*4231.1);
        vec2 fleck=fract(uv*29.0)-vec2(0.27+0.38*seed,0.48);
        float grit=(1.0-smoothstep(0.13,0.24,length(fleck*vec2(0.8,1.3))))*smoothstep(0.48,0.85,seed);
        color*=1.0+0.020*sin(uv.x*13.2+sin(uv.y*21.8))*cos(uv.y*12.2)+grit*(seed-0.72)*0.24;
        if(grain>1.01) color=gravel(uv,color,grain-1.0)*(1.0-0.10*shadow);
        if(depth>0.01) {
            float h=sunCoord.z*255.0/28.0-1.0;
            float seam=h*25.0+1.4*sin(uv.x*2.1)+0.6*sin(uv.x*5.3+h*3.8);
            float bedding=smoothstep(0.47,0.96,sin(seam))*smoothstep(-0.2,0.8,cos(uv.x*3.2+h));
            color*=1.0+depth*(0.032*cos(uv.x*11.0+h*19.0)-0.12*bedding);
        }
    }
    gl_FragColor=vec4(color,1);
}
