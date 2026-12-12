// Salon, in metres. The opening on the right is a French door hinged at
// the inside corner. The other three lights and the transoms stay in place.
float morning=DayMix.r, dusk=DayMix.b, night=nightAmount;
float winter=s==3?1.:0., fall=s==2?1.:0., spring=s==0?1.:0.;
float sunStrength=1.-saturate(dot(Weather,float3(.74,.25,.43)));
// Match the sky and time weights used by the lamp halo in Accents.
float storm=saturate(dot(Weather,float3(.54,.46,.59)));
float lampOn=night+lerp(.32*dusk,.88*(1.-night),storm);
float3 dayTint=float3(.986,.996,1.) + spring*float3(.052,-.013,.009)
    +fall*float3(.079,-.026,-.086)+winter*float3(-.102,-.044,.073);
float3 skyLight=dayTint*(1.-.12*morning-.19*dusk);
skyLight=lerp(skyLight, float3(.155,.202,.376),night);
skyLight*=lerp(float3(1,1,1),float3(1.06,.84,.81),dusk);
// Cool skylight lingers beneath the cloud layer. Snow adds diffuse bounce
// while wet afternoons leave room for the warm practical lights.
skyLight*=1.-(1.-.60*night)*(Weather.x*float3(.23,.15,.056)
          +Weather.y*float3(.23,.205,.145)-Weather.z*float3(.05,.082,.125));
