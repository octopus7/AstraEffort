// Quad UV (0,0) is upper left. This is the body of the translucent decor
// Custom node. Every layer feathers to zero within the actual quad bounds.
// Time comes from the stage, so reduced motion keeps a composed still frame.
const float seedFx = Tint.r;
const float phaseFx = seedFx * 25.13274123;
const float2 qFx = UV * 2.0 - 1.0;
const float yFx = 1.0 - UV.y;
const float radialFx = dot(qFx,qFx);

if (k <= 18)
{
    if (s != 3) return 0.0;
    if (k == 16)
    {
        // An elliptical wall wash against the firebrick. The tighter second
        // falloff catches the log ends below the silhouettes of the flames.
        float2 wash = float2(qFx.x * 1.06, qFx.y - .14);
        float d = dot(wash, wash);
        float pulse = .965 + .043*sin(t*4.4) + .022*sin(t*7.1+.7);
        float halo = saturate(exp2(-4.3*d) - .053);
        float coal = exp2(-7.2*wash.x*wash.x - 49.0*wash.y*wash.y);
        float3 colorFx = lerp(float3(.92,.138,.024), float3(1.65,.32,.028), coal);
        return float4(colorFx, (.66*halo + .24*coal)*pulse);
    }
    if (k == 17)
    {
        // Individually seeded tongues taper, lean, curl and pinch as heat rises.
        float a = phaseFx + (3.4 + seedFx*2.3)*t;
        float b = phaseFx*1.47 + 6.3*t;
        float scaleFx = .805 + .105*sin(a) + .062*sin(b);
        float y = saturate(yFx / scaleFx);
        float bend = (.25*sin(a-6.2*y) + .115*sin(b-11.1*y)) * y;
        float x = abs(qFx.x + bend + (seedFx-.5)*.24*y);
        float width = (.42 + .37*sin(3.141593*sqrt(y))) * (1.0-y*y);
        width *= .925 + .096*sin(b-y*9.7) + .063*sin(a*1.64-y*14.2);
        float body = 1.0 - smoothstep(width*.71, width+.1, x);
        float core = 1.0 - smoothstep(.09,.5, x + .75*y + .065*sin(14.2*y-b));
        float edge = smoothstep(0,.102,yFx)*(1.0-smoothstep(.67,1.0,y));
        float3 gold = lerp(float3(1.52,.14,.012),float3(1.85,.62,.057),body*(1.0-y));
        float3 fire = lerp(gold,float3(2.1,1.47,.445),core);
        return float4(fire,body*edge*(.63 + .28*core));
    }
    // Specks of glowing wood travel on the WPO draft from the grate.
    float flicker = .63+.37*sin(5.15*t+phaseFx);
    float tip = 1.0-smoothstep(.06,.80,radialFx);
    return float4(1.85,.52+.36*seedFx,.11,.92*flicker*tip);
}
if (k == 19 || k == 20)
{
    if (s != 3 && h < 2) return 0.0;
    float pulse = .94+.04*sin(phaseFx+6.39*t)+.036*sin(3.6*t+phaseFx*.42);
    if (k==19)
    {
        float halo = .39*exp2(-5.5*radialFx)+.61*exp2(-25.0*radialFx);
        return float4(1.66,.618,.13, (.39*pulse)*max(halo-.014,0.0));
    }
    float y = saturate((yFx-.095)/(.89*pulse));
    float x = abs(qFx.x + y*y*(.16*sin(5.1*t+phaseFx)+.13*sin(3.32*t+phaseFx*.7-4.3*y)));
    float w = .52*sqrt(saturate(1.0-(y-.32)*(y-.32)*2.0))*(1.0-y)+.05;
    float shape = (1.0-smoothstep(w-.085,w+.07,x))*smoothstep(.03,.21,y)*(1.0-smoothstep(.86,1.0,y));
    float hot = 1.0 - smoothstep(.16,.63,x+y*.47);
    float3 warm = lerp(float3(1.94,.56,.054),float3(2.07,1.75,.78),hot);
    return float4(lerp(float3(.53,.33,.97),warm,smoothstep(.07,.245,y)),shape);
}
if (k == 21)
{
    if (s == 1) return 0.0;
    float plume = 8.25*yFx - 1.57*t + phaseFx;
    float drift = (.10+.205*yFx)*sin(plume)+.068*sin(1.8*plume-1.4*yFx);
    float x = qFx.x - drift;
    float weight = (.115+.19*yFx)*(1.0+.17*cos(plume));
    float haze = exp2(-1.72*x*x/(weight*weight));
    float envelope = smoothstep(.062,.18,yFx)*(1.0-smoothstep(.39,.975,yFx));
    return float4(1.0,.92,.76, .13*envelope*haze*(.79+.21*cos(plume*1.32)));
}
if (k == 22)
{
    // The geometry defines the solar angle. Vary the opacity in mostly
    // vertical bands so the projected light still follows the window.
    if (h == 3) return 0.0;
    float x = qFx.x;
    float strength = h==0 ? .076 : (h==1 ? .052 : .096);
    float3 sunlight = h==0 ? float3(1.34,1.02,.70) :
                     (h==1 ? float3(1.17,1.05,.84) : float3(1.43,.76,.31));
    if (s==3)
    {
        sunlight = lerp(sunlight,float3(.75,.905,1.32),h==2 ? .23 : .62);
        strength *= .66;
    }
    float penumbra = 1.0-smoothstep(.035,.99,abs(x));
    float edge = smoothstep(.019,.38,yFx)*(1.0-smoothstep(.71,.998,yFx));
    float a = phaseFx+.42*sin(t*.47+seedFx*17.0);
    float leafFx = sin(6.7*x+a+.13*P.z)+.43*sin(12.84*x-1.7*a+P.z*.23)+.2*cos(22.4*x+a);
    float opening = smoothstep(-1.14,1.05,leafFx);
    float veil = .36+.73*opening;
    return float4(sunlight, strength*veil*penumbra*edge);
}
if (k == 23)
{
    if (h == 3) return 0.0;
    float glint = smoothstep(-.88,.964,sin(.91*t+phaseFx)+.26*cos(.54*t+P.z*8.7));
    float spread = .62*exp2(-13.0*radialFx)+.21*max(0.0,exp2(-3.8*radialFx)-.081);
    float3 colorFx = (s==3 && h!=2) ? float3(1.04,1.11,1.29) : float3(1.52,1.13,.56);
    return float4(colorFx,spread*(.057+.56*glint));
}
return 0.0;
