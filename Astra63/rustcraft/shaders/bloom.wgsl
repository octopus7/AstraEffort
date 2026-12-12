@group(1) @binding(0) var src: texture_2d<f32>;

// Average the jittered ray samples, preserving depth discontinuities. This
// runs before upscaling so the filter never touches the blocks or the HUD.
@fragment fn fs_denoise(v:Screen) -> @location(0) vec4f {
    let px = vec2i(v.clip.xy);
    let stop = vec2i(textureDimensions(src))-1;
    let depth = textureLoad(src,px,0).a;
    var light = vec4f(0.);
    for(var i=-2; i<=2; i++) {
        for(var j=-2; j<=2; j++) {
            let other = clamp(px+vec2i(i,j),vec2i(0),stop);
            let fog = textureLoad(src,other,0);
            let dz = (fog.a-depth)/(1.+depth*.05);
            let kernel = exp(-.29*f32(i*i+j*j));
            light += vec4f(fog.rgb,1.) * kernel/(1.+dz*dz*4.);
        }
    }
    return vec4f(light.rgb/light.w,depth);
}

fn tap(uv: vec2f) -> vec3f {
    return textureSampleLevel(src,bilinear,uv,0.).rgb;
}
fn bright(uv: vec2f) -> vec3f {
    let rgb = tap(uv);
    let peak = max(max(rgb.x,rgb.y),rgb.z);
    let threshold = mix(.60,1.08,g.sun.w);
    return rgb * smoothstep(threshold*.57,threshold*1.45,peak) * max(0.,1.-.57*threshold/max(.01,peak));
}
@fragment fn fs_bloom(v:Screen) -> @location(0) vec4f {
    let d = g.viewport.zw;
    let c = bright(v.uv+d)+bright(v.uv-d)+bright(v.uv+vec2f(-d.x,d.y))+bright(v.uv+vec2f(d.x,-d.y));
    return vec4f(c*.25,1.);
}
@fragment fn fs_reduce(v:Screen) -> @location(0) vec4f {
    let d = 1.34/vec2f(textureDimensions(src));
    let side = vec2f(d.x,-d.y);
    let a = tap(v.uv+d)+tap(v.uv-d)+tap(v.uv+side)+tap(v.uv-side);
    let b = tap(v.uv+vec2f(d.x,0.))+tap(v.uv-vec2f(d.x,0.))
          + tap(v.uv+vec2f(0.,d.y))+tap(v.uv-vec2f(0.,d.y));
    return vec4f((tap(v.uv)*4.+b*2.+a)/16.,1.);
}
