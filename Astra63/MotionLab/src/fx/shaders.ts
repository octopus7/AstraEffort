// Geometry may be a world surface, a view-facing stroke or a billboard.
export const vertexShader = /* glsl */ `
attribute vec4 tint;
attribute vec3 extra;
attribute vec3 details;
varying vec2 st;
varying vec4 hue;
varying vec3 style;
void main() {
  vec4 p = modelViewMatrix * vec4(position, 1.);
  style = details;
  if (details.x == 1.) {
    vec2 d = (modelViewMatrix * vec4(extra, 0.)).xy;
    float span = length(d);
    float cap = min(details.y, .42*span);
    d *= inversesqrt(max(dot(d, d), 1.e-10));
    p.xy += details.y * uv.y * vec2(-d.y, d.x) + cap * uv.x * d;
    style.y = 1. + .5*span/max(cap,.0001);
  } else {
    p.xy += extra.xy;
  }
  gl_Position = projectionMatrix * p;
  st = uv;
  hue = tint;
}`

export const fragmentShader = /* glsl */ `
varying vec2 st;
varying vec4 hue;
varying vec3 style;
const float tau = 6.28318530718;

float ridge(float d, float halfWidth, float aa) {
  return (1. - smoothstep(max(0., halfWidth - aa), halfWidth + aa, abs(d))) *
    min(1., halfWidth / max(.0001, aa * .62));
}
float band(float d, float width) {
  return 1. - smoothstep(0., width, abs(d));
}
// Coordinates inside the nearest angular sector.
vec2 foldPolar(float a, float r, float sides) {
  float q = tau / sides;
  float local = mod(a + .5 * q, q) - .5 * q;
  return vec2(cos(local), sin(local)) * r;
}
float segment(vec2 p, vec2 end) {
  return length(p - end * clamp(dot(p, end) / dot(end, end), 0., 1.));
}
// A dial of cut diamonds, a counter-rotating eight pointed rose and
// interrupted rims. Widths are filtered in screen space for gallery cards.
vec2 seal(vec2 p, float phase) {
  float r = length(p);
  float aa = clamp(.65 * fwidth(r), .001, .052);
  float a = atan(p.y, p.x + .000001) - phase;
  vec2 major = foldPolar(a, r, 8.);
  vec2 minor = foldPolar(a + tau/16., r, 8.);
  vec2 petal = foldPolar(a + phase * (5./3.), r, 8.);
  vec2 tick = foldPolar(a, r, 48.);
  float rim = ridge(r - .944, .009, aa) * smoothstep(.03, .075, abs(major.y))
            + .68 * ridge(r - .899, .0055, aa)
            + .81 * ridge(r - .758, .008, aa);
  float dial = ridge(tick.y, .01, aa) * band(r - .838, .059);
  float gem = abs(major.x - .829) * .56 + abs(major.y);
  float diamond = ridge(gem - .073, .009, aa) + .95 * band(gem, .042);
  float dotLight = band(length(minor - vec2(.829,0.)), max(.034, aa));
  float lineA = segment(vec2(petal.x - .68, abs(petal.y)), vec2(-.405, .112));
  float lineB = segment(vec2(petal.x - .68, abs(petal.y)), vec2(-.27, .027));
  float petals = ridge(lineA, .011, aa) + .45 * ridge(lineB, .007, aa);
  float middle = ridge(r - .29, .012, aa) + .61 * ridge(r - .20, .005, aa)
               + band(abs(petal.y), .025) * band(r, .185);
  float gleam = band(r - .86, .19) * .24 + band(r, .64) * .24;
  return vec2(rim + dial * .83 + diamond + dotLight + petals + middle + gleam,
              clamp(diamond * .95 + dotLight + middle * .45 + .45 * petals, 0., 1.));
}

void main() {
  float s = style.x;
  float phase = style.y;
  vec3 color = hue.rgb;
  float alpha = hue.a;
  vec2 p = st;
  float r2 = dot(p,p);
  float r = sqrt(r2);
  if (s < .5 || (s > 12.5 && s < 13.5)) {
    // Crystal facets cull the reverse side. Thin wings and leaves show both.
    if (s < .5 && !gl_FrontFacing) discard;
  } else if (s < 1.5) {
    float end = max(0., 1.-(1.-abs(p.x))*style.y);
    alpha *= 1. - smoothstep(.32, 1., length(vec2(end,p.y)));
  } else if (s < 2.5) {
    alpha *= (.68 * exp(-6.8 * r2) + .32 * exp(-30. * r2)) *
             (1. - smoothstep(.72,1.,r));
  } else if (s < 3.5) {
    vec2 q = abs(p);
    float d = min(q.x, q.y) * 5. + max(q.x, q.y);
    alpha *= min(1., 1.4 * band(d, 1.) + .75 * band(r,.24));
    color = mix(color, vec3(1.), .75 * band(r,.18));
  } else if (s < 4.5) {
    float w = min(.25, .6 * fwidth(r));
    float d = max(min(abs(p.x),abs(p.y)) - .23, max(abs(p.x), abs(p.y)) - .79);
    alpha *= 1. - smoothstep(-w, w+.0001, d);
    color = mix(color, vec3(1.), .63 * band(r, .55));
  } else if (s < 5.5) {
    float a = atan(p.y,p.x+.00001);
    float d = r + .067*sin(5.*a + phase) + .043*cos(3.*a - phase);
    alpha *= (1. - smoothstep(.34, .92, d)) * (.74 + .26*band(r,.42));
  } else if (s < 6.5) {
    vec2 emblem = seal(p, phase);
    alpha *= emblem.x;
    color = mix(color, vec3(1.,.91,.67), emblem.y * .67);
  } else if (s < 7.5) {
    float aa = clamp(.54 * fwidth(r), .001, .048);
    float rim = ridge(r - .87, .019, aa);
    alpha *= rim + .37 * band(r - .835,.16) +
             .25 * ridge(r - .69, .008, aa) * (.5 + .5 * cos(phase + 7. * atan(p.y,p.x+.00001)));
  } else if (s < 8.5) {
    // Across the blade the ribbon feathers to zero, with a bright honed edge,
    // a travelling inner line and two fine, separated filaments.
    float u = clamp(p.x, 0., 1.);
    float v = clamp(p.y, 0., 1.);
    float aa = clamp(.48 * fwidth(v), .0015, .055);
    float edge = ridge(v-.944, .025, aa);
    float second = ridge(v-(.753 + .049*sin(5.*u)), .009, aa);
    float third = ridge(v-(.47 + .145*cos(4.6*u)), .008, aa);
    float body = smoothstep(.015, .91, v) * (.25 + .18 * v);
    float sheen = .43 * band(v-.928,.146);
    float gain = smoothstep(0., .39, u) * (.3 + .7*u);
    alpha *= gain * (body + sheen + 1.17*edge + .49*second + .36*third)
             * (1. - smoothstep(.971,1.,v));
    color = mix(color, vec3(.92,1.,1.), .86 * max(edge, .57*second));
  } else if (s < 9.5) {
    float y = p.y * .5 + .5;
    float x = p.x + (.045 + .21*y*y) * sin(8.*y - phase)
              + .069 * sin(17.*y + 8.*p.x - 1.85*phase);
    float plume = sqrt(max(0., 1.-p.y*p.y)) * (1.06 - .94*y);
    float edge = abs(x) - plume + .07*sin(18.*x + phase);
    float mask = 1.-smoothstep(-.05,.072,edge);
    float bulb = length(vec2(x/.77,(p.y+.21)/.73));
    mask *= 1. - smoothstep(.81,1.02,bulb) * (1.-smoothstep(-.51,-.21,p.y));
    float core = (1.-smoothstep(-.395,-.12,edge)) * (1.-smoothstep(.34,.74,y));
    bool warm = color.r >= max(color.g,color.b);
    vec3 middle = warm ? vec3(1.,.53,.085) : mix(hue.rgb,vec3(.72,1.,1.),.38);
    color = mix(color, middle, .81*band(edge+.26,.33));
    color = mix(color, warm ? vec3(1.,.97,.64) : vec3(.82,1.,.95), core);
    alpha *= mask * smoothstep(0.,.09,y) * (1.-smoothstep(.80,1.,y));
  } else if (s < 10.5) {
    vec2 q = foldPolar(atan(p.y,p.x+.00001), r, 6.);
    float aa = clamp(.65 * fwidth(r), .002, .105);
    float arm = segment(vec2(q.x-.46,abs(q.y)),vec2(.19,.16));
    alpha *= max(ridge(q.y, .044,aa), ridge(arm,.036,aa)) * (1.-smoothstep(.77,.98,r));
  } else if (s < 11.5) {
    vec2 q = foldPolar(atan(p.y,p.x+.00001)-tau*.25, r, 5.);
    float aa = clamp(.63*fwidth(r),.002,.126);
    float d = .41*(q.x-.90) + .91*abs(q.y);
    alpha *= 1.-smoothstep(-aa,aa,d);
    color = mix(color,vec3(1.,.99,.68),.76*band(r,.65));
  } else if (s < 12.5) {
    float y = .5 + .5*p.y;
    float x = p.x + y*(.17*sin(8.*y-phase)+.21*sin(4.*y+phase*.6));
    float silhouette = length(vec2(x*(1.28+.99*y),p.y+.16))-.78;
    silhouette += .09*sin(x*15.-phase*1.6)*y;
    float rim = band(silhouette,.14);
    float core = 1.-smoothstep(.04,.41,length(vec2(1.16*x,p.y+.31)));
    color = mix(color*.24,color,rim);
    color = mix(color,vec3(.74,.99,1.),core*.96);
    alpha *= (1.-smoothstep(.0,.13,silhouette)) * smoothstep(.0,.17,y);
  } else if (s < 14.5) {
    // Luminous filigree encloses a rotating spiral with a dark central well.
    float a = atan(p.y,p.x+.00001);
    float aa = clamp(.7*fwidth(r),.001,.038);
    float whirl = a + phase*.73 - 4.17*r;
    float braid = sin(4.*whirl + .61*sin(3.*a + phase));
    float gas = smoothstep(-.89,.93,braid) * (.24+.76*band(r-.57,.45));
    float edge = .766 + .011*cos(9.*a+phase*2.) + .008*sin(5.*a-phase*3.);
    float ring = ridge(r-edge,.022,aa);
    float halo = .52*band(r-edge,.18);
    vec2 mark = foldPolar(a-phase*.35,r,12.);
    float frames = ridge(r-.905,.008,aa) * smoothstep(.037,.091,abs(mark.y));
    float diamond = abs(mark.x-.882)*.64 + abs(mark.y);
    frames += ridge(diamond-.048,.008,aa) + band(diamond,.025);
    vec3 tintA = vec3(.017,.006,.071) + color*(.07+.33*gas);
    color = mix(tintA,vec3(.006,.008,.035),band(r,.47));
    color += vec3(.07,.25,.40)*band(braid-.26,.24)*band(r-.5,.35);
    color += hue.rgb*halo;
    color = mix(color,vec3(.86,.93,1.),ring);
    color = mix(color,vec3(1.,.72,.26),clamp(frames,0.,1.));
    alpha *= max(1.-smoothstep(edge-.01,edge+.04,r), max(halo,frames));
  } else if (s < 15.5) {
    float a = atan(p.y,p.x+.00001);
    float aa = clamp(.62*fwidth(r),.001,.035);
    float solar = 1.-smoothstep(.62-aa,.62+aa,r);
    float shadow = length(p-vec2(.62*phase,.077*phase));
    float occult = 1.-smoothstep(.609-aa,.609+aa,shadow);
    float rays = .061*cos(13.*a) + .037*sin(23.*a+phase) + .021*sin(39.*a);
    float glow = .53*band(r-.60,.259+rays);
    float rim = ridge(r-.622,.016,aa);
    vec3 solarColor = mix(vec3(1.,.30,.05),vec3(1.,.91,.57),band(r,.72));
    color = mix(solarColor,vec3(.013,.006,.038),occult*solar);
    color = mix(color,vec3(1.,.95,.81),rim);
    alpha *= max(solar,max(glow,rim));
  } else if (s < 16.5) {
    vec3 norm = vec3(p, sqrt(max(0., 1.-r2)));
    float diffuse = max(0.,dot(norm,vec3(-.408,.612,.679)));
    float sheen = pow(max(0.,dot(norm,vec3(-.33,.42,.847))),18.);
    color *= .14+.81*diffuse;
    color += vec3(.91,.95,1.)*(sheen*.81+.31*band(r-.94,.15));
    alpha *= 1.-smoothstep(.89,1.,r);
  } else {
    float a = atan(p.y,p.x+.00001);
    float aa = clamp(.65*fwidth(r),.001,.044);
    vec2 hour = foldPolar(a,r,12.);
    vec2 minute = foldPolar(a,r,60.);
    float large = ridge(hour.y,.012,aa)*band(r-.816,.09);
    float small = ridge(minute.y,.008,aa)*band(r-.856,.038);
    float arcs = ridge(r-.89,.013,aa) + .64*ridge(r-.941,.006,aa)
               + .79*ridge(r-.737,.009,aa) + .52*ridge(r-.312,.007,aa);
    float jewel = abs(hour.x-.678)*.6+abs(hour.y);
    float marks = ridge(jewel-.031,.008,aa)+.73*band(jewel,.023);
    float strength = .09*band(r,.94) + max(large,small) + arcs + marks;
    color = mix(color,vec3(1.,.97,.85),min(1.,large+marks));
    alpha *= strength;
  }
  gl_FragColor = vec4(color, 1.);
  #include <colorspace_fragment>
  // Keep premultiplied channels valid after a WebGL-to-2D canvas copy. On
  // transparent pixels a value greater than alpha would clip to white.
  gl_FragColor.rgb *= clamp(alpha, 0., 1.);
  float light = max(max(gl_FragColor.r,gl_FragColor.g),gl_FragColor.b);
  gl_FragColor.a = clamp(max(alpha * style.z, light), 0., 1.);
}`
