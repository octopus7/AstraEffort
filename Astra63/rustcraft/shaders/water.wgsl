// Water is rendered after opaque terrain. Refracted radiance comes from the
// original color and Z, while the reflected world uses its own camera and clip.
@group(2) @binding(0) var scene: texture_2d<f32>;
@group(2) @binding(1) var scene_z: texture_depth_2d;
@group(2) @binding(2) var reflection: texture_2d<f32>;
@group(2) @binding(3) var reflected_below: texture_2d<f32>;

struct Surface {
    @builtin(position) clip: vec4f,
    @location(0) world: vec3f,
    @location(1) uv: vec2f,
    @location(2) @interpolate(flat) bits: u32,
    @location(3) shore: f32,
    @location(4) still: f32,
    @location(5) current: vec3f,
}

@vertex fn vs_water(v: Vertex) -> Surface {
    var p = v.pos;
    let shore = f32(v.extra & 1u);
    let top = f32((v.extra >> 1u) & 1u);
    let amt = top * (1.-shore*.42) * (1.-smoothstep(85.,157.,length(p.xz)));
    p.y += swell(p.xz,g.eye_time.w).x * amt * min(1.29,g.tuning.x);
    return Surface(g.vp * vec4f(p,1.),p,UVS[(v.attr>>11u)&3u],v.attr,shore,v.pos.y,unpack4x8snorm(v.extra).yzw);
}
fn ripple(q: vec2f, t: f32, lod: f32) -> vec2f {
    let warp = noise(q*.73+t*vec2f(.24,-.29));
    let a = q * vec2f(2.86,5.3) + t * vec2f(-.85,1.04) + warp;
    let b = q.yx * vec2f(2.08,3.22) + vec2f(.41,-.70)*t - warp;
    let chop = vec2f(noise(a),noise(b))-.5;
    let small = vec2f(noise(a*2.9+warp),noise(b*3.15-warp))-.5;
    let capillary = crystalline_slope(q,t);
    return (chop*.113+small*.053*lod*lod+capillary*.49)*(.21+.79*lod);
}

fn z_point(uv: vec2f) -> vec3f {
    let pixel = vec2i(clamp(uv*g.viewport.xy,vec2f(0.),g.viewport.xy-1.));
    let z = textureLoad(scene_z,pixel,0);
    return unproject(uv,z);
}

// Advect short streaks from the same shared corner velocities as the waves.
// Cross-fading two half cycles prevents the texture stretching indefinitely.
fn flecks(p:vec2f, flow:vec2f) -> f32 {
    let q=p*vec2f(4.15,4.31);
    let drift=flow*1.31;
    let stream=(noise(q-drift)+2.*noise(q)+noise(q+drift))*.25;
    let grain=noise(q*2.87+stream*.46);
    return smoothstep(.564,.791,stream*.73+grain*.27);
}

fn shore_foam(p:vec3f, margin:f32, tilt:vec2f, t:f32, lod:f32) -> f32 {
    if margin<.20 {return 0.;}
    let swell_strength=clamp(g.tuning.x+.39*g.weather.w,0.,1.52);
    let clock=t*min(swell_strength,1.);
    let crest=sin(1.67*clock + dot(p.xz,vec2f(.51,.37)) + .54*noise(p.xz));
    let drift=vec2f(-.34,.29)*clock;
    let patches=noise(p.xz*2.13+drift+tilt*2.6);
    let grain=noise(p.xz*13.92+tilt*6.-drift);
    let wash=swell_strength*(.142+.078*crest+.103*(patches-.5));
    let rim=margin-.953+wash+(.134*lod+.046)*(grain-.5);
    let fringe=smoothstep(-.079,.049,rim)*(.67+.30*patches);
    let lace=(1.-smoothstep(.023,.073,abs(rim+.13))) * smoothstep(.46,.73,grain);
    return clamp(fringe+lace*.67*lod,0.,1.)*min(.98,.41+.59*swell_strength);
}

