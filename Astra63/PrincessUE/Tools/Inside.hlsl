// Salon, in metres. The opening on the right is a French door hinged at
// the inside corner. The other three lights and the transoms stay in place.
float morning=h==0?1.:0., dusk=h==2?1.:0., night=h==3?1.:0.;
float winter=s==3?1.:0., fall=s==2?1.:0., spring=s==0?1.:0.;
float3 dayTint=float3(.986,.996,1.) + spring*float3(.052,-.013,.009)
    +fall*float3(.079,-.026,-.086)+winter*float3(-.102,-.044,.073);
float3 skyLight=dayTint*(1.-.12*morning-.19*dusk);
skyLight=lerp(skyLight, float3(.155,.202,.376),night);
skyLight*=lerp(float3(1,1,1),float3(1.06,.84,.81),dusk);
float3 beamColor=lerp(float3(1.04,.85,.624),float3(1.23,.484,.19),dusk);
beamColor=lerp(beamColor,float3(1.18,.77,.52),morning);
beamColor=lerp(beamColor,float3(.715,.83,1.05),winter*.68*(1.-dusk));
beamColor=lerp(beamColor,float3(.195,.356,.805),night);
float3 lightDir=normalize(float3(.293-.64*morning-.52*dusk,1.,1.05-.403*morning-.572*dusk-.213*night));
float sidewall=5.4-P.y-.9*abs(P.x);
float gap=abs(abs(P.x)-1.18);
float skylight=exp2(-gap*gap*2.0-max(0.,sidewall)*.57);
float up=saturate(N.z);
float diffuse=saturate(.39+.6*dot(N,lightDir)+.15*up);
float falloff=smoothstep(.02,.46,P.z);
float3 ambient=skyLight*(.785+.098*falloff+.155*diffuse+.10*skylight);
float3 radiance=base*ambient;
// A controlled amount of in-scattering along window reveals.
radiance+=lerp(float3(.046,.052,.076),float3(.051,.038,.025),dusk)*skylight*(.27+diffuse);
float fresnel=pow(1.-saturate(abs(dot(N,V))),3.);
float3 halfDir=normalize(lightDir+V+float3(.0001,.0001,.0001));
float gloss=saturate(dot(N,halfDir));
float3 specTint=lerp(float3(.82,.95,1.16),float3(1.15,.79,.4),.38+.42*dusk);
float tone=dot(base,float3(.22,.69,.09));
// Trace parallel rays through both casements. Increasing the angular
// penumbra softens small brass muntins more quickly than the stiles.
float sunPatch=0.;
float reflection=0.;
if(k==1||k==2||k==8||k==9||k==7||k==0)
{
    [unroll] for(int side=-1;side<=1;side+=2)
    {
        float distanceToPane=max(0.,(5.40-P.y-side*.9*P.x)/(lightDir.y+side*.9*lightDir.x));
        float u=side*(P.x+lightDir.x*distanceToPane)*1.345362;
        float z=P.z+distanceToPane*lightDir.z;
        float f=.012+.016*distanceToPane;
        float panel=smoothstep(.854-f,.854+f,u)*(1.-smoothstep(2.509-f,2.509+f,u));
        panel*=smoothstep(.572-f,.655+f,z)*(1.-smoothstep(3.44-f,3.52+f,z));
        float stile=side<0?1.7275:1.9212;
        float halfSplit=(u<stile)?(stile+.854)*.5:(stile+2.509)*.5;
        float hbar=min(min(abs(z-1.103),abs(z-1.575)),min(abs(z-2.045),abs(z-3.101)));
        float openPanel=(side>0&&u<stile&&z<2.572&&s!=3)?1.:0.;
        float thin=min(hbar,abs(u-halfSplit));
        float w=.019+f*.52;
        float bars=(1.-.66*exp2(-thin*thin/(w*w))*(1.-openPanel));
        bars*=1.-.75*(1.-smoothstep(.026,.054+f,abs(u-stile)));
        bars*=1.-.82*(1.-smoothstep(.026,.079+f,abs(z-2.63)));
        float openDoor=1.-(s!=3&&side>0?.58:0.)*(1.-smoothstep(.04,.137+f,abs(u-.966)));
        float angle=1.-.51*saturate(-side*lightDir.x*3.4);
        sunPatch+=panel*bars*openDoor*angle*smoothstep(.05,.50,distanceToPane);
        // A broad reflection of the facing panes in the oak varnish.
        if(k==1)
        {
            float r=max(0.,(5.4-P.y-.9*side*P.x)/max(.02,-V.y-.9*side*V.x));
            float a=side*(P.x-r*V.x);
            reflection+=smoothstep(.43,.87,a)*(1.-smoothstep(1.64,2.04,a))*
                smoothstep(.33,.89,V.z*r)*(1.-smoothstep(3.26,3.86,V.z*r));
        }
    }
    float wind=.39*sin(.78*t+P.x*2.)+.27*cos(.53*t+P.y);
    float leaf=sin(5.53*P.x-3.48*P.y+wind)*cos(3.7*P.x+8.5*P.y+wind)
              +.47*sin(13.*P.x+.86*wind+14.42*P.y)+.25*cos(27.*P.x+wind);
    float shade=1.-(.33-.27*winter)*smoothstep(.14,1.10,leaf);
    sunPatch=saturate(sunPatch)*shade*(.74+.32*dusk+.15*morning-.24*winter-.26*night);
    radiance+=sunPatch*beamColor*(.172+.84*base)*(.33+.67*diffuse);
}
if(k==1)radiance+=reflection*skyLight*float3(.147,.15,.159)*(.4+fresnel);
if(k==2)
{
    // Woven gold thread and a double contact shadow, rotated relative to the
    // incoming ray. Foot marks vanish when the character layer is hidden.
    float thread=smoothstep(.06,.26,base.r-base.b);
    radiance+=thread*beamColor*(.034+.091*sunPatch);
    if(Options.z>1.5)
    {
        float2 q=P.xy+float2(.018,.044);
        float contact=.39*exp2(-dot(q*q,float2(16.,42.)));
        float boot=abs(q.x)-.084;
        contact+=.44*exp2(-258.*boot*boot-155.*q.y*q.y);
        float2 foot=P.xy+lightDir.xy*(.23+.24*dusk);
        float penumbra=exp2(-6.4*foot.x*foot.x-1.77*foot.y*foot.y);
        radiance*=1.-min(.79,contact+(.20+.44*sunPatch)*penumbra);
    }
}
if(k==3)
{
    float folds=.17+.74*abs(N.x)+.19*fresnel;
    float shine=.4+skylight*1.35;
    radiance+=shine*(.026+.139*folds*folds)*beamColor*sqrt(max(.0,tone));
    radiance+=.032*skyLight*pow(gloss,13.);
}
if(k==4)
{
    radiance*=.96+.07*falloff;
    radiance+=skyLight*float3(.023,.018,.011)*smoothstep(.46,.65,tone);
}
if(k==5||k==8)
{
    float highlight=pow(gloss,k==5?19.:42.);
    float gleam=pow(saturate(abs(N.x*.82+N.z*.54)),12.);
    float3 enamel=k==5?float3(1.14,.73,.3):float3(.93,.97,1.);
    radiance+=enamel*(.065*fresnel+.28*gleam+.72*highlight)*(.79+.29*skylight-.44*night);
}
if(k==6)
{
    float grain=P.x*12.+P.y*13.+P.z*3.+.9*sin(12.*P.z+P.x*2.)+.52*cos(P.z*5.+P.x*21.);
    float vein=pow(saturate(.5+.5*cos(grain)),25.)*(.6+.4*sin(P.z*14.));
    radiance*=1.-.08*vein;
    radiance+=skyLight*.052*pow(gloss,10.);
}
if(k==7||k==9)
{
    float anisotropy=saturate(abs(dot(N,float3(.39,-.39,.73))));
    float vein=sin(116.*P.z+2.*cos(11.*P.y-8.*P.x)+.49*sin(P.x*30.+P.z*7.));
    if(k==7)radiance*=1.+.034*vein;
    radiance+=specTint*(.024*pow(anisotropy,6.)+.061*pow(gloss,15.)+
                  (k==9?.034:.012)*fresnel)*(1.-.7*night);
}
// Hearth and two out-of-frame sconces provide warm reflected light. Keep
// fill off the cold exterior. Small changes of intensity follow the flames.
float3 toFire=P-float3(2.49,2.55,.45);
float3 toCandle=P-float3(2.20,2.94,2.04);
float flicker=1.+.051*sin(4.4*t)+.029*sin(7.1*t+.7);
float heat=exp2(-1.67*dot(toFire,toFire))*winter*(.45+.42*night+.15*dusk)*flicker;
float candle=exp2(-3.1*dot(toCandle,toCandle))*(.45*night+.24*max(winter,dusk))*(1.+.058*sin(3.6*t));
float lamp=exp2(-.47*dot(P-float3(-2.5,1.95,1.53),P-float3(-2.5,1.95,1.53)));
float gold=lamp*(.46*night+.14*dusk);
radiance+=float3(1.26,.419,.098)*((.16+base)*heat+(.16+base)*candle+(.055+base)*gold);
return float4(max(radiance,0.),1.);