float3 beamColor=lerp(float3(1.04,.85,.624),float3(1.23,.484,.19),dusk);
beamColor=lerp(beamColor,float3(1.18,.77,.52),morning);
beamColor=lerp(beamColor,float3(.715,.83,1.05),winter*.68*(1.-dusk));
beamColor=lerp(beamColor,float3(.195,.356,.805),night);
beamColor=lerp(.91*skyLight,beamColor,sunStrength);
float3 lightDir=normalize(float3(.293-.64*morning-.52*dusk,1.,1.05-.403*morning-.572*dusk-.213*night));
float sidewall=5.4-P.y-.9*abs(P.x);
float gap=abs(abs(P.x)-1.18);
float skylight=exp2(-gap*gap*2.0-max(0.,sidewall)*.57);
float up=saturate(N.z);
float diffuse=saturate(.39+.6*dot(N,lightDir)+.15*up);
float falloff=smoothstep(.02,.46,P.z);
float3 ambient=skyLight*(.745+.13*falloff+.155*diffuse+.113*skylight);
float3 radiance=base*ambient;
// A controlled amount of in-scattering along window reveals.
radiance+=lerp(float3(.046,.052,.076),float3(.051,.038,.025),dusk)*skylight*(.27+diffuse)*(1.-.28*storm);
float fresnel=pow(1.-saturate(abs(dot(N,V))),3.);
float3 halfDir=normalize(lightDir+V+float3(.0001,.0001,.0001));
float gloss=saturate(dot(N,halfDir));
float3 specTint=lerp(float3(.82,.95,1.16),float3(1.15,.79,.4),.38+.42*dusk);
float tone=dot(base,float3(.22,.69,.09));
// A ray starting inside the V-shaped bay can leave through just one face.
// Its X at the apex plane gives the side before doing any pane work.
float sunPatch=0.;
float3 direct=0.;
float apex=5.4-P.y;
[branch] if(k==1||k==2||k==8||k==9||k==7||k==0)
{
    // No direct light hits the window wall itself or a point above the lintel.
    [branch] if(sidewall>.02 && P.z<3.54)
    {
        float side=P.x*lightDir.y+apex*lightDir.x>0.?1.:-1.;
        float distanceToPane=(apex-side*.9*P.x)/(lightDir.y+side*.9*lightDir.x);
        float u=side*(P.x+lightDir.x*distanceToPane)*1.345362;
        float z=P.z+distanceToPane*lightDir.z;
        float f=.012+.016*distanceToPane;
        float panel=smoothstep(.854-f,.854+f,u)*(1.-smoothstep(2.509-f,2.509+f,u));
        panel*=smoothstep(.572-f,.655+f,z)*(1.-smoothstep(3.44-f,3.52+f,z));
        float stile=side<0?1.7275:1.9212;
        float halfSplit=(u<stile)?(stile+.854)*.5:(stile+2.509)*.5;
        float hbar=min(min(abs(z-1.103),abs(z-1.575)),min(abs(z-2.045),abs(z-3.101)));
        bool doorOpen=(side>0 && s!=3 && Weather.y+Weather.z<.5);
        float openPanel=(doorOpen&&u<stile&&z<2.572)?1.:0.;
        float thin=min(hbar,abs(u-halfSplit));
        float w=.019+f*.52;
        float bars=(1.-.66*exp2(-thin*thin/(w*w))*(1.-openPanel));
        bars*=1.-.75*(1.-smoothstep(.026,.054+f,abs(u-stile)));
        bars*=1.-.82*(1.-smoothstep(.026,.079+f,abs(z-2.63)));
        float openDoor=1.-(doorOpen?.58:0.)*(1.-smoothstep(.04,.137+f,abs(u-.966)));
        float angle=1.-.51*saturate(-side*lightDir.x*3.4);
        sunPatch=panel*bars*openDoor*angle*smoothstep(.05,.50,distanceToPane)*sunStrength;
    }
    [branch] if(sunPatch>0.)
    {
        float wind=.39*sin(.78*t+P.x*2.)+.27*cos(.53*t+P.y);
        float leaf=sin(5.53*P.x-3.48*P.y+wind)*cos(3.7*P.x+8.5*P.y+wind)
                  +.47*sin(13.*P.x+.86*wind+14.42*P.y)+.25*cos(27.*P.x+wind);
        float shade=1.-(.33-.27*winter)*smoothstep(.14,1.10,leaf);
        float cloud=sin(1.32*P.x+.68*P.y-.19*t)+.45*sin(.84*P.y+.13*t-.92*P.x);
        shade*=1.-(.19+.42*Weather.x)*smoothstep(-.86,.94,cloud);
        sunPatch*=shade*(.74+.32*dusk+.15*morning-.24*winter-.26*night);
        direct=sunPatch*beamColor*(.172+.84*base)*(.33+.67*diffuse);
        radiance+=direct;
    }
}
if(k==1)
{
    // The broad reflection rolls off with distance from the panes. The
    // varnish picks up the oak's painted grain without another texture read.
    float side=-P.x*V.y-apex*V.x>0.?1.:-1.;
    float r=max(0.,(apex-.9*side*P.x)/max(.02,-V.y-.9*side*V.x));
    float a=side*(P.x-r*V.x), hPane=V.z*r;
    float reflection=smoothstep(.24,.94,a)*(1.-smoothstep(1.53,2.25,a))*
          smoothstep(.12,1.13,hPane)*(1.-smoothstep(2.98,4.09,hPane));
    float transom=smoothstep(.04,.42,abs(hPane-2.63));
    float varnish=(.31+fresnel)*(.72+.28*transom)*(.72+.28*saturate(4.*tone));
    radiance+=reflection*skyLight*float3(.153,.175,.201)*varnish;
}
if(k==2)
{
    float thread=smoothstep(.06,.26,base.r-base.b);
    radiance+=thread*beamColor*(.034+.091*sunPatch);
}
if(k==3)
{
    float folds=.13+.67*abs(N.x)+.29*fresnel;
    float shine=.33+skylight*1.18;
    float nap=pow(saturate(1.-abs(N.z+.19)),5.);
    radiance+=shine*(.014+.122*folds*folds+.045*nap)*beamColor*sqrt(max(.0,tone));
    radiance+=skyLight*(.047*pow(gloss,13.)+.024*fresnel);
}
if(k==4)
{
    float silk=smoothstep(.435,.655,tone)*(.29+.71*abs(N.x));
    radiance*=.94+.07*falloff;
    radiance+=skyLight*float3(.029,.021,.011)*silk;
}
if(k==5||k==8)
{
    float highlight=pow(gloss,k==5?19.:42.);
    float gleam=pow(saturate(abs(N.x*.82+N.z*.54)),12.);
    float3 enamel=k==5?float3(1.14,.73,.3):float3(.93,.97,1.);
    radiance+=enamel*(.065*fresnel+.28*gleam+.72*highlight)*(.79+.29*skylight-.44*night);
    if(k==5)
    {
        // Fine sky and lamp stripes across the curved brass hardware.
        float3 R=reflect(-V,N);
        float stripe=saturate(1.-4.7*abs(R.z-.32));
        float pin=saturate(1.-8.*abs(R.z+.29));
        radiance+=float3(1.,.79,.47)*(.34*stripe*stripe+.19*pin*pin)
                  *(.83-.54*night+.25*lampOn);
    }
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
    if(k==7)
    {
        float vein=sin(116.*P.z+2.*cos(11.*P.y-8.*P.x)+.49*sin(P.x*30.+P.z*7.));
        radiance*=1.+.034*vein;
    }
    else
    {
        // Blue pile catches silvery light at grazing angles. Spare the
        // walnut frame and pale embroidered flowers sharing this material.
        float velvet=smoothstep(.003,.071,base.b-base.r);
        float edge=1.-saturate(dot(N,V));
        radiance*=1.-velvet*.16*(1.-edge);
        radiance+=velvet*skyLight*float3(.082,.116,.161)*edge*edge*(.64+diffuse);
    }
    radiance+=specTint*(.024*pow(anisotropy,6.)+.061*pow(gloss,15.)+
                  (k==9?.034:.012)*fresnel)*(1.-.7*night);
}
// Hide each local light with its source. The walls and rug can stay visible.
[branch] if(FurnitureOn>.5)
{
    float flicker=1.+.051*sin(4.4*t)+.029*sin(7.1*t+.7);
    [branch] if(Hearth>0.)
    {
        float3 toFire=P-float3(2.55,2.57,.39);
        float heat=exp2(-1.64*dot(toFire,toFire))*Hearth*(.45+.45*night+.15*dusk+.21*Weather.z)*flicker;
        radiance+=float3(1.26,.419,.098)*(.16+base)*heat;
        if(k==1)
        {
            // The hearth mirrored below the floor leaves a warm, diffuse streak.
            float2 trace=toFire.xy-.39*V.xy/max(.075,V.z);
            float wash=exp2(-dot(trace*trace,float2(6.7,3.3)));
            radiance+=float3(.205,.064,.012)*wash*Hearth*flicker*(.63+.56*night+.82*Weather.z);
        }
    }
    float candleOn=.45*night+.24*max(winter,dusk)+.34*storm*(1.-night);
    [branch] if(candleOn>0.)
    {
        float3 toCandle=P-float3(2.20,2.94,2.04);
        float candle=exp2(-3.1*dot(toCandle,toCandle))*candleOn*(1.+.058*sin(3.6*t));
        radiance+=float3(1.26,.419,.098)*(.16+base)*candle;
    }

    // Light escaping the open shade falls on the spines and the chair.
    [branch] if(lampOn>0.)
    {
        float3 dl=P-float3(-2.094035,2.351840,1.738);
        float dist2=dot(dl,dl);
        float beam=smoothstep(.21,.74,-dl.z*rsqrt(.012+dist2));
        float spread=exp2(-.75*dist2)*(.145+.475*beam)+.47*exp2(-3.5*dist2);
        float incidence=saturate(.65-.47*dot(N,dl)*rsqrt(.04+dist2));
        radiance+=float3(1.13,.513,.157)*(.062+base)*lampOn*spread*incidence;
        if(k==25)
        {
            float silk=exp2(-114.*(dl.z+.031)*(dl.z+.031));
            radiance=lerp(radiance,base*float3(1.19,.84,.44)*(.85+.46*silk)+float3(.083,.031,.006),lampOn);
        }
        if(k==27)radiance=lerp(radiance,float3(1.65,1.11,.51),lampOn);
    }
    if(k==26)radiance+=float3(1.15,.69,.19)*(.061*fresnel+.39*pow(gloss,16.)+.19*lampOn*up);
    if(k==28)radiance=base*(1.5+.44*sin(6.*t+52.*P.x))+float3(.13,.003,0.);

    // Cool reflected light on porcelain at night, with an amber edge on
    // the side facing the winter hearth. The pool stops above the floor.
    [branch] if(night>0. && k!=1 && k!=2)
    {
        float3 tea=P-float3(1.395,.737,.86);
        float pool=exp2(-dot(tea*tea,float3(7.,7.,6.)))*night*smoothstep(.31,.63,P.z);
        float3 bounce=lerp(float3(.205,.268,.365),float3(.538,.248,.094),
                            Hearth*saturate(.60+.33*N.x+.21*N.y)*flicker);
        radiance+=pool*bounce*(base*(.9+.21*up)+.065*fresnel+(k==8?.071:.018));
    }
}
// SHADOW_PASS
return float4(max(radiance,0.),1.);
