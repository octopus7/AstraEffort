// Heights are packed in two bytes at 1/1024 m. Filtering comparisons at
// texel centres avoids inventing blockers between an eave and the ground.
uniform sampler2D CanopyShadow;
uniform float ShadowSize;
float sunHeight(vec2 sampleUV) {
    return dot(texture2D(CanopyShadow,sampleUV).rg, vec2(63.75,255.0/1024.0))-2.0;
}
float sunVisibility(vec2 at,float fragmentY) {
    if(any(lessThan(at,vec2(0.0))) || any(greaterThan(at,vec2(1.0)))) return 1.;
    vec2 cell=at*ShadowSize-0.5, base=floor(cell), part=fract(cell);
    vec2 texel=vec2(1./ShadowSize,0.);
    vec2 here=(base+0.5)/ShadowSize;
    vec4 blockers=vec4(sunHeight(here),sunHeight(here+texel.xy),
                       sunHeight(here+texel.yx),sunHeight(here+texel.xx));
    // Estimate receiver/blocker separation after interpolating neighbouring samples.
    vec4 gaps=clamp(blockers-fragmentY,0.,3.);
    float gap=mix(mix(gaps.x,gaps.y,part.x),mix(gaps.z,gaps.w,part.x),part.y);
    float radius=1.+smoothstep(0.25,2.8,gap)*1.65;
    vec2 unit=texel*radius;
    vec4 shadow=smoothstep(vec4(0.052),vec4(0.128),blockers-fragmentY);
    float center=mix(mix(shadow.x,shadow.y,part.x),mix(shadow.z,shadow.w,part.x),part.y);
    vec4 outer=vec4(sunHeight(at+vec2(-1.34,-0.41)*unit.x),
                    sunHeight(at+vec2(0.46,-1.37)*unit.x),
                    sunHeight(at+vec2(-0.67,1.22)*unit.x),
                    sunHeight(at+vec2(1.34,0.60)*unit.x));
    float surround=dot(smoothstep(vec4(0.067),vec4(0.152),outer-fragmentY),vec4(0.25));
    return 1.-mix(center,surround,0.54);
}
