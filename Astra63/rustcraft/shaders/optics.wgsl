// x is displacement, yz are its derivatives. Crossing waves avoid a single
// conveyor-belt direction; all chunks use continuous absolute coordinates.
fn swell(xz: vec2f, t: f32) -> vec3f {
    let a = vec2f(.63, .29);
    let b = vec2f(-.42, 1.14);
    let c = vec2f(1.46, -.72);
    let phase = vec3f(dot(xz,a),dot(xz,b),dot(xz,c))-t*vec3f(1.24,1.71,2.14);
    let amp = vec3f(.042,.023,.011);
    let grad = cos(phase)*amp;
    return vec3f(dot(sin(phase),amp),a*grad.x+b*grad.y+c*grad.z);
}

fn field(p: vec3f) -> vec4f {
    return textureSampleLevel(lights,bilinear,(p.xzy+vec3f(128.,128.,0.))/vec3f(256.,256.,96.),0.);
}

// Path through the liquid is truncated by the first opaque face or the
// underside of the free surface. Red light attenuates before blue-green.
fn submerged(uv: vec2f, color: vec3f, z: f32) -> vec3f {
    let eye = g.eye_time.xyz;
    let p = unproject(uv,z);
    let d = normalize(p-eye);
    let length_m = min(distance(p,eye)/g.tuning.y,60.);
    let clarity = exp(-length_m*vec3f(.189,.072,.049));
    let ambient = mix(vec3f(.052,.135,.226),vec3f(.87,.95,1.05),g.sun.w);
    let shell = field(eye);
    let skylight = shell.x*.75+.25;
    let source = max(0., dot(d,g.light.xyz));
    let fwd = pow(source,6.);
    let sea = mix(vec3f(.007,.078,.134),vec3f(.008,.231,.33),smoothstep(-.56,.64,d.y));
    let tint = ambient*sea*skylight;
    var body = color*clarity*vec3f(.82,1.0,1.04) + tint*(1.-clarity);
    let canopy = eye.xz-d.xz*length_m*.34;
    let window = noise(canopy*.39+g.eye_time.w*.23);
    let beams = smoothstep(.22,.93,window) * (1.-exp(-.16*length_m));
    body += vec3f(.041,.122,.135)*g.sun.w*skylight*beams*(.23+.77*fwd);
    body += (.37*fwd+.02)*tint;
    return body;
}
