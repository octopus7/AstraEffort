// Short strokes under the geometry break up bare patches near the camera.
// Fade the smallest details before they become sub-pixel during a pan.
fn undergrowth(p:vec2f, dist:f32, light:f32) -> vec3f {
    let fine=1.-smoothstep(5.,16.,dist);
    let warp=noise(p*2.33);
    let q=vec2f(p.x*.84+p.y*.54,p.y*.84-p.x*.54);
    let across=vec2f(p.x*.72-p.y*.69,p.y*.72+p.x*.69);
    let tuft=noise(q*vec2f(5.1,8.6)+warp*1.22);
    let dry=noise(across*1.55-0.48*tuft);
    let shadow=vec3f(-.072,-.068,.008)*smoothstep(.37,.8,tuft)*(.47+.53*fine);
    let wash=mix(vec3f(-.035,.008,.006),vec3f(.064,.032,-.021),dry);
    if fine<=.001 {return wash+shadow;}
    let blade=mix(noise(q*vec2f(15.3,31.8)+tuft*.71),
        noise(across*vec2f(14.8,29.1)+warp*.89),smoothstep(.13,.84,dry));
    let stroke=smoothstep(.57,.78,blade)*smoothstep(.2,.73,warp+tuft*.3);
    let veins=(blade-.52)*vec3f(.088,.093,.021);
    return wash+shadow+(veins+vec3f(.106,.101,.045)*stroke*(.46+.54*light))*fine;
}

fn chalk(p:vec3f,n:vec3f,albedo:vec3f,lit:vec3f,shadow:f32)->vec3f {
    let uv=vec2f(p.x-p.z*.63,p.y+(p.x+p.z)*.22);
    let cracks=noise(uv*vec2f(.54,.237));
    let grain=fbm(uv*vec2f(1.68,.68)+cracks*.73);
    let plane=smoothstep(.40,.56,grain);
    let facet=noise(floor(uv*vec2f(3.86,2.29)+grain*5.8));
    let width=abs(noise(uv*vec2f(.78,.16)+grain*.24)-.41);
    let fissure=(1.-smoothstep(.004,.022,width))*smoothstep(.24,.63,cracks);
    let slope=dot(n,cam.key.xyz);
    let surface=mix(vec3f(.877,.888,.963),vec3f(1.11,1.045,.978),plane*.59+.41*cracks);
    let reflected=vec3f(.101,.037,.012)*(.46+.54*max(0.,slope))*cam.solar.w;
    var rgb=albedo*surface*lit*(.947+.106*facet-.113*fissure);
    rgb+=reflected*shadow;
    let vegetation=albedo.g-albedo.r;
    let damp=smoothstep(.66,.87,grain+.13*facet)*(1.-smoothstep(.7,5.,p.y));
    let moss=mix(vec3f(.24,.436,.20),vec3f(.53,.704,.239),cracks);
    rgb=mix(rgb,moss*lit,damp*.64);
    return select(rgb,albedo*lit*vec3f(.91,1.05,.94),vegetation>.022);
}

fn fortress(p:vec3f,albedo:vec3f,lit:vec3f)->vec3f {
    let uv=vec2f(p.x+p.z*.79,p.y);
    let warm=cam.solar.w;
    let lime=noise(uv*vec2f(.51,.38))*.56+.44*noise(uv*vec2f(1.1,1.5));
    let grain=noise(uv*10.)*.074+noise(uv*3.8)*.068;
    let rgb=albedo*lit*vec3f(1.06,1.013,.977)*(.86+lime*.149+grain);
    let climb=1.-smoothstep(.35,2.7,p.y+lime*1.86);
    let lichen=climb*smoothstep(.28,.57,noise(uv*3.7)+grain);
    let shade=albedo*(1.-lit)*(.128+.163*warm);
    let weathered=mix(rgb+shade,vec3f(.39,.516,.225)*lit,lichen*.68);
    let window=1.-smoothstep(.006,.021,length(albedo-vec3f(55.,53.,55.)/255.));
    let amber=vec3f(1.94,1.53,.68)*(.94+.06*sin(cam.sunlit.w*2.38+p.y));
    let fire=window*smoothstep(.12,.78,1.-warm+cam.lunar.w*.58);
    return mix(weathered,amber,fire);
}

// Geometry carries its cloth coordinates in vertex color. Symmetric leaf
// shapes and a narrow gold selvage remain legible from the far side of the gate.
fn heraldry(uv:vec2f,lit:vec3f,shadow:f32)->vec3f {
    let x=abs(uv.x-.5)*2.;
    let y=uv.y;
    let fold=.92+.12*sin(uv.x*18.4+.4*sin(y*3.+cam.motion.x));
    let base=mix(vec3f(.11,.232,.598),vec3f(.187,.59,.903),smoothstep(.11,.94,y));
    let gold=vec3f(1.14,.867,.412);
    let cream=vec3f(1.32,1.35,1.46);
    var color=base;
    let edge=1.-smoothstep(.016,.032,abs(x-.846));
    let trim=1.-smoothstep(.006,.015,abs(y-.922));
    color=mix(color,gold,max(edge,trim));
    let leaf=vec2f((x-.294)*.96,(y-.46)*3.18);
    let curve=vec2f(dot(leaf,vec2f(.739,-.676)),dot(leaf,vec2f(.676,.739)));
    let shape=abs(curve.x)/.386+pow(abs(curve.y)/.122,1.38);
    let star=abs(x)/.146+abs(y-.295)/.092;
    color=mix(color,cream,1.-smoothstep(.84,1.22,shape));
    color=mix(color,gold,1.-smoothstep(.85,1.24,star));
    if y<.049 {color=gold*.69;}
    return color*fold*mix(lit,cam.sunlit.xyz,.34*shadow);
}
