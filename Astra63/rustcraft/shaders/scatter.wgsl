// March short, jittered rays through the *same* sun visibility used by the
// terrain. Cost is bounded at a third of each screen dimension.
@group(2) @binding(0) var z_source: texture_depth_2d;

fn shaft_visibility(p: vec3f) -> f32 {
    let c = g.near_light * vec4f(p,1.);
    if max(abs(c.x),abs(c.y))<.995 {
        return textureSampleCompareLevel(near_map,shadow_sampler,project_uv(c),c.z-0.000025);
    }
    let f = g.far_light * vec4f(p,1.);
    if max(abs(f.x),abs(f.y))>=.996 { return 1.; }
    return textureSampleCompareLevel(far_map,shadow_sampler,project_uv(f),f.z-0.00009);
}
@fragment fn fs_scatter(v:Screen) -> @location(0) vec4f {
    let z = textureLoad(z_source,vec2i(v.uv*g.viewport.xy),0);
    let eye = g.eye_time.xyz;
    let point = unproject(v.uv,z);
    let ray = normalize(point-eye);
    let fraction=submerged_fraction(v.uv);
    let wet = fraction>.5;
    let reach = min(length(point-eye),select(88.,27.,wet));
    let facing = max(0.,dot(ray,g.light.xyz));
    let phase = .065 + .86*pow(facing,18.) + .43*pow(facing,3.);
    let jitter = fract(52.982 * fract(dot(v.clip.xy,vec2f(.06711056,.00583715))));
    let step_m = reach/28.;
    let water_slope = water_ray(vec2f(0.));
    var sum = vec3f(0.);
    var illuminated = 0.;
    for (var i = 0; i < 28; i++) {
        let distance_m = (f32(i)+jitter)*step_m;
        let p = eye + ray * distance_m;
        let field_value = field(p);
        let visible = shaft_visibility(p)*cloud_light_at(p);
        let extinction = exp(-distance_m * select(.009,.104,wet));
        var scatter = visible * extinction;
        if wet {
            if g.sun.y>.073 && g.tuning.x>0. {
                let uv = focus_uv(p.xz-water_slope*(g.environment.x-p.y));
                let flux = textureSampleLevel(focused,bilinear,uv,0.).r;
                scatter *= .18 + min(flux*flux*.78,3.1);
            }
        }
        illuminated += scatter;
        // Warm/cool local volumes are restrained so a glass-lined tunnel
        // remains readable even with several lights side by side.
        let flux = field_value.yz*field_value.yz;
        let hot = flux*flux;
        sum += (hot.x*vec3f(1.,.34,.069)+hot.y*vec3f(.043,.48,.75))*extinction;
    }
    let sunbeam = mix(vec3f(.074,.13,.29),sun_tint(),g.sun.w);
    let air = sunbeam * phase * (.00155 + .00295*dusk());
    let seawater = vec3f(.006,.023,.022)*g.sun.w*(.39+phase);
    let light = mix(air,seawater,fraction)*illuminated*(1.-overcast());
    var rgb=(sum*.012 + light)*step_m;
    if g.lens_axis.w>0. && !wet {
        rgb += lens_scatter(eye,ray,length(point-eye));
    }
    return vec4f(rgb,reach);
}
