@group(1) @binding(0) var complete: texture_2d<f32>;
@group(1) @binding(1) var complete_z: texture_depth_2d;
@group(1) @binding(2) var interface_image: texture_2d<f32>;
@group(1) @binding(3) var mist: texture_2d<f32>;
@group(1) @binding(4) var bloom_near: texture_2d<f32>;
@group(1) @binding(5) var bloom_mid: texture_2d<f32>;
@group(1) @binding(6) var bloom_far: texture_2d<f32>;

fn tent(tex: texture_2d<f32>, uv: vec2f) -> vec3f {
    let d = .85/vec2f(textureDimensions(tex));
    let side = vec2f(d.x,-d.y);
    let a = textureSampleLevel(tex,bilinear,uv+d,0.).rgb + textureSampleLevel(tex,bilinear,uv-d,0.).rgb;
    let b = textureSampleLevel(tex,bilinear,uv+side,0.).rgb + textureSampleLevel(tex,bilinear,uv-side,0.).rgb;
    return (a+b)*.25;
}

fn volumetric(uv: vec2f, z:f32) -> vec3f {
    let width = vec2f(textureDimensions(mist));
    let depth = min(length(unproject(uv,z)-g.eye_time.xyz),select(88.,27.,submerged_fraction(uv)>.5));
    let cell = floor(uv*width-.5);
    let f = uv*width-.5-cell;
    var sum = vec4f(0.);
    for (var i = 0; i < 4; i++) {
        let o = vec2f(f32(i%2),f32(i/2));
        let sample_uv = (cell+o+.5)/width;
        let v = textureSampleLevel(mist,bilinear,sample_uv,0.);
        let error = abs(depth-v.a);
        let kernel = mix(1.-f,f,o);
        let weight = (kernel.x*kernel.y+.022)/(1.+error*error*.42);
        sum += vec4f(v.rgb,1.) * weight;
    }
    return sum.rgb/(sum.a+.001);
}

// A few short-lived beads slide over the outer part of the image on
// emerging. Their refraction affects the world but never the HUD or menus.
fn bead(q:vec2f, life:f32, frequency:f32, seed:f32) -> vec4f {
    let t = 1.-life;
    let a = q*frequency + vec2f(seed+.06*t,seed*1.71-t*t*.68);
    let cell = floor(a);
    let id = hash21(cell+seed);
    if id < .41 {return vec4f(0.);}
    let size = hash21(cell+1.84);
    let offset = vec2f(hash21(cell+51.41),hash21(cell+14.33))-.5;
    let pos = fract(a)-.5-offset*.47;
    let radius = mix(.066,.197,size*size)*(.61+.39*life);
    var p = pos / vec2f(radius,radius*(1.14+size*t*.24));
    p.x *= 1.+.13*p.y;
    let rr = dot(p,p);
    if rr>=1. {return vec4f(0.);}
    let d = sqrt(rr);
    let edge = 1.-smoothstep(.68,1.,d);
    let glass = edge*smoothstep(0.,.5,life)*(.3+.7*life);
    let glint = exp(-41.*dot(p+vec2f(.25,.48),p+vec2f(.25,.48)));
    let rim = smoothstep(.47,.83,d)*max(.0,-p.y+.08);
    let bend = -p*radius/frequency*(.39+.74*d);
    return vec4f(bend,glint*.65+rim*.28,.052+.29*d*max(.0,p.y+.22))*glass;
}

// Blend across just the corner of an isolated depth stair. Horizontal and
// vertical silhouettes, drawn pixels on the same plane and text stay sharp.
fn scene_color(uv:vec2f,coord:vec2i,z:f32) -> vec3f {
    let end = vec2i(g.viewport.xy)-1;
    let L = textureLoad(complete_z,max(coord-vec2i(1,0),vec2i(0)),0);
    let R = textureLoad(complete_z,min(coord+vec2i(1,0),end),0);
    let T = textureLoad(complete_z,max(coord-vec2i(0,1),vec2i(0)),0);
    let B = textureLoad(complete_z,min(coord+vec2i(0,1),end),0);
    let contrast = abs(vec4f(L,R,T,B)-z);
    let jump = smoothstep(vec4f(.03),vec4f(.095),contrast/max(1.-z,.0001));
    let direction = jump.yw-jump.xz;
    let ramp = min(abs(direction.x),abs(direction.y));
    let target_uv = uv+direction*(ramp*.148)*g.viewport.zw;
    return textureSampleLevel(complete,bilinear,target_uv,0.).rgb;
}

