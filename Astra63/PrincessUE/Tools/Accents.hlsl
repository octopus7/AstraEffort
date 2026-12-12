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
    float hearth = s==3 ? 1.0 : Weather.z;
    if (hearth <= 0.0) return 0.0;
    if (k==18)
    {
        // A speck of burning charcoal cools as it rises. Share the phase with
        // the vertex offset to mask the transition at the ends of its path.
        float rise = frac(seedFx*37.0+t*(.45+.36*seedFx));
        float life = smoothstep(.04,.22,rise)*(1.0-smoothstep(.57,.98,rise));
        float spark = (1.0-smoothstep(.025,.94,radialFx))*(.69+.31*sin(8.67*t+phaseFx));
        return float4(2.25,.27+.86*(1.0-rise),.085,life*spark*hearth);
    }
    // All layers share a heat field in the plane of the fire basket. Nearby
    // jets merge, hit the underside of the logs and flare through the gaps.
    float along = dot(P.xy-float2(2.59514,2.60102),float2(.74317,-.66910));
    float logLine = .195+.025*sin(31.0*along+1.0)+.023*sin(46.0*along-2.3);
    float above = P.z-logLine;
    float gust = .032*sin(2.15*t-1.7)+.021*sin(4.07*t);
    float draft = (.022+.061*saturate(above*1.9))*sin(16.0*above-4.7*t+6.0*along);
    float swirl = 12.75*above-3.28*t;
    float xFire = along+gust*saturate(above*3.0)+draft+.013*sin(2.1*swirl+27.5*along);
    float rolls = sin(24.0*xFire+1.11*swirl) + .55*sin(39.0*xFire-.74*swirl+1.6)
                    + .31*sin(71.0*xFire+1.81*swirl);
    float heat = .214-.95*above-1.54*xFire*xFire + .082*rolls + .029*sin(4.4*t);
    if (k==16)
    {
        // A soft wall wash surrounds a low, connected bed of amber flame.
        float2 wash = float2(qFx.x*1.04, qFx.y-.19-.039*rolls);
        float d = dot(wash,wash);
        float pulse = .91+.043*sin(t*4.4)+.022*sin(t*7.1+.7);
        float halo = saturate(exp2(-4.7*d)-.04);
        float lower = exp2(-7.2*wash.x*wash.x-31.0*wash.y*wash.y);
        float strength = (.47*halo+.22*lower)*pulse;
        float baseGlow = smoothstep(-.034,.041,heat)*smoothstep(-.068,.061,above);
        float3 earthen = lerp(float3(.91,.105,.014),float3(1.43,.262,.031),lower);
        float3 glow = lerp(earthen,float3(1.7,.485,.033),baseGlow);
        return float4(glow,hearth*saturate(strength+.53*baseGlow));
    }

    // Separate jets stretch and curl, exposing red-orange edges and gaps
    // between them. Their brightest points stay close to the fuel.
    float a = phaseFx + (2.63+seedFx*1.77)*t;
    float b = phaseFx*1.47 + 6.31*t;
    float stretch = .74+.146*sin(a)+.101*sin(b)+.042*sin(1.77*b);
    float y = saturate(yFx/stretch);
    float lean = (.34*sin(a-7.8*y)+.129*sin(b-12.9*y))*y + .098*sin(swirl+phaseFx);
    float x = abs(qFx.x + lean + .38*(seedFx-.5)*y + .133*rolls);
    float r = (.45+.36*sin(3.141593*sqrt(y)))*(1.0-y*y);
    r *= .88+.155*sin(b-10.7*y)+.125*sin(a*1.64-16.2*y);
    float edge = 1.0-smoothstep(.72,1.0,y);
    float feet = smoothstep(-.038,.091,above+.023*sin(12.0*along+phaseFx));
    float bounds = (1.0-smoothstep(.82,.99,abs(qFx.x)))*smoothstep(.006,.115,yFx);
    float jet = 1.0-smoothstep(r*.58,r+.074,x);
    float joinFx = smoothstep(-.21,.05,heat);
    float body = lerp(jet,1.0,joinFx*.38);
    float intensity = saturate(.76-.79*y+.17*rolls-.43*x+heat);
    float core = smoothstep(.25,.87,intensity);
    float3 fire = lerp(float3(1.46,.105,.015),float3(1.95,.66,.06),saturate(.6*jet+.35*body-.4*y));
    fire = lerp(fire,float3(2.27,1.38,.31),core);
    float opacity = body*feet*edge*bounds*(.44+.33*core+.13*joinFx);
    return float4(fire,opacity*hearth);
}

