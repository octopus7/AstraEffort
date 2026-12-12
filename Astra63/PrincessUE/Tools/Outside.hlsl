// Salon outdoor materials. P is in metres in the salon frame. Colors are linear.
// Pale stone and leaf washes retain their authored local value changes.
float3 gardenPigment = max(base, 0.0);
float gardenLight = dot(gardenPigment, float3(.2126,.7152,.0722));
float3 gardenColor = gardenPigment;
float gardenDepth = smoothstep(7.0,44.0,P.y);
float gardenNight = (h == 3) ? 1.0 : 0.0;
float gardenGold = (h == 2) ? 1.0 : 0.0;
float gardenDawn = (h == 0) ? 1.0 : 0.0;

// The fully painted far wood shares a canvas with the sky. Keep the low tree
// silhouettes intact while tinting the cloud band and the zenith separately.
if (k == 12)
{
    float gardenAir = smoothstep(4.0,8.7,P.z);
    float gardenAltitude = smoothstep(5.0,24.0,P.z);
    float gardenCloud = smoothstep(.66,1.0,gardenPigment.r)
                       * (1.0-smoothstep(.055,.27,gardenPigment.b-gardenPigment.r));
    float3 gardenSky = lerp(float3(.77,.915,1.0),float3(.246,.599,1.0),gardenAltitude);
    if (s == 3) gardenSky *= float3(.825,.873,.985);
    if (s == 2) gardenSky = lerp(gardenSky,float3(1.0,.615,.316),.42);
    gardenSky = lerp(gardenSky, float3(1.025,1.,.98), gardenCloud*.92);
    gardenColor = lerp(gardenPigment, gardenSky, .60*gardenAir);
    float2 gardenOrb = P.xz-float2(11.05,14.05);
    float gardenOrbRad = length(gardenOrb);
    if (h == 0 || h == 2)
    {
        float3 gardenLow = (h == 0) ? float3(1.05,.83,.61) : float3(1.12,.395,.158);
        float3 gardenHigh = (h == 0) ? float3(.465,.768,1.025) : float3(.285,.239,.51);
        float3 gardenWash = lerp(gardenLow,gardenHigh,gardenAltitude);
        float3 gardenSun = (h == 0) ? float3(1.0,.905,.76) : float3(1.18,.677,.375);
        gardenWash = lerp(gardenWash,gardenSun,.73*gardenCloud);
        float2 gardenSunVector = P.xz-float2(13.15,(h == 0) ? 11.35 : 9.66);
        gardenWash += float3(1.,.68,.305)*.65*exp(-.026*dot(gardenSunVector,gardenSunVector));
        float3 gardenHorizon = gardenPigment * ((h == 0) ? float3(1.,.898,.782) : float3(.977,.536,.401));
        gardenColor = lerp(gardenHorizon, gardenWash, gardenAir*.91);
    }
    if (h == 3)
    {
        float3 gardenLow = float3(.082,.152,.32);
        float3 gardenHigh = float3(.009,.019,.088);
        float3 gardenNightSky = lerp(gardenLow,gardenHigh,smoothstep(4.,19.,P.z));
        gardenNightSky += .049*gardenCloud*float3(.69,.88,1.);
        // Fixed star locations with independent twinkle. Bounds within each
        // cell prevent clipping at a tile edge as the camera pans or zooms.
        float2 gardenGrid = P.xz*.672;
        float2 gardenCell = floor(gardenGrid);
        float3 gardenHash = frac(float3(gardenCell.xyx)*float3(.1031,.11369,.13787));
        gardenHash += dot(gardenHash,gardenHash.yzx+19.19);
        gardenHash = frac((gardenHash.xxy+gardenHash.yzz)*gardenHash.zyx);
        float2 gardenStarOffset = (frac(gardenGrid)-.156-.688*gardenHash.xy)*1.4881;
        float gardenMagnitude = pow(gardenHash.z,3.);
        float gardenStarSize = .035+.073*gardenMagnitude;
        float gardenSparkle = (.72+.28*sin(t*(.65+gardenHash.y)+gardenHash.x*33.))
                            * (.11+.82*gardenMagnitude);
        float gardenPoint = 1.-smoothstep(.008,gardenStarSize,length(gardenStarOffset));
        float gardenSpike = exp(-58.*min(abs(gardenStarOffset.x),abs(gardenStarOffset.y))
                               -9.*max(abs(gardenStarOffset.x),abs(gardenStarOffset.y)));
        gardenNightSky += float3(.86,.941,1.0)*gardenSparkle*(gardenPoint+gardenSpike*gardenMagnitude);
        // The moon is placed in the wide section of the east window.
        gardenNightSky += float3(.228,.369,.659)*(.45*exp(-.047*gardenOrbRad*gardenOrbRad)
                                                   +.49*exp(-1.07*abs(gardenOrbRad-1.17)));
        float gardenDisk = 1.-smoothstep(1.126,1.206,gardenOrbRad);
        float gardenMare = smoothstep(.18,.49,
            .34*sin(gardenOrb.x*6.81-.23)*sin(gardenOrb.y*6.4)
            +.159*sin(dot(gardenOrb,float2(13.8,9.63))));
        float3 gardenLuna = float3(1.09,1.083,1.01) - gardenMare*float3(.079,.071,.053);
        gardenNightSky = lerp(gardenNightSky,gardenLuna,gardenDisk);
        float3 gardenTrees = gardenPigment*float3(.062,.111,.25)+float3(.004,.014,.046);
        gardenColor = lerp(gardenTrees,gardenNightSky,gardenAir);
    }
    return float4(gardenColor,1.);
}