// At night, movement in the sea excites points of blue-green light. The
// activity is driven by actual disturbances, with a weaker shoreline fringe.
fn living_sea(p:vec3f, t:f32, activity:f32, lod:f32) -> vec3f {
    if g.sun.w>.94 || activity<.0002 || abs(p.y-g.environment.x)>.48 { return vec3f(0.); }
    let night = 1.-smoothstep(.055,.94,g.sun.w);
    let drift = p.xz+vec2f(-.022,.037)*t;
    let warp = vec2f(noise(drift*1.54+vec2f(t*.18,0.)),noise(drift.yx*1.71-t*.22))-.5;
    let adrift = drift + warp*.24;
    let swarm = noise(adrift*2.07+noise(adrift*.48+vec2f(.0,t*.08)));
    let cell = adrift*12.3 + 1.19*vec2f(noise(adrift*5.3),noise(adrift.yx*5.2));
    let seed = hash21(floor(cell));
    let off = fract(cell)-.5+(vec2f(seed,hash21(floor(cell)+6.32))-.5)*.72;
    let mote = exp(-dot(off,off)*(49.+115.*seed)) * (.55+.45*cos(t*4.+seed*59.));
    let haze = noise(adrift*10.3+warp*2.);
    let color = mix(vec3f(.003,.163,.45),vec3f(.002,.83,.73),swarm);
    let shimmer = (swarm*swarm+.011)*(.15+.7*haze)+7.8*mote*lod*haze;
    return color*(activity*smoothstep(0.,.06,activity)*shimmer*night*(1.-.75*overcast()));
}

// Impacts are sampled from live water columns. Ripples, white water and the
// particle emitter therefore track user-built channels and disappearing falls.
fn cascade_at(p:vec3f,t:f32) -> vec3f {
    var slope=vec2f(0.);
    var foam=0.;
    if g.impacts[0].w>0. {
        for(var i=0; i<8; i++) {
            let hit=g.impacts[i];
            if hit.w<=0. {break;}
            let dx=p.xz-hit.xz;
            let sq=dot(dx,dx);
            let h=abs(p.y-hit.y);
            if sq>11.56 || h>.92 {continue;}
            let seed=hash21(hit.xz);
            let r=sqrt(sq);
            let outward=dx/max(r,.008);
            let envelope=hit.w*(1.-smoothstep(.08,.92,h))*(1.-smoothstep(.32,3.4,r));
            let chop=noise(p.xz*2.39+vec2f(-.35,.43)*t);
            let pulse=sin(11.7*r-9.7*t+seed*6.28+chop*2.49);
            let swirl=noise(p.xz*5.1+outward*pulse*.30+seed*3.4+vec2f(-.61,.93)*t);
            let crest=smoothstep(.71,1.,pulse)*smoothstep(.16,.77,swirl);
            slope+=outward*envelope*(pulse*.116+(swirl-.5)*.14);
            let core=1.-smoothstep(.18,1.06,r+(swirl-.5)*.43);
            foam=max(foam,envelope*max(core*(.61+swirl*.41),crest*.48));
        }
    }
    return vec3f(slope,clamp(foam,0.,1.));
}

