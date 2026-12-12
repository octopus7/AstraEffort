// A point on the stem has the same transform as the base of an
// instanced shoot. Only points below a pendant's origin are free to
// swing. Leaf flutter falls to zero where the petiole meets the twig.
fn sway_tree(world:vec3f,normal:vec3f,root:vec3f,dy:f32,m:vec4f,t:f32)->mat2x3f {
    var p=world;
    var n=normal;
    let y=clamp(p.y/m.y,0.,1.);
    let bend=m.z*y*(0.73*sin(1.68*t+0.46*y)+0.31*sin(2.42*t-y)+0.16);
    let normal_axis=normalize(vec3f(-0.28,0.,1.));
    let q=vec4f(normal_axis*sin(-bend*0.5),cos(bend*0.5));
    let phase=dot(p,vec3f(2.82,1.78,2.6))-t*4.2;
    p=rotate_vec(q,p);
    n=rotate_vec(q,n);
    let hanging=max(0.,-dy);
    let drift=0.035*hanging*hanging*sin(1.936*t+0.67*root.x+0.43*root.z-hanging*0.612);
    p+=vec3f(drift,0.25*drift*drift,drift*0.41);
    p+=vec3f(0.51,0.78,0.39)*(m.w*m.w*(0.011+0.005*gust(p,t))*sin(phase));
    return mat2x3f(p,n);
}

// A wrapped coordinate keeps the lenticels attached to the actual fluted
// bark. Each horizontal strip has a different offset, depth and width.
fn birch(c:vec3f,st:vec2f)->vec3f {
    let uv=st+0.014*vec2f(0.,noise(st*vec2f(36.,8.))-0.5);
    let fine=noise(uv*vec2f(61.,172.));
    let stripe=uv.y*9.187;
    let row=floor(stripe);
    let x=uv.x*4.+hash(vec2f(row,93.1));
    let id=vec2f(floor(x)%4.,row);
    let offset=vec2f(hash(id),hash(id+4.61))-0.5;
    let p=fract(vec2f(x,stripe))-0.5-offset*0.31;
    let width=0.135+0.267*hash(id+9.267);
    let height=0.046+0.159*pow(hash(id+3.73),2.);
    let shape=abs(p.y+0.048*(fine-0.5)+0.21*p.x*offset.y)/height+pow(abs(p.x)/width,2.);
    let line=1.-smoothstep(0.67,1.21,shape);
    let dark=vec3f(0.197,0.122,0.116)+0.275*hash(id+17.8);
    return mix(c+0.044*(fine-0.5),dark,line);
}