// Three spatial scales of moving dapple. Use pre-displaced coordinates so
// a leaf and its veins retain their color as the canopy sways.
float gardenDapple = sin(2.35*P.x + 1.786*P.z + .25*sin(t*.89+P.y))
                   * cos(3.67*P.z + 1.13*P.y + .41*cos(.73*t+P.x))
                   + .297*sin(dot(P,float3(8.31,6.795,11.27))+.56*t);
float3 gardenSunDir = normalize(float3(.59,.20,(h == 2) ? .336 : .796));
float gardenLeafRoll = saturate(dot(N,gardenSunDir));
float gardenEdge = pow(1.-saturate(abs(dot(N,V))),3.);
float gardenShade = smoothstep(0.,.78,P.z);
if (k == 11)
{
    gardenColor *= .951+.085*gardenDapple+.103*gardenLeafRoll;
    gardenColor += (.023+.095*gardenGold)*(gardenEdge*gardenLeafRoll)*float3(1.,.915,.65);
}
else if (k == 10)
{
    gardenColor *= .969 + .056*gardenLeafRoll;
    // Soft shadows where the gravel, terrace and stone meet.
    if (P.z < .312)
    {
        float gardenUnderPool = 1.-smoothstep(1.48,2.02,length(P.xy-float2(3.18,14.13)));
        float gardenUnderRail = 1.-smoothstep(.09,.41,abs(P.y-(7.119+P.x*.109)));
        gardenUnderRail *= 1.-smoothstep(.598,.9,P.x);
        gardenColor *= 1.-.192*gardenUnderPool-.174*gardenUnderRail;
    }
}

// Preserve the falloff towards the estate, leaving the near hydrangeas crisp.
float3 gardenAirTint = float3(.737,.867,.923);
if (s == 0) gardenAirTint = float3(.987,.769,.798);
if (s == 2) gardenAirTint = float3(1.0,.721,.469);
if (s == 3) gardenAirTint = float3(.67,.837,1.);
float gardenFog = .018+.165*gardenDepth;
if (h == 0)
{
    gardenColor *= float3(1.043,.954,.894);
    gardenColor += float3(.078,.054,.027)*gardenShade*(.472+.531*gardenLeafRoll);
    gardenAirTint = lerp(gardenAirTint,float3(1.,.841,.678),.58);
    gardenFog += .051*gardenDepth+.021;
}
if (h == 2)
{
    gardenColor *= float3(.968,.518,.387);
    gardenColor += float3(.241,.102,.031)*(gardenLeafRoll+.54*gardenEdge)*(.41+.572*gardenShade);
    gardenAirTint = float3(.982,.431,.198);
    gardenFog += .042*gardenDepth;
}
if (h == 3)
{
    gardenColor = lerp(gardenColor,gardenLight.xxx,.231)*float3(.097,.154,.34);
    gardenColor += float3(.006,.012,.031)+float3(.025,.044,.112)*(gardenLeafRoll+.26*gardenEdge);
    gardenAirTint = float3(.081,.159,.316);
    gardenFog += .086*gardenDepth;
}
gardenColor = lerp(gardenColor,gardenAirTint,gardenFog);

if (k == 13)
{
    // Slow ripples on the reflecting pool and bright pulses over the jets.
    float gardenRipple = sin(dot(P.xy,float2(12.3,24.5))+t*1.55)
                       * cos(dot(P.xy,float2(19.7,-14.6))-t*1.845);
    float gardenFlux = sin(-32.8*P.z-4.03*t+5.3*P.x);
    float gardenFleck = pow(saturate(.51+.31*gardenRipple+.26*gardenFlux),5.);
    gardenColor += float3(.82,.964,1.)*(.117+.69*gardenFleck)*(1.-.49*gardenNight);
    gardenColor += float3(.102,.209,.31)*gardenEdge;
}
if (k == 14)
{
    float gardenLamp = gardenNight+.49*gardenGold+.13*gardenDawn;
    float gardenWindow = .848+.132*sin(floor(P.x*1.16)*4.976);
    gardenColor = lerp(gardenColor, float3(1.08,.634,.231)*gardenWindow,gardenLamp);
}
return float4(max(gardenColor,0.),1.0);
