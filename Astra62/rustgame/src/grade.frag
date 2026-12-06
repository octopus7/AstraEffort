#version 100
#ifdef GL_ES
precision highp float;
#endif
uniform sampler2D _ScreenTexture;
uniform sampler2D DaylightLut;
uniform float LutEdge;
varying highp vec2 frameUV;

void main() {
    vec3 p = texture2D(_ScreenTexture, frameUV).rgb * (LutEdge - 1.0);
    float slice = floor(p.b);
    vec2 size = vec2(LutEdge * LutEdge, LutEdge);
    vec2 a = (vec2(slice * LutEdge + p.r, p.g) + 0.5) / size;
    vec2 b = (vec2(min(slice + 1.0, LutEdge - 1.0) * LutEdge + p.r, p.g) + 0.5) / size;
    gl_FragColor = vec4(mix(texture2D(DaylightLut, a).rgb,
                            texture2D(DaylightLut, b).rgb, fract(p.b)), 1.0);
}