// Local film where water meets the viewing surface. Work in units of screen
// height, measured along the projected surface normal. Both sides of the
// split (including their depth and fog) are seen through the same film.
fn meniscus(uv:vec2f) -> vec4f {
    if g.surface.w<=0. {return vec4f(0.);}
    let depth=waterline_depth(uv);
    let aspect=vec2f(g.viewport.x/g.viewport.y,1.);
    let plane=vec3f(g.surface.x,-1.,g.surface.y);
    let grad=vec2f(dot(plane,g.inv_vp[0].xyz),-dot(plane,g.inv_vp[1].xyz))
        *(2./g.inv_vp[3].w)/aspect;
    let scale=length(grad);
    if scale<.008 || abs(depth)>.045*scale {return vec4f(0.);}
    let normal=grad/scale;
    let span=dot((uv-.5)*aspect,vec2f(normal.y,-normal.x));
    let t=g.eye_time.w;
    let swell=sin(span*10.+t*1.77)*.0036+sin(span*23.-t*2.36)*.0017;
    let lift=.007*min(span*span,1.)+swell*min(1.3,g.tuning.x);
    let d=depth/scale+lift;
    let fade=smoothstep(.008,.025,scale);
    let edge=1.-smoothstep(.009,.031,abs(d));
    let curve=exp(-6950.*d*d);
    let shift=(lift*edge-d*.64*curve)*fade;
    let glint=exp(-172000.*(d+.003)*(d+.003))*(.56+.44*cos(span*19.-t*1.9));
    return vec4f(shift*normal/aspect,glint*fade,curve*fade);
}

@fragment fn fs_post(v: Screen) -> @location(0) vec4f {
    let rim = meniscus(v.uv);
    var uv = clamp(v.uv+rim.xy,vec2f(0.),vec2f(1.));
    let wet = submerged_fraction(uv);
    var lens = vec4f(0.);
    if g.display.w>0. && wet<1. {
        let p = (uv-.5)*vec2f(g.display.x/g.display.y,1.);
        let mask = smoothstep(.23,.54,length(p))*(1.-wet);
        lens = (bead(p,g.display.w,6.6,5.71)+bead(p,g.display.w,13.8,4.21)*.61)*mask;
        uv = clamp(uv+lens.xy,vec2f(0.),vec2f(1.));
    }
    if wet > 0. {
        let wave = vec2f(sin(uv.y*21.+g.eye_time.w*1.71),cos(uv.x*19.-g.eye_time.w*1.42));
        uv = clamp(uv + wave*.0014*wet,vec2f(0.),vec2f(1.));
    }
    let px = vec2i(min(uv*g.viewport.xy,g.viewport.xy-1.));
    let depth = textureLoad(complete_z,px,0);
    var c = scene_color(uv,px,depth);
    if wet > 0. {
        c = mix(c,submerged(uv,c,depth),wet);
    }
    let fog = volumetric(uv,depth);
    let glow = tent(bloom_near,uv)*.117+tent(bloom_mid,uv)*.157+tent(bloom_far,uv)*.211;
    c += fog*mix(g.tuning.w,1.,wet) + glow*mix(1.,.53,g.sun.w)*mix(1.,.27,wet);
    // A darker lip and discontinuous highlights follow the bent waterline.
    let brightness = .09+.91*g.sun.w*(1.-.6*overcast());
    c *= 1.-rim.w*.26;
    c += vec3f(.49,.83,.89)*brightness*(.29*rim.z+.063*(1.-abs(wet*2.-1.)));
    if lens.w>0. {
        c = c*(1.-lens.w)+vec3f(.73,.9,1.)*(.055+.8*g.sun.w)*lens.z;
    }
    let dimensions = vec2f(textureDimensions(interface_image));
    let scale = min(g.display.x/dimensions.x,g.display.y/dimensions.y);
    // These inverse anchors also drive mouse input in the Windows client.
    // The center strip of the HUD always stays under the crosshair.
    var pixel = (v.clip.xy-g.display.xy*.5)/scale+dimensions*.5;
    let layout_id = u32(g.display.z);
    let aspect_error = g.display.x*dimensions.y-g.display.y*dimensions.x;
    let margin = (g.display.xy/scale-dimensions)*.5;
    if layout_id==1u && aspect_error>0. {
        pixel.x -= margin.x;
    } else if layout_id==2u && aspect_error<0. {
        if pixel.y<128. {pixel.y=min(128.,pixel.y+margin.y);}
        if pixel.y>276. {pixel.y=max(276.,pixel.y-margin.y);}
    }
    var ui = textureLoad(interface_image,vec2i(clamp(pixel,vec2f(0.),dimensions-1.)),0);
    if any(pixel<vec2f(0.)) || any(pixel>=dimensions) {
        // Extend a menu's backing shade to the edges of ultrawide displays.
        ui = textureLoad(interface_image,vec2i(0),0);
    }
    let x = max(vec3f(0.),(c-.0035)*(1.055*g.environment.w));
    let film = clamp((x*(2.22*x+.13))/(x*(2.05*x+.87)+.188),vec3f(0.),vec3f(1.));
    let centered = v.uv - .5;
    let luma = dot(film,vec3f(.2126,.7152,.0722));
    let graded = mix(vec3f(luma),film,1.105);
    let rgb = max(vec3f(0.),graded)*(1.-.30*dot(centered,centered));
    return vec4f(rgb*(1.-ui.a) + ui.rgb,1.);
}
