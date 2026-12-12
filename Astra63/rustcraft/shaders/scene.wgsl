const FACES = array<vec3f,6>(
    vec3f(1.,0.,0.),vec3f(-1.,0.,0.),vec3f(0.,1.,0.),
    vec3f(0.,-1.,0.),vec3f(0.,0.,1.),vec3f(0.,0.,-1.)
);
const UVS = array<vec2f,4>(vec2f(0.,0.),vec2f(0.,1.),vec2f(1.,1.),vec2f(1.,0.));
struct Vertex {
    @location(0) pos: vec3f,
    @location(1) attr: u32,
    @location(2) extra: u32,
}
struct Varying {
    @builtin(position) clip: vec4f,
    @location(0) world: vec3f,
    @location(1) uv: vec2f,
    @location(2) @interpolate(flat) bits: u32,
    @location(3) ao: f32,
    @location(4) @interpolate(flat) extra: u32,
    @location(5) face_uv: vec2f,
}
fn material(bits: u32) -> u32 { return bits & 255u; }
fn face(bits: u32) -> u32 { return (bits >> 8u) & 7u; }
fn plant(bits: u32) -> bool { return (bits & (1u<<25u)) != 0u; }
fn layer(bits: u32) -> i32 { return i32(material(bits)*6u + face(bits)); }
fn vertex(v: Vertex, matrix: mat4x4<f32>) -> Varying {
    var uv = UVS[(v.attr >> 11u) & 3u];
    let face_uv=uv;
    let id = material(v.attr);
    let natural = id <= 8u || id == 15u || id == 25u;
    if natural && ((v.attr>>16u)&1u)==1u { uv.x = 1.-uv.x; }
    if natural && id != 1u && ((v.attr>>17u)&1u)==1u { uv.y = 1.-uv.y; }
    let ao = f32((v.attr >> 13u)&3u) / 3.;
    var p = v.pos;
    if plant(v.attr) {
        let t = g.eye_time.w;
        let wave = sin(t*1.57+dot(p.xz,vec2f(.61,.39))) + .39*sin(t*2.33+p.x*.87);
        let sway = wave*(1.-uv.y)*min(g.tuning.x,1.6);
        p.x += sway*.080;
        p.z += sway*.037;
    }
    return Varying(matrix * vec4f(p,1.),p,uv,v.attr,ao,v.extra,face_uv);
}
@vertex fn vs_near(v: Vertex) -> Varying { return vertex(v,g.near_light); }
@vertex fn vs_far(v: Vertex) -> Varying { return vertex(v,g.far_light); }
@vertex fn vs_lens(v: Vertex) -> Varying { return vertex(v,g.lens); }
@vertex fn vs_scene(v: Vertex) -> Varying { return vertex(v,g.vp); }
@vertex fn vs_mirror(v: Vertex) -> Varying { return vertex(v,g.mirrored_vp); }
@fragment fn fs_shadow(v: Varying) {
    let a = textureSample(tiles,point_sampler,v.uv,layer(v.bits)).a;
    if ((v.bits & (1u<<29u))!=0u) || (a < 0.47 && (v.bits & (1u<<26u))==0u) { discard; }
}

