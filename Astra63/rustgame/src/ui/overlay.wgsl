struct Layout { scale:vec2f, linear:f32, opacity:f32 }
@group(0) @binding(0) var art:texture_2d<f32>;
@group(0) @binding(1) var ink:sampler;
@group(0) @binding(2) var<uniform> layout_data:Layout;
struct V { @builtin(position) p:vec4f, @location(0) uv:vec2f }
@vertex fn vertex(@builtin(vertex_index) i:u32)->V{
    let xy=array<vec2f,3>(vec2f(-1.,-1.),vec2f(3.,-1.),vec2f(-1.,3.))[i];
    return V(vec4f(xy,0.,1.),vec2f(.5)+xy*layout_data.scale*vec2f(.5,-.5));
}
@fragment fn fragment(v:V)->@location(0) vec4f{
    let color=textureSample(art,ink,v.uv);
    if(layout_data.linear>0.){
        let rgb=pow(color.rgb/max(color.a,.001),vec3f(2.2));
        return vec4f(rgb*color.a,color.a)*layout_data.opacity;
    }
    return color*layout_data.opacity;
}
