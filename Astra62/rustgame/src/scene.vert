#version 100
attribute vec3 position;
attribute vec2 texcoord;
attribute vec4 color0;
attribute vec4 normal;
uniform mat4 Model;
uniform mat4 Projection;
uniform float Seconds;
varying mediump vec4 paint;
varying mediump vec2 uv;
varying mediump float depth;
varying mediump vec3 sunCoord;
varying mediump float grain;
varying mediump float turf;
void main() {
    vec3 p = position;
    float phase = Seconds*1.43 - p.x*0.90 - p.z*0.39 + 0.43*sin(p.z*0.48+Seconds*0.27);
    float gust = pow(0.5 + 0.5 * cos(phase), 4.0);
    float flutter = sin(Seconds*2.76 + p.z*1.65 + 0.53*sin(p.x*2.30));
    float sway = 0.10*flutter + gust*(0.81+0.17*sin(p.z*0.64+Seconds*0.33));
    p.xz += vec2(1.0, 0.40 + 0.12*sin(p.z*0.47+Seconds*0.29)) * sway * normal.w;
    p.y -= abs(sway) * normal.w * 0.15;
    paint = color0 / 255.0;
    paint.rgb += vec3(0.045,0.045,0.012) * gust * min(normal.w * 7.0,1.0);
    uv = texcoord;
    depth = normal.y;
    grain=normal.x;
    turf=(grain>=1.0 || (grain < -6.5 && grain > -7.5)) ? normal.z : 0.0;
    p.y+=(abs(grain)<0.01 ? normal.z : 0.0)*(0.007*sin(texcoord.x*4.7-Seconds*3.2+texcoord.y*2.1)
                  +0.003*sin(texcoord.x*8.0-Seconds*4.7));
    sunCoord = vec3((position.xz+vec2(0.64,-0.38)*position.y)/32.0+0.5,(position.y+1.0)*28.0/255.0);
    gl_Position = Projection * Model * vec4(p, 1.0);
}