fn pcf(map: texture_depth_2d, c: vec4f, bias: f32) -> f32 {
    let uv = project_uv(c);
    let delta = vec2f(0.38,0.78)/2048.;
    let perp = vec2f(-delta.y,delta.x);
    return (textureSampleCompareLevel(map,shadow_sampler,uv+delta,c.z-bias)
           +textureSampleCompareLevel(map,shadow_sampler,uv-delta,c.z-bias)
           +textureSampleCompareLevel(map,shadow_sampler,uv+perp,c.z-bias)
           +textureSampleCompareLevel(map,shadow_sampler,uv-perp,c.z-bias))*.25;
}
fn shadow_at(p: vec3f) -> f32 {
    let c = g.near_light * vec4f(p,1.);
    let edge = max(abs(c.x),abs(c.y));
    if edge < 0.92 { return pcf(near_map,c,0.00004); }
    let f = g.far_light * vec4f(p,1.);
    let fade = smoothstep(.91,.999,max(abs(f.x),abs(f.y)));
    let far = mix(pcf(far_map,f,0.000115),1.,fade);
    if edge < .999 { return mix(pcf(near_map,c,0.00004),far,smoothstep(.92,.999,edge)); }
    return far;
}
fn lit(v: Varying, mirror: bool, below:bool) -> vec4f {
    var color = textureSample(tiles,point_sampler,v.uv,layer(v.bits));
    let moving = (v.bits & (1u<<26u))!=0u;
    if moving {
        let srgb = unpack4x8unorm(v.extra).zyx;
        color = vec4f(pow(srgb,vec3f(2.2)),1.);
    }
    let reflected_side = select(1.,-1.,below);
    if color.a < 0.45 || (mirror && (v.world.y-g.environment.x)*reflected_side < -.045) { discard; }
    let n = select(FACES[face(v.bits)],vec3f(0.,1.,0.),plant(v.bits));
    let p = v.world;
    var eye = g.eye_time.xyz;
    if mirror { eye.y = 2.*g.environment.x-eye.y; }
    let block = material(v.bits);
    let leaves = (v.bits & (1u<<24u)) != 0u;
    let foliage = plant(v.bits) || leaves;
    let l = field(p + n*select(.56,.0,plant(v.bits)||moving));
    let facing = dot(n,g.light.xyz);
    let visible = shadow_at(p+n*.049)*cloud_light_at(p);
    let key = select(max(facing,0.), .29 + .66*abs(facing),foliage);
    let direct = key*visible;
    let moon = vec3f(.128,.206,.43)*smoothstep(.035,.43,-g.sun.y);
    let solar = sun_tint()*mix(1.48,2.49,dusk())*smoothstep(-.045,.12,g.sun.y);
    let sun = (moon+solar)*(1.-.91*overcast());
    let day_ambient = mix(vec3f(.355,.505,.672),vec3f(.267,.296,.465),dusk());
    let ambient = mix(vec3f(.028,.055,.116),day_ambient,g.sun.w);
    let hemi = (.76+.21*n.y-.09*n.x) * (.105+.895*l.x);
    let bounce = vec3f(.142,.088,.044)*(.7-.62*n.y)*g.sun.w*l.x;
    let local = l.y*l.y*l.y*vec3f(3.45,1.24,.285) + l.z*l.z*l.z*vec3f(.116,1.29,1.79);
    var albedo = color.rgb * (.948 + .104 * f32((v.bits >> 16u)&255u)/255.);
    if block == 1u || block == 12u || block == 13u || block == 15u {
        let warmth = noise(p.xz*.093);
        albedo *= mix(vec3f(.72,.946,1.16),vec3f(1.2,1.06,.78),warmth);
    }
    let corners=unpack4x8unorm(v.extra);
    let sides=mix(corners.xw,corners.yz,v.face_uv.y);
    let smooth_ao=mix(sides.x,sides.y,v.face_uv.x);
    let shade = 1.-.34*select(smooth_ao,v.ao,plant(v.bits)||moving);
    var rgb = albedo*(ambient*hemi + bounce*(1.-overcast()) + sun*direct + local)*shade;
    if !mirror { rgb+=albedo*carried(p,n)*shade; }
    if g.weather.w>0. && !moving && n.y>.9 && exposed(p) {
        // A thin, interrupted layer on rain-facing surfaces. Keep wet slate
        // darker than puddles and exclude the undersides of porches.
        let wet = g.weather.w*smoothstep(.14,.71,noise(p.xz*1.83)+.13);
        let toward=normalize(eye-p);
        let graze=pow(1.-max(0.,toward.y),3.8);
        let spec=pow(max(0.,dot(reflect(-toward,n),g.light.xyz)),33.);
        let sheen=mix(vec3f(.021,.050,.110),vec3f(.24,.37,.50),g.sun.w);
        rgb=rgb*(1.-wet*.21)+wet*((sheen+local*.23)*(.072+.40*graze)+spec*sun*visible*.55);
    }
    if g.lens_axis.w>0. {
        let back = max(0.,dot(n,-g.lens_axis.xyz));
        rgb += albedo*beacon(p+n*.028)*(.34+3.2*back)*shade;
    }
    if foliage {
        let rim = pow(max(0.,dot(normalize(p-eye),g.light.xyz)),4.);
        rgb += albedo*sun*vec3f(1.,.93,.54)*(.04+.17*rim)*l.x;
    }
    if block == 23u || block == 24u {
        let energy = smoothstep(.1,.71,max(color.g,color.b));
        let emission = select(1.,.65,block==24u);
        rgb += color.rgb*energy*mix(3.1,1.04,g.sun.w)*emission;
    }
    if moving {
        rgb += albedo*vec3f(.69,.22,.07)*g.sun.w*l.w;
    }
    if block == 21u || block == 22u || block == 20u {
        let half_vec = normalize(normalize(eye-p)+g.light.xyz);
        let spec = pow(max(0.,dot(half_vec,n)),30.)*visible;
        rgb += (albedo+.04)*spec*sun*1.05;
    }
    if l.w > .03 {
        let floor_mix = smoothstep(.04,.51,l.w);
        let distance_fade = 1.-smoothstep(22.,67.,distance(p,eye));
        let grade = vec3f(.59,.86,.91);
        rgb *= mix(vec3f(1.),grade,floor_mix);
        if distance_fade > .01 && g.sun.w > .05 && l.x > .15 {
            let bands = caustic(p);
            let strength = floor_mix * distance_fade * g.sun.w * (.064+.936*visible) * l.x;
            rgb += (albedo*vec3f(.515,.92,1.12)+vec3f(.029,.106,.12))*bands*strength;
        }
    }
    if (v.bits & (1u<<27u))!=0u { rgb = color.rgb*2.8; }
    if (v.bits & (1u<<28u))!=0u { rgb = color.rgb; }
    if (v.bits & (1u<<30u))!=0u {
        let marine = (1.-g.sun.w)*(1.-smoothstep(.45,1.58,abs(p.y-g.environment.x)));
        rgb = mix(rgb,color.rgb*(.15+.85*g.sun.w),.75) + color.rgb*vec3f(.008,.42,.66)*marine;
    }
    if !mirror && !moving && g.selected.w > .5 {
        let cell = floor(p-select(n*.01,vec3f(0.),plant(v.bits)));
        if all(cell==g.selected.xyz) {
            let edge = min(v.uv,1.-v.uv);
            let stroke = 1.-smoothstep(.009,.017,min(edge.x,edge.y));
            rgb = mix(rgb*1.22,vec3f(1.25,1.12,.71),stroke*.86);
        }
    }
    return vec4f(atmosphere(rgb,p,eye),1.);
}
@fragment fn fs_scene(v: Varying) -> @location(0) vec4f { return lit(v,false,false); }
@fragment fn fs_mirror(v: Varying) -> @location(0) vec4f { return lit(v,true,false); }
@fragment fn fs_below(v: Varying) -> @location(0) vec4f { return lit(v,true,true); }