// Weather = cloud cover, rain, snow. Keep the reading lamp steady while the
// three flames vary independently. The left halo sits in front of the shade.
float storm = saturate(dot(Weather,float3(.18,.64,.48)));
float lamp = h==3 ? 1.0 : saturate((h==2 ? .32 : 0.0)+storm);
if (k == 19 || k == 20)
{
    if (k==19 && P.x<0.0)
    {
        float pool = max(0.0,exp2(-5.8*radialFx)-.019);
        return float4(1.39,.715,.239,.212*pool*lamp);
    }
    float candle = (s==3 || h>=2) ? 1.0 : saturate(2.0*storm);
    if (candle <= 0.0) return 0.0;
    float pulse = .94+.04*sin(phaseFx+6.39*t)+.036*sin(3.6*t+phaseFx*.42);
    if (k==19)
    {
        float halo = .39*exp2(-5.5*radialFx)+.61*exp2(-25.0*radialFx);
        return float4(1.66,.618,.13, (.43*pulse*candle)*max(halo-.014,0.0));
    }
    float y = saturate((yFx-.095)/(.89*pulse));
    float x = abs(qFx.x + y*y*(.16*sin(5.1*t+phaseFx)+.13*sin(3.32*t+phaseFx*.7-4.3*y)));
    float w = .52*sqrt(saturate(1.0-(y-.32)*(y-.32)*2.0))*(1.0-y)+.05;
    float shape = (1.0-smoothstep(w-.085,w+.07,x))*smoothstep(.03,.21,y)*(1.0-smoothstep(.86,1.0,y));
    float hot = 1.0 - smoothstep(.16,.63,x+y*.47);
    float3 warm = lerp(float3(1.94,.56,.054),float3(2.07,1.75,.78),hot);
    return float4(lerp(float3(.53,.33,.97),warm,smoothstep(.07,.245,y)),shape*candle);
}
if (k == 21)
{
    // The tall summer glass reaches higher on the same three quads. Start
    // the wisps above the lip and leave clear summer lemonade undisturbed.
    float cold = max(s==3 ? 1.0 : (s==2 ? .44 : 0.0),Weather.y+Weather.z);
    if (s==1 && cold<=0.0) return 0.0;
    float rise = s==1 ? saturate((yFx-.38)*1.613) : yFx;
    float plume = 8.25*rise - (1.34+.37*seedFx)*t + phaseFx;
    float drift = (.10+.255*rise)*sin(plume)+.068*sin(1.8*plume-1.4*rise);
    float x = qFx.x - drift;
    float weight = (.124+.221*rise)*(1.0+.17*cos(plume));
    float d = x/weight;
    float haze = .68*exp2(-2.45*d*d)+.32*exp2(-.54*d*d);
    float envelope = smoothstep(.058,.158,rise)*(1.0-smoothstep(.46,.983,rise));
    float density = (s==1 ? .21*cold : .153+.118*cold);
    return float4(1.0,.932,.83, density*envelope*haze*(.79+.21*cos(plume*1.32)));
}

// Both the air shafts and the smaller motes pass through the same moving
// patch of shade. The stage freezes t when reduced motion is selected.
if (h==3 && (k==22 || P.x>=-1.50)) return 0.0;
float direct = 1.0-saturate(dot(Weather,float3(.74,.25,.43)));
float cloud = sin(1.32*P.x+.68*P.y-.19*t)+.45*sin(.84*P.y+.13*t-.92*P.x);
direct *= 1.0-(.17+.22*Weather.x)*smoothstep(.18,1.3,cloud);
if (k == 22)
{
    // The geometry defines the solar angle. Vary the opacity in mostly
    // vertical bands so the projected light still follows the window.
    float x = qFx.x;
    float strength = h==0 ? .093 : (h==1 ? .069 : .116);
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
    sunlight = lerp(sunlight,float3(.79,.901,1.15),.69*Weather.x);
    return float4(sunlight, direct*strength*veil*penumbra*edge);
}
if (k == 23)
{
    // Window dust vanishes at night, leaving a small amber drift around
    // the reading light. Only the library group extends left of x=-1.50.
    float3 fromLamp = P-float3(-2.094,2.352,1.738);
    float local = lamp*smoothstep(1.50,1.84,-P.x)
                    *(1.0-smoothstep(.33,2.35,dot(fromLamp,fromLamp)));
    float sky = h==3 ? 0.0 : direct;
    float light = max(sky,local*.76);
    if (light<=0.0) return 0.0;
    float glint = smoothstep(-.88,.964,sin(.91*t+phaseFx)+.26*cos(.54*t+P.z*8.7));
    float spread = .73*exp2(-9.5*radialFx)+.215*max(0.0,exp2(-3.8*radialFx)-.072);
    float3 colorFx = (s==3 && h!=2) ? float3(1.04,1.11,1.29) : float3(1.52,1.13,.56);
    colorFx = lerp(colorFx,float3(1.59,.89,.313),local);
    return float4(colorFx,spread*(.116+.574*glint)*light);
}
return 0.0;
