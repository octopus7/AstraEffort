@group(1) @binding(0) var image: texture_2d<f32>;
@group(1) @binding(1) var linearFilter: sampler;
@group(1) @binding(2) var zBuffer: texture_depth_multisampled_2d;
@group(1) @binding(3) var bloom: texture_2d<f32>;
@group(1) @binding(4) var caster: texture_depth_2d;

struct Screen { @builtin(position) clip:vec4f, @location(0) uv:vec2f }
@vertex fn fullscreen(@builtin(vertex_index) i:u32) -> Screen {
    let xy=vec2f(f32(i%2u)*4.-1.,f32(i/2u)*4.-1.);
    return Screen(vec4f(xy,0.,1.),xy*vec2f(.5,-.5)+.5);
}
fn sample_image(uv:vec2f)->vec3f {
    return textureSampleLevel(image,linearFilter,uv,0.).rgb;
}
fn diamond(uv:vec2f, offset:vec2f)->vec3f {
    let yx=offset*vec2f(1.,-1.);
    return sample_image(uv-offset)+sample_image(uv+offset)
        +sample_image(uv-yx)+sample_image(uv+yx);
}

// Integrate illuminated air up to the first visible surface. Shadow-map
// samples follow the actual view ray, including shadows from off-screen trees.
fn light_path(uv:vec2f)->f32 {
    let p=vec2i(uv*vec2f(textureDimensions(zBuffer)));
    let ndc=uv*vec2f(2.,-2.)+vec2f(-1.,1.);
    let start=cam.inv*vec4f(ndc,0.,1.);
    let slope=(start.xyz/start.w-cam.eye.xyz)/.055;
    let forward=max(0.,dot(normalize(slope),cam.key.xyz));
    let scatter=(.012+.117*pow(forward,7.))*(1.+cam.lunar.w*.84)
        *cam.key.w*(.19+.81*cam.solar.w);
    if scatter<.001 { return 0.; }
    let dist=min(depth_at(p),19.);
    let origin=(cam.light*vec4f(cam.eye.xyz,1.)).xyz;
    let step=(cam.light*vec4f(slope,0.)).xyz*(dist/16.);
    let resolution=vec2i(textureDimensions(caster));
    let jitter=fract(52.982*fract(dot(floor(vec2f(p)*.5),vec2f(.06711056,.00583715))));
    var amount=0.;
    for(var i=0;i<16;i++) {
        let d=f32(i)+.17+.66*jitter;
        let ray=origin+step*d;
        let coord=ray.xy*vec2f(.5,-.5)+.5;
        let texel=clamp(vec2i(coord*vec2f(resolution)),vec2i(0),resolution-1);
        let visibility=select(0.,1.,textureLoad(caster,texel,0)+.00034>ray.z);
        let edge=max(abs(ray.x),abs(ray.y));
        amount+=mix(visibility,.74,smoothstep(.865,.975,edge))*(1.-d*.022);
    }
    return amount*(dist/(16.*19.))*scatter;
}
@fragment fn extract(input:Screen)->@location(0) vec4f {
    let rgb=sample_image(input.uv);
    let peak=max(rgb.r,max(rgb.g,rgb.b));
    let lum=dot(rgb,vec3f(.25,.62,.13));
    let br=mix(lum,peak,.58);
    // A soft threshold keeps the faint fringe of glints without lighting the HUD.
    let knee=clamp(br-.68,0.,.48);
    let gain=max(knee*knee/(4.*.24),br-.92);
    return vec4f(rgb*(gain/max(.001,br)),light_path(input.uv));
}
@fragment fn downsample(input:Screen)->@location(0) vec4f {
    let t=1./vec2f(textureDimensions(image));
    return vec4f(sample_image(input.uv)*.25+diamond(input.uv,t)*.1875,1.);
}
@fragment fn upsample(input:Screen)->@location(0) vec4f {
    let uv=input.uv;
    let t=.86/vec2f(textureDimensions(image));
    let axes=sample_image(uv+vec2f(t.x,0.))+sample_image(uv-vec2f(t.x,0.))
        +sample_image(uv+vec2f(0.,t.y))+sample_image(uv-vec2f(0.,t.y));
    return vec4f((axes*2.+diamond(uv,t))*(.76/12.),1.);
}
fn depth_at(p:vec2i)->f32 {
    let dims=vec2i(textureDimensions(zBuffer));
    let raw=textureLoad(zBuffer,clamp(p,vec2i(0),dims-1),0);
    return .055/max(.000239,1.-raw*(1.-.055/230.));
}
fn slope(z:f32,p:vec2i,radius:f32,limit:f32)->f32 {
    let dz=z-depth_at(p);
    return dz*inverseSqrt(max(.000001,radius*radius+dz*dz))*(1.-smoothstep(limit*.45,limit,abs(dz)));
}
// Opposed horizon samples cancel a planar depth gradient on the meadow.
fn occlusion(p:vec2i,z:f32,actor:f32)->f32 {
    if z>48. {return 0.;}
    let scale=z*.932615/vec2f(textureDimensions(zBuffer)).y;
    let limit=mix(.74,.29,actor);
    let taps=array<vec2f,8>(
        vec2f(1.,0.),vec2f(0.,1.),vec2f(.707,.707),vec2f(.707,-.707),
        vec2f(.92,.39),vec2f(-.39,.92),vec2f(.92,-.39),vec2f(.39,.92));
    var occ=0.;
    for (var j=0u;j<8u;j++) {
        let extent=select(.056,.184,j>=4u)*mix(1.,.62,actor);
        let offset=vec2i(round(taps[j]*clamp(extent/scale,1.5,26.)));
        let r=scale*length(vec2f(offset));
        let plus=slope(z,p+offset,r,limit);
        let minus=slope(z,p-offset,r,limit);
        occ+=max(0.,plus+minus-.13);
    }
    return clamp(occ*.084,0.,.7)*(1.-smoothstep(23.,48.,z));
}
@fragment fn compose(input:Screen)->@location(0) vec4f {
    let p=vec2i(input.clip.xy);
    let base=textureLoad(image,p,0);
    let z=depth_at(p);
    let actor=smoothstep(.68,.98,base.a);
    let detail=1.-smoothstep(.26,1.82,max(0.,z-6.)*cam.fog.w);
    let ao=occlusion(p,z,actor)*min(1.,base.a*1.25)*detail;
    let light=textureSampleLevel(bloom,linearFilter,input.uv,0.).rgb;
    var color=base.rgb*(1.-ao*vec3f(.82,.81,.71));
    if actor>.01 {
        // Ink stays on the near side of depth breaks. Faint lines for folds,
        // stronger lines at the silhouette on bright skies and snow.
        let dx=max(1,i32(round(f32(textureDimensions(image).y)/960.)));
        let dy=vec2i(0,dx);
        let farthest=max(max(depth_at(p+dy),depth_at(p-dy)),max(depth_at(p+dy.yx),depth_at(p-dy.yx)));
        let edge=smoothstep(.015,.071,(farthest-z)/z);
        let ink=vec3f(.014,.026,.060)+vec3f(.003,.033,.091)*cam.zenith.w;
        color=mix(color,ink,edge*actor*.47*detail);
    }
    // Defocus distant scenery on the roster. Reject samples from the hero
    // to keep hair, ears and equipment clean against the blurred backdrop.
    if cam.preview.x>0. && z>cam.preview.x+.32 {
        let coc=smoothstep(.32,3.9,z-cam.preview.x);
        let dim=vec2f(textureDimensions(image));
        let span=dim.y*.008*coc;
        var sum=color;
        var count=1.;
        for (var i=0; i<18; i++){
            let fi=f32(i)+.5;
            let a=fi*2.399963;
            let offset=vec2f(cos(a),sin(a))*span*sqrt(fi/18.);
            if depth_at(p+vec2i(offset))>cam.preview.x+.27 {
                sum+=sample_image(input.uv+offset/dim);
                count+=1.;
            }
        }
        color=mix(color,(sum/count)*vec3f(.62,.73,.85)+vec3f(.015,.028,.044),coc);
    }
    color+=light*.235;
    let taps=1.12/vec2f(textureDimensions(bloom));
    let flip=taps*vec2f(1.,-1.);
    let uv=input.uv;
    let air=(textureSampleLevel(bloom,linearFilter,uv+taps,0.).a+
        textureSampleLevel(bloom,linearFilter,uv-taps,0.).a+
        textureSampleLevel(bloom,linearFilter,uv+flip,0.).a+
        textureSampleLevel(bloom,linearFilter,uv-flip,0.).a)*.25;
    let warm=mix(vec3f(1.,.88,.615),vec3f(1.,.502,.207),cam.lunar.w);
    let shafts=mix(vec3f(.29,.513,1.),warm,cam.solar.w);
    color+=shafts*air*mix(.96,.64,actor);
    let r=input.uv*2.-1.;
    color*=1.-.075*smoothstep(.46,1.77,dot(r,r));
    // Soft highlight roll-off. Preserve the authored midtones.
    let excess=max(color-.81,vec3f(0.));
    color=min(vec3f(.81),color)+.19*(1.-exp(-excess/.19));
    let gamma=pow(max(color,vec3f(0.)),vec3f(1./2.2));
    return vec4f(display(gamma),1.);
}