// A vertical sheet has a downward flow, not the xz ripples of a pool.
// Use a continuous coordinate around block corners and across stacked faces.
fn waterfall(v: Surface, view: vec3f, uv: vec2f) -> vec3f {
    let p = v.world;
    let t = g.eye_time.w;
    let axis = p.x+p.z;
    let group = noise(vec2f(axis*1.72+.09*t,p.y*.33+t*1.03));
    let lane = noise(vec2f(axis*3.9+group*.59,p.y*.48+t*2.53));
    let strand = noise(vec2f(axis*11.+lane*.58,p.y*1.43+t*7.6));
    let fleck = noise(vec2f(axis*21.+group,p.y*5.15+t*24.3));
    let mist = smoothstep(.55,.96,strand*.59+lane*.41+fleck*.14);
    // The sloped inlet can have a small vertical velocity because the vector
    // is normalized with its lateral current. It feeds the same full sheet.
    let falling = v.current.z<-.01 || material(v.bits)==40u;
    let plane = FACES[face(v.bits)];
    let side = vec3f(plane.z,0.,-plane.x);
    let n = normalize(plane+side*((lane-.5)*.69+(strand-.5)*.37)+vec3f(0.,(group-.44)*.31,0.));
    // Break up the transmitted image along the flow. Don't drag a nearby
    // post or dry ledge over the sheet by sampling across its silhouette.
    let bend = vec2f((lane-.5)*.026+(strand-.5)*.011,(group-.5)*.019);
    let lookup = clamp(uv+bend,vec2f(.001),vec2f(.999));
    let back = z_point(lookup);
    let at = select(uv,lookup,dot(p-back,view)>.026);
    let under = textureSampleLevel(scene,bilinear,at,0.).rgb;
    let local = field(p+plane*.33);
    let sky = mix(vec3f(.064,.112,.218),vec3f(.54,.68,.79),g.sun.w)
        *(.18+.82*local.x)*(1.-.38*overcast());
    let visible = shadow_at(p+plane*.046)*cloud_light_at(p);
    let sun = sun_tint()*g.sun.w*visible*(1.-overcast());
    let lamp = vec3f(2.65,1.08,.29)*pow(local.y,3.)+vec3f(.19,1.15,1.83)*pow(local.z,3.);
    var light = lamp + carried(p,n)*.79;
    if g.lens_axis.w>0. {light += beacon(p+plane*.028)*.79;}
    let foam = max(mist,cascade_at(p,t).z);
    let water = mix(vec3f(.014,.185,.29),vec3f(.097,.43,.53),lane);
    let scatter = mix(water,vec3f(.69,.91,.96),foam);
    let shade = sky+sun*(.13+.67*abs(dot(n,g.light.xyz)));
    let glint = pow(max(0.,dot(reflect(-view,n),g.light.xyz)),42.);
    let thin = mix(vec3f(.22,.46,.63),vec3f(.54,.72,.84),group);
    let glass = under*thin+water*shade*.49;
    let reflected = light*(.082+.32*foam+.08*strand) + sun*glint*.77;
    let column = mix(under*thin,scatter*shade,.54+.41*foam);
    let result = select(glass,column,falling)+reflected;
    return atmosphere(result,p,g.eye_time.xyz);
}
// Pools higher/lower than the sea cannot share its mirrored camera. March a
// short reflected ray against the opaque depth buffer, fading smoothly to
// local skylight at the image border or when an object is off screen.
fn pool_reflection(p:vec3f, ray:vec3f, light:vec4f) -> vec3f {
    let tint = mix(horizon(ray)*.56,vec3f(.056,.21,.43)*g.sun.w,max(0.,ray.y));
    let background = tint*max(.025,light.x*light.x)
        + vec3f(.17,.061,.018)*light.y + vec3f(.021,.117,.138)*light.z;
    var path = .065;
    for (var i=0;i<19;i++) {
        let stride = .088 + .274*path;
        path += stride;
        let probe = p + vec3f(0.,.046,0.) + ray*path;
        let clip = g.vp*vec4f(probe,1.);
        if clip.w<=.05 { break; }
        let uv = project_uv(clip);
        let margin = min(uv,1.-uv);
        if min(margin.x,margin.y) < .001 { break; }
        let hit = z_point(uv);
        let diff = length(probe-g.eye_time.xyz)-length(hit-g.eye_time.xyz);
        if diff > 0. && diff < stride*1.75 && hit.y > p.y-.025 {
            let edge = smoothstep(.006,.093,min(margin.x,margin.y));
            return mix(background,textureSampleLevel(scene,bilinear,uv,0.).rgb,.86*edge);
        }
    }
    return background;
}
fn mirror_color(reflection_tex:texture_2d<f32>,mirror_uv:vec2f,lod:f32) -> vec3f {
    let mirror = textureSampleLevel(reflection_tex,bilinear,mirror_uv,0.).rgb;
    // Prefilter the half-resolution mirror at long grazing angles to reduce
    // single-pixel lamp flicker when distant normals cross a bright detail.
    let spread = (1.55-lod*1.3)/vec2f(textureDimensions(reflection_tex));
    let m1 = textureSampleLevel(reflection_tex,bilinear,mirror_uv+spread,0.).rgb;
    let m2 = textureSampleLevel(reflection_tex,bilinear,mirror_uv-spread,0.).rgb;
    let m3 = textureSampleLevel(reflection_tex,bilinear,mirror_uv+vec2f(-spread.x,spread.y),0.).rgb;
    let m4 = textureSampleLevel(reflection_tex,bilinear,mirror_uv+vec2f(spread.x,-spread.y),0.).rgb;
    return mix(mirror,(m1+m2+m3+m4)*.25,.67-.39*lod);
}

