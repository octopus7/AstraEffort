// Transport sunlight from a periodic grid of surface normals to a reference
// plane beneath the waves. Folded triangles add their radiance, and the ratio
// of their areas before/after refraction determines the local concentration.
// A 4-pixel halo lets bilinear sampling cross the tile edge without a seam.
@group(1) @binding(5) var focused: texture_2d<f32>;
const PERIOD_M = 12.;
const CORE_PX = 512.;
const OUTER_PX = 520.;

struct Flux {
    @builtin(position) clip:vec4f,
    @location(0) source:vec2f,
}

fn crystalline_slope(xz:vec2f,t:f32) -> vec2f {
    let q = xz * (6.2831853 / PERIOD_M);
    // Integral wave numbers let the normal field wrap at exactly 12 metres.
    let a = vec2f(12.,3.);
    let b = vec2f(-6.,11.);
    let c = vec2f(-8.,-9.);
    let d = vec2f(3.,-15.);
    let phase = vec4f(dot(q,a),dot(q,b),dot(q,c),dot(q,d))
              - vec4f(1.51,1.88,1.43,2.02)*t;
    let slope = cos(phase)*vec4f(.00435,.00385,.00275,.00201);
    return a*slope.x+b*slope.y+c*slope.z+d*slope.w;
}

fn water_ray(tilt:vec2f) -> vec2f {
    let normal = normalize(vec3f(-tilt.x,1.,-tilt.y));
    let ray = refract(-g.light.xyz,normal,1./1.333);
    return ray.xz / max(.23,-ray.y);
}

@vertex fn vs_focus(@builtin(vertex_index) id:u32) -> Flux {
    let grid = vec2f(f32(id%161u),f32(id/161u)) - 16.;
    let source = grid * (PERIOD_M/128.);
    let tilt = crystalline_slope(source,g.eye_time.w)*min(g.tuning.x,1.3);
    let offset = 4.8 * (water_ray(tilt)-water_ray(vec2f(0.)));
    let projected = source + clamp(offset,vec2f(-1.34),vec2f(1.34));
    let ndc = (2.*projected/PERIOD_M-1.) * (CORE_PX/OUTER_PX) * vec2f(1.,-1.);
    return Flux(vec4f(ndc,0.,1.),source*(CORE_PX/PERIOD_M));
}

@fragment fn fs_focus(v:Flux) -> @location(0) vec4f {
    let dx = dpdx(v.source);
    let dz = dpdy(v.source);
    let energy = abs(dx.x*dz.y-dx.y*dz.x);
    return vec4f(min(energy,7.),0.,0.,0.);
}

fn focus_uv(xz:vec2f) -> vec2f {
    return (fract(xz/PERIOD_M)*CORE_PX+4.)/OUTER_PX;
}

fn caustic(p:vec3f) -> f32 {
    if g.sun.y<=.073 || g.tuning.x<=0. {return 0.;}
    let roof = cover_at(floor(p.xz));
    let top = select(g.environment.x,f32(roof&32767u)/256.,(roof&32768u)!=0u);
    let depth = clamp(top-p.y,0.,30.);
    let xz = p.xz - water_ray(vec2f(0.))*depth;
    let long_slope = swell(xz,g.eye_time.w).yz * min(g.tuning.x,1.29);
    let path = xz - (water_ray(long_slope)-water_ray(vec2f(0.)))*min(depth,8.);
    let uv = focus_uv(path);
    let o = vec2f(.70,.41)/OUTER_PX;
    let b = vec2f(-o.y,o.x);
    let sum = textureSampleLevel(focused,bilinear,uv+o,0.).r
            + textureSampleLevel(focused,bilinear,uv-o,0.).r
            + textureSampleLevel(focused,bilinear,uv+b,0.).r
            + textureSampleLevel(focused,bilinear,uv-b,0.).r;
    let focus = max(0.,sum*.25-1.);
    let strength = smoothstep(.073,.28,g.sun.y)*(1.-overcast());
    return (focus/(1.+.24*focus))*strength*(.24+.76*smoothstep(0.,2.4,depth));
}
