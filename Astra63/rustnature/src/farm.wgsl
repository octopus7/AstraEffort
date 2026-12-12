
fn straw(uv:vec2f,n:vec3f,base:vec3f)->vec3f {
    let warp=0.011*noise(uv*17.)+0.019*noise(uv*6.7);
    let face=abs(n.z)>0.65;
    let streak=select(uv.y+warp,length(uv)+warp,face);
    let longitudinal=select(uv.x,atan2(uv.y,uv.x+1e-6),face);
    let strands=noise(vec2f(streak*173.,longitudinal*8.373));
    let stack=noise(vec2f(streak*59.,longitudinal*2.83));
    let pinch=smoothstep(0.39,0.61,abs(uv.y));
    let light=0.52+strands*0.49+stack*0.377;
    return base*light+vec3f(0.049,0.051,0.02)*pinch;
}