@fragment fn fs_water(v: Surface) -> @location(0) vec4f {
    let p = v.world;
    let uv = v.clip.xy * g.viewport.zw;
    let t = g.eye_time.w;
    let eye = g.eye_time.xyz;
    let view = normalize(eye-p);
    if face(v.bits) != 2u {
        return vec4f(waterfall(v,view,uv),1.);
    }
    let dist = distance(eye,p);
    let lod = 1.-smoothstep(5.,60.,dist);
    let current = v.current.xy;
    // Two phases fade into one another, keeping the flow attached to the
    // local slope even when the current varies from one cell to the next.
    let phase = fract(t*.56);
    let other = fract(phase+.5);
    var fine = ripple(p.xz - current*phase*2.1, t, lod);
    if dot(current,current) > .001 {
        fine = mix(fine,ripple(p.xz-current*other*2.1,t,lod),abs(phase*2.-1.));
    }
    var tilt = swell(p.xz,t).yz*g.tuning.x + fine*max(g.tuning.x,length(current));
    let rain = raindrop(p);
    let impact = cascade_at(p,t);
    tilt+=rain.xy+impact.xy;
    var wake = 0.;
    var trail = 0.;
    if g.waves[0].w>=0. {
        for (var i=0;i<8;i++) {
            let ring = g.waves[i];
            if ring.w<0. { break; }
            if abs(ring.y-p.y)>.99 { continue; }
            let radial = p.xz-ring.xz;
            let r = length(radial);
            let turbulence = noise(p.xz*2.7-t*.35);
            let x = r-ring.w*2.73+(turbulence-.5)*(.085+.20*ring.w);
            let envelope = exp(-x*x*3.3)*(1.-smoothstep(.02,1.65,ring.w));
            tilt += radial/max(r,.001)*sin(x*14.)*envelope*.21;
            wake = max(wake,envelope*smoothstep(.82,.99,cos(x*14.)));
            trail = max(trail,envelope*(.59+.41*cos(x*12.9+2.1*turbulence)));
        }
    }
    let n = normalize(vec3f(-tilt.x,1.,-tilt.y));
    let level = v.still;
    let bottom = z_point(uv);
    let path = clamp(length(bottom-p),0.,50.);
    let bend = tilt*vec2f(.11,.18)*smoothstep(0.,2.,path);
    // Never pull an above-water foreground texel across an object's silhouette.
    var refract_uv = clamp(uv+bend,vec2f(.001),vec2f(.999));
    let sample_point = z_point(refract_uv);
    if distance(sample_point,eye) < dist+.03 || sample_point.y > level+.07 {
        refract_uv = uv;
    }
    let through = textureSampleLevel(scene,bilinear,refract_uv,0.).rgb;

    let light = field(p+vec3f(0.,.29,0.));
    let sunlit = shadow_at(p+vec3f(0.,.07,0.))*cloud_light_at(p);
    let incidence = clamp(dot(view,n),0.,1.);
    let mirror_uv = clamp(uv+tilt*vec2f(.13,.35)*(.55+.45*lod),vec2f(.001),vec2f(.999));
    let inside_water = submerged_fraction(uv) > .5;
    var mirror:vec3f;
    if inside_water {
        mirror = mirror_color(reflected_below, mirror_uv, lod);
    } else {
        mirror = mirror_color(reflection, mirror_uv, lod);
    }
    let reflected_ray = reflect(-view,n);
    if abs(level-g.environment.x) > .45 {
        mirror = pool_reflection(p,reflected_ray,light);
    }
    if inside_water {
        // From inside the water the world above is visible only in Snell's
        // window. Outside that cone our mirror sees the submerged landscape.
        let ray = refract(-view,-n,1.333);
        let outgoing = clamp(dot(-view,n),0.,1.);
        let aperture = smoothstep(.652,.717,outgoing);
        let lens = g.vp*vec4f(p+ray*19.,1.);
        // A single refracted image avoids duplicating the sun and skylines.
        // Use the sky itself for off-screen rays instead of stretching a pixel.
        let coord = project_uv(lens);
        let margin = min(coord,1.-coord);
        var surface = vec3f(0.);
        if aperture>0. {
            let edge = smoothstep(.003,.055,min(margin.x,margin.y)) * step(.01,lens.w);
            if edge>0. { surface = textureSampleLevel(scene,bilinear,coord,0.).rgb; }
            if edge<1. { surface = mix(sky(ray),surface,edge); }
        }
        let inside = mirror*vec3f(.42,.8,.89)+vec3f(.002,.053,.074)*(.2+.8*g.sun.w);
        let beam = pow(max(0.,dot(ray,g.light.xyz)),22.)*.38;
        let glow = living_sea(p,t,max(trail,impact.z)*.67,lod);
        return vec4f(mix(inside,surface+beam*sun_tint()*g.sun.w,aperture)+glow,1.);
    }

    let cover = mix(.33,1.,sunlit);
    let ambient = mix(vec3f(.046,.10,.21),vec3f(.89,1.,1.08),g.sun.w);
    let deep = vec3f(.008,.144,.205);
    let shallow = vec3f(.016,.46,.39);
    let optical = min(path/g.tuning.y,35.);
    let scatter = mix(shallow,deep,smoothstep(.0,16.,optical))*ambient*cover;
    let elevated = smoothstep(.25,1.,abs(level-g.environment.x));
    let transmittance = exp(-optical*vec3f(.30,.138,.103)*(1.+elevated*.93));
    let body = through*transmittance*mix(vec3f(1.),vec3f(.65,.91,.98),elevated) + scatter*(1.-transmittance);
    let fresnel = .076+.812*pow(1.-incidence,3.82);
    var rgb = mix(body,mirror,fresnel);
    // Direct highlight rides on the perturbed reflection instead of a screen streak.
    let shine = max(0.,dot(reflected_ray,g.light.xyz));
    let glint = (pow(shine,540.)*3.7+pow(shine,81.)*.17)*sunlit*(1.-overcast());
    rgb += glint*mix(vec3f(.23,.37,.61),sun_tint(),g.sun.w);
    if g.lens_axis.w>0. {
        let response = max(0.,dot(reflected_ray,-g.lens_axis.xyz));
        rgb += beacon(p)*(.14+3.1*pow(response,41.));
    }
    rgb += vec3f(2.1,.84,.17)*pow(light.y,3.)*.38 + vec3f(.12,.91,1.)*pow(light.z,3.)*.51;
    rgb += carried(p,n)*vec3f(.045,.095,.117);
    let edge = max(max(v.shore,1.-smoothstep(.0,.68,path)),abs(v.current.z)*.83);
    var strand = shore_foam(p,edge,tilt,t,lod);
    let speed=length(current);
    if speed>.045 && lod>0. {
        let a=flecks(p.xz-current*phase*2.1,current);
        let b=flecks(p.xz-current*other*2.1,current);
        let drift=mix(a,b,abs(phase*2.-1.));
        strand=max(strand,drift*.69*lod*smoothstep(.045,.86,speed));
        let veil=vec3f(.053,.406,.472)*ambient*(.62+.4*sunlit);
        rgb=mix(rgb,veil,.22*elevated*speed);
    }
    let foam = max(impact.z,max(max(wake,rain.z*.69)*.54,strand));
    rgb = mix(rgb,vec3f(.71,.914,.94)*ambient*(.57+.43*sunlit),foam);
    let motion = max(trail*1.22,max(impact.z*.69,strand*.118*min(1.,g.tuning.x)));
    rgb += living_sea(p,t,motion,lod);
    if g.selected.w > .5 && all(floor(vec3f(p.x,level-.01,p.z))==g.selected.xyz) {
        let border = min(v.uv,1.-v.uv);
        rgb = mix(rgb,vec3f(.83,1.,1.15),1.-smoothstep(.012,.031,min(border.x,border.y)));
    }
    return vec4f(atmosphere(rgb,p,eye),1.);
}
