// Coverage-aware supersampling, screen-space occlusion and final colour.
struct Fullscreen {
    @builtin(position) p:vec4f, @location(0) uv:vec2f,
}
@vertex fn screen(@builtin(vertex_index)i:u32)->Fullscreen{
    let xy=vec2f(f32((i<<1u)&2u),f32(i&2u));
    return Fullscreen(vec4f(xy*vec2f(2,-2)+vec2f(-1,1),0,1),xy);
}

// A close inspection can fill a complete viewport. Constrain supersampling
// and the occlusion kernel to that light's own rectangle at all zoom levels.
var<private> raster:vec4f;
fn colour_at(uv:vec2f)->vec4f {
    var point=uv;
    if(f.grid.z>0.) {
        point=clamp(point,(raster.xy+0.5)/f.screen.xy,(raster.zw-0.5)/f.screen.xy);
    }
    return textureSampleLevel(beauty,linear_filter,point,0.);
}
fn depth_at(p:vec2f)->f32{
    return textureLoad(zmap,clamp(vec2i(p),vec2i(raster.xy),vec2i(raster.zw)-1),0);
}
// Opposite samples cancel the slope of the receiving plane.
fn occlusion(p:vec2f,z:f32)->f32{
    if(z>=1.){return 0.;}
    let frame_height=select(f.screen.y,f.grid.w*f.controls.x,f.grid.z>0.);
    let radius=frame_height*0.013;
    var sum=0.;
    for(var i=0;i<10;i++){
        let a=2.39996*f32(i);
        let r=1.0+radius*pow((f32(i)+0.5)*0.1,1.87);
        let offset=round(r*vec2f(cos(a),sin(a)));
        let gap=vec2f(z-depth_at(p+offset),z-depth_at(p-offset));
        let peak=clamp(gap*frame_height/(1.25+r),vec2f(-1.),vec2f(1.));
        let mask=1.-smoothstep(vec2f(0.006),vec2f(0.038),abs(gap));
        sum+=max(0.,dot(peak,mask)-0.028);
    }
    return min(0.38,sum*0.054);
}
@fragment fn develop(h:Fullscreen)->@location(0) vec4f{
    let uv=h.uv;
    // Avoid flooring an interpolated UV exactly on a depth-texel boundary.
    // Viewport position is always a half-integer in output pixels.
    let pixel=floor(h.p.xy*f.controls.x)+0.5;
    let slot=tile_at(h.p.xy);
    raster=vec4f(0.,0.,f.screen.xy);
    var paper_uv=uv;
    var glow_gain=f.controls.y;
    if(f.grid.z>0.) {
        glow_gain=0.;
        if(slot<4u){
            paper_uv=(h.p.xy-tile_origin(slot))/f.grid.zw;
            let origin=tile_origin(slot);
            raster=round(vec4f(origin,origin+f.grid.zw)*f.controls.x);
            glow_gain=f.glow[slot];
        }
    }
    let mode=i32(f.screen.z);
    var s=colour_at(uv);
    // Four bilinear taps at the supersample spacing approximate a compact
    // tent. Avoid shimmering between alternate sub-pixel stems at a distance.
    if(f.controls.x>3.5){
        // Four disjoint 2x2 bilinear footprints cover all sixteen samples
        // exactly once. Include the diagnostic passes in the box filter.
        let step=vec2f(1.)/f.screen.xy;
        let cross=vec2f(-step.x,step.y);
        s=(colour_at(uv+step)+colour_at(uv-step)
          +colour_at(uv+cross)+colour_at(uv-cross))*0.25;
    }else if(f.controls.x>1.5 && mode!=1 && mode!=3){
        let step=vec2f(0.81)/f.screen.xy;
        let cross=vec2f(-step.x,step.y);
        let spread=colour_at(uv+step)
                  +colour_at(uv-step)
                  +colour_at(uv+cross)
                  +colour_at(uv-cross);
        s=mix(s,spread*0.25,0.82);
    }
    // The margin of the captioned view is empty even at large zoom.
    if(f.grid.z>0. && slot==4u){s=vec4f(1.,1.,1.,0.);}
    // The infinite-paper illusion relies on keeping the receiver and the
    // space outside it identical. Restrict depth-based shading to mesh pixels.
    let occ=occlusion(pixel,depth_at(pixel))*s.a;
    let cutout=f.screen.w<0.;
    var c=s.rgb;
    if(cutout){
        // Filter premultiplied colour and coverage together. Convert only
        // here to the unassociated RGB expected by PNG and image editors.
        if(s.a<0.5/255.){return vec4f(0.);}
        c/=s.a;
    }else{
        c-=(1.-s.a)*(1.-studio_paper(paper_uv,illumination(slot)));
    }
    if(mode==0||mode==2||mode==5){
        c*=1.-vec3f(0.84,0.75,0.60)*occ;
    }
    if(mode==6){c=vec3f(1.-occ*2.4);}
    if(glow_gain>0.){
        let glow=halo(uv,slot,glow_gain);
        c+=glow*max(vec3f(0.),1.-c);
    }
    c+=(hash(h.p.xy)-0.5)*0.008;
    if(f.screen.w>0.5){c=pow(max(vec3f(0.),c),vec3f(2.2));}
    return vec4f(c,select(1.,s.a,cutout));
}
