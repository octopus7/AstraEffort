// Salon outdoor materials. P is in metres in the salon frame. Colors are linear.
// Pale stone and leaf washes retain their authored local value changes.
float3 gardenPigment = max(base, 0.0);
float gardenLight = dot(gardenPigment, float3(.2126,.7152,.0722));
float3 gardenColor = gardenPigment;
float gardenDepth = smoothstep(8.,36.,P.y);
float gardenNight = (h == 3) ? 1.0 : 0.0;
float gardenGold = (h == 2) ? 1.0 : 0.0;
float gardenDawn = (h == 0) ? 1.0 : 0.0;
float gardenOvercast = saturate(Weather.x);
float gardenRain = saturate(Weather.y);
float gardenSnow = saturate(Weather.z);
float gardenLamp = gardenNight+.57*gardenGold+.18*gardenDawn;
float3 gardenMist = lerp(float3(.553,.678,.792),float3(.316,.423,.539),gardenRain);
gardenMist = lerp(gardenMist,float3(.712,.789,.913),gardenSnow);
gardenMist *= lerp(float3(1.,1.,1.),float3(.175,.252,.442),gardenNight);
gardenMist *= lerp(float3(1.,1.,1.),float3(1.,.796,.825),gardenGold);

if (k == 30)
{
    // Keep the closest forest dark against the distant snowline. A bank
    // of low mist joins the two silhouettes without erasing the saddle.
    float farRidge = step(56.,P.y);
    float lowMist = 1.-smoothstep(4.1,8.1+farRidge*4.5,P.z);
    float3 ridgeAir = lerp(float3(.696,.844,.939),float3(.995,.771,.645),gardenDawn);
    ridgeAir = lerp(ridgeAir,float3(.981,.47,.313),gardenGold);
    ridgeAir = lerp(ridgeAir,float3(.076,.143,.295),gardenNight);
    gardenColor *= lerp(float3(1.,1.,1.),float3(.913,.525,.575),gardenGold);
    gardenColor *= lerp(float3(1.,1.,1.),float3(.068,.117,.241),gardenNight);
    gardenColor = lerp(gardenColor,ridgeAir,.063+.144*farRidge+.274*lowMist);
    gardenColor = lerp(gardenColor,gardenMist,(.346+.24*farRidge)*gardenOvercast+.137*gardenSnow);
    return float4(gardenColor,1.);
}

// Hand-blown glass has a pale centre by day and a candle behind it at night.
if (k == 29)
{
    float3 lampCentre = (P.x<0.) ? float3(-2.79,10.38,1.874) : float3(3.73,11.43,1.901);
    float2 pane = (P.xz-lampCentre.xz)*float2(6.4,5.4);
    float core = exp2(-2.81*dot(pane,pane));
    float flutter = .973+.027*sin(4.28*t+P.x)*sin(6.77*t+P.y);
    float3 bulb = lerp(float3(1.23,.462,.093),float3(1.79,1.19,.589),core)*flutter;
    float3 milkGlass = gardenPigment*(.87+.24*core)*(1.-.252*gardenOvercast);
    return float4(lerp(milkGlass,bulb,gardenLamp),1.);
}

// Hand-painted sky and distant woods share the same sheet. Break the wash
// above the treeline into slow, tapered cirrus and lit undersides.
if (k == 12)
{
    float gardenAir = smoothstep(4.0,8.7,P.z);
    float gardenAltitude = smoothstep(6.,23.,P.z);
    float gardenCloud = smoothstep(.66,1.,gardenPigment.r)
                       * (1.-smoothstep(.055,.27,gardenPigment.b-gardenPigment.r));
    float2 driftXZ = P.xz - float2(.134*t,.025*sin(.22*t));
    float2 curls = sin(driftXZ.x*float2(.58,1.57)+driftXZ.y*float2(.71,-.46));
    float veilZ = driftXZ.y-.083*driftXZ.x+dot(curls,float2(.181,.066));
    float windBreak = saturate(.53+.32*curls.x+.21*curls.y+.17*sin(3.47*driftXZ.x+2.16*veilZ));
    float veil = abs(veilZ-12.67);
    float wisp = saturate(exp2(-4.3*veil)+.59*exp2(-8.*abs(veilZ-12.30))
                       +.67*exp2(-2.8*abs(veilZ-17.7)))*windBreak;
    if (h == 1)
    {
        float3 gardenSky = lerp(float3(.694,.867,1.),float3(.161,.475,.915),gardenAltitude);
        if (s == 3) gardenSky *= float3(.825,.873,.985);
        if (s == 2) gardenSky = lerp(gardenSky,float3(1.,.615,.316),.36);
        gardenSky = lerp(gardenSky,float3(1.,.991,.969),saturate(.86*gardenCloud+.59*wisp));
        gardenColor = lerp(gardenPigment,gardenSky,.73*gardenAir);
    }
    else if (h == 0 || h == 2)
    {
        float3 gardenWash = lerp(float3(1.,.816,.585),float3(.364,.699,.994),gardenAltitude);
        if (h == 2)
        {
            // A band of apricot and dusty rose between low sun and lavender.
            gardenWash = lerp(float3(1.05,.471,.142),float3(.918,.285,.294),smoothstep(7.,16.,P.z));
            gardenWash = lerp(gardenWash,float3(.186,.18,.454),smoothstep(13.7,22.8,P.z));
        }
        float3 gardenSun = (h == 0) ? float3(1.,.93,.818) : float3(1.06,.643,.362);
        gardenWash = lerp(gardenWash,gardenSun,saturate(.59*gardenCloud+.71*wisp));
        float2 sunOffset = P.xz-float2(14.65,(h == 0) ? 11.57 : 10.72);
        float sunD2 = dot(sunOffset,sunOffset);
        gardenWash += float3(.502,.342,.146)*exp2(-.054*sunD2);
        gardenWash += float3(.563,.359,.258)*exp2(-.604*sunD2);
        float3 gardenHorizon = gardenPigment * ((h == 0) ? float3(1.,.898,.782) : float3(.977,.536,.401));
        gardenColor = lerp(gardenHorizon,gardenWash,gardenAir*.947);
    }
    else
    {
        float3 gardenNightSky = lerp(float3(.080,.144,.314),float3(.008,.017,.077),smoothstep(4.,19.,P.z));
        gardenNightSky += .029*gardenCloud*float3(.69,.88,1.);
        // Fixed star positions with independent twinkle.
        float2 gardenGrid = P.xz*.672;
        float2 gardenCell = floor(gardenGrid);
        float3 gardenHash = frac(gardenCell.xyx*float3(.1031,.11369,.13787));
        gardenHash += dot(gardenHash,gardenHash.yzx+19.19);
        gardenHash = frac((gardenHash.xxy+gardenHash.yzz)*gardenHash.zyx);
        float2 gardenStarOffset = abs((frac(gardenGrid)-.156-.688*gardenHash.xy)*1.4881);
        float gardenMagnitude = pow(gardenHash.z,3.);
        float gardenStarSize = .035+.073*gardenMagnitude;
        float gardenSparkle = (.72+.28*sin(t*(.65+gardenHash.y)+gardenHash.x*33.))
                            * (.11+.82*gardenMagnitude);
        float gardenPoint = 1.-smoothstep(.008,gardenStarSize,length(gardenStarOffset));
        float gardenSpike = exp(-58.*min(gardenStarOffset.x,gardenStarOffset.y)-9.*max(gardenStarOffset.x,gardenStarOffset.y));
        gardenNightSky += float3(.86,.941,1.)*gardenSparkle*(gardenPoint+gardenSpike*gardenMagnitude);
        // The same luminous limb clears the tree and muntins in both framings.
        float2 moon = (P.xz-float2(11.62,14.36))*.86;
        float orb = length(moon);
        float lunarHalo = exp2(-.094*orb*orb);
        gardenNightSky += float3(.081,.135,.327)*lunarHalo
                        + float3(.146,.213,.316)*exp2(-2.89*abs(orb-1.));
        if (orb < 1.05)
        {
            // Irregular basins painted into the highlands. A broken coastline
            // and a few brighter ejecta marks survive a 40-pixel projection.
            float2 q = moon + .065*sin(moon.yx*13.+moon*5.)+.023*sin(moon*29.+moon.yx*14.);
            float ocean = length((q+float2(.49,-.13))*float2(.854,.69))-.369;
            float north = length(q-float2(-.074,.413))-.267;
            float seas = min(length(q-float2(.387,.169))-.213,length(q-float2(.514,-.102))-.173);
            float mare = 1.-smoothstep(-.088,.065,min(ocean,min(north,seas)));
            float crater = length(moon-float2(-.176,-.578));
            float chalk = .086*exp2(-24.*abs(crater-.076))+.029*sin(29.*q.x+13.*q.y);
            float shade = .099*moon.y-.051*moon.x-.059*orb*orb+chalk;
            float3 moonPaint = lerp(float3(.925,.928,.902),float3(.534,.634,.749),mare)+shade;
            moonPaint += .083*smoothstep(.856,.984,orb);
            gardenNightSky = lerp(gardenNightSky,saturate(moonPaint),1.-smoothstep(.973,1.038,orb));
        }
        // One thin, blue veil drifts across the lower edge of the moon.
        float3 veilLight = float3(.112,.181,.331)+float3(.266,.326,.398)*lunarHalo;
        gardenNightSky = lerp(gardenNightSky,veilLight,.60*wisp);
        float3 gardenTrees = gardenPigment*float3(.062,.111,.25)+float3(.004,.014,.046);
        gardenColor = lerp(gardenTrees,gardenNightSky,gardenAir);
    }
    if (gardenOvercast > .001)
    {
        // Broad rolls of grey-violet raincloud. Use the existing painted
        // texture for fine brushwork, with the lower deck drifting faster.
        float2 billow = P.xz-float2(.238*t,0.);
        float roll = dot(curls,float2(.30,.142))+.098*sin(billow.x*2.17+billow.y*.38);
        float mantle = smoothstep(-.14,.57,roll+.26*gardenCloud+.11*windBreak);
        float trough = smoothstep(10.3,22.,billow.y+roll*2.14);
        float3 cloudSheet = gardenMist*(1.21-.491*trough-.237*mantle+.127*gardenCloud);
        float edgeLight = smoothstep(.024,.19,roll)*(1.-smoothstep(.19,.33,roll));
        cloudSheet += gardenMist*(.1*edgeLight+.088*wisp);
        gardenColor = lerp(gardenColor,cloudSheet,gardenOvercast*gardenAir);
    }
    gardenColor = lerp(gardenColor,gardenMist,.082*gardenSnow*gardenAir);
    return float4(gardenColor,1.);
}

// Three spatial scales of moving dapple. Use pre-displaced coordinates so
// a leaf and its veins retain their color as the canopy sways.
float gardenDapple = sin(2.35*P.x + 1.786*P.z + .25*sin(t*.89+P.y))
                   * cos(3.67*P.z + 1.13*P.y + .41*cos(.73*t+P.x))
                   + .297*sin(dot(P,float3(8.31,6.795,11.27))+.56*t);
gardenDapple *= 1.-.783*gardenOvercast;
float3 gardenSunDir = normalize(float3(.59,.20,(h == 2) ? .336 : .796));
float gardenLeafRoll = saturate(dot(N,gardenSunDir));
float gardenEdge = pow(1.-saturate(abs(dot(N,V))),3.);
float gardenShade = smoothstep(0.,.78,P.z);
if (k == 11)
{
    // Cooler folds contrast with the sunny, windward edge of the crown.
    float leafShade = saturate(.59-.42*gardenLeafRoll-.24*gardenDapple);
    gardenColor *= lerp(float3(1.105,1.08,.971),float3(.743,.862,.967),leafShade);
    gardenColor += float3(.094,.092,.061)*smoothstep(.85,1.17,gardenDapple)*gardenLeafRoll;
    gardenColor += (.023+.095*gardenGold)*(gardenEdge*gardenLeafRoll)*float3(1.,.915,.65);
    // Cooler, denser shadows under the close sprays enhance the separation
    // of the sunlit corollas from the softer colours of the lindens behind.
    float foreground = 1.-smoothstep(8.1,14.7,P.y);
    gardenColor *= 1.+foreground*(.146*gardenLeafRoll-.128*leafShade);
    gardenColor += float3(.071,.052,.026)*foreground*gardenEdge*gardenLeafRoll;
}
else if (k == 10)
{
    gardenColor *= .937 + .093*gardenLeafRoll;
    if (P.y > 41.)
    {
        // Keep the dome a step darker than the sky even in pale winter haze.
        float slate = smoothstep(.012,.17,gardenPigment.b-gardenPigment.r);
        gardenColor *= lerp(float3(1.,.986,.941),float3(.548,.717,.883),slate);
        gardenColor += float3(.148,.127,.091)*gardenLeafRoll;
    }
    // Grazing light on the swan's carved wing and the raised stone rim.
    if (P.y > 12.5 && P.y < 16. && abs(P.x-3.33) < 1.71)
        gardenColor *= .935+.156*gardenLeafRoll+.129*gardenEdge;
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
// Haze gathers low among the trees, leaving the palace roof distinct.
float gardenFog = .009+gardenDepth*(.096+.111*(1.-smoothstep(1.4,9.,P.z)));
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
    gardenFog += .053*gardenDepth;
    gardenColor += float3(.047,.082,.156)*gardenLeafRoll*gardenEdge*gardenShade;
}
float bank = 1.-smoothstep(.8,7.1,P.z);
gardenFog += (.062+.088*bank)*smoothstep(13.,26.,P.y);
gardenFog += (.219*gardenOvercast+.115*gardenRain+.177*gardenSnow)*gardenDepth;
gardenAirTint = lerp(gardenAirTint,gardenMist,saturate(gardenOvercast+.375*gardenSnow));
gardenColor *= 1.-float3(.307,.231,.136)*gardenOvercast;
gardenColor = lerp(gardenColor,gardenAirTint,saturate(gardenFog));
if (gardenSnow>.001)
{
    // Thin silver light across the upper planes of the winter garden.
    float flurryLight = .037+.128*saturate(N.z)*smoothstep(.12,.75,gardenLight);
    gardenColor = lerp(gardenColor,gardenMist,flurryLight*gardenSnow);
}

if (gardenRain>.001 && P.y<32.)
{
    // Damp leaves darken between glints. Horizontal stones retain broken,
    // stretched reflections of the sky and rings from individual drops.
    float shine = saturate(.52*gardenEdge+.51*gardenLeafRoll);
    float3 wet = gardenColor*float3(.652,.735,.808)+gardenMist*(.22*shine*shine*shine);
    if (P.z<.368 && abs(N.z)>.74)
    {
        float waterFilm = sin(9.7*P.x+4.4*P.y)+.52*sin(23.*P.x-12.*P.y)+.32*sin(42.*P.y);
        float film = smoothstep(-.44,.52,waterFilm);
        float2 cell = P.xy*3.2;
        float reach = frac(.95*t+dot(floor(cell),float2(.658,.372)));
        float ring = abs(length(frac(cell)-.5)-.43*reach);
        float rim = (1.-smoothstep(.012,.069,ring))*(1.-reach);
        wet = lerp(wet,gardenMist*(1.+.2*sin(35.*P.x)),.32*film);
        wet += (.165+.411*film)*gardenMist*rim;
    }
    gardenColor = lerp(gardenColor,wet,gardenRain);
}

if (gardenLamp>.001 && (k==10 || k==11))
{
    // Use the ray to the eye so the feathered glow hugs the glass in both
    // framings. Geometry in front of a lantern occludes the glow.
    float3 lampPos = (P.x<0.) ? float3(-2.79,10.38,1.874) : float3(3.73,11.43,1.901);
    float3 delta = lampPos-P;
    float3 ray = cross(delta,V);
    float halo = exp2(-11.4*dot(ray,ray))*smoothstep(-.12,.16,dot(delta,V));
    float pool = exp2(-1.42*dot(delta,delta));
    float bounce = .126*pool+.351*halo;
    gardenColor += float3(1.,.497,.13)*gardenLamp*bounce;
}

// Concealed blue light at the basin catches the carved wings and the
// undersides of the shell. The frozen pool keeps its cool reflected light.
if (k==10 && gardenNight>.001 && abs(P.x-3.33)<1.7 && abs(P.y-14.25)<1.7)
{
    float3 centre = P-float3(3.33,14.25,1.139);
    float glow = exp2(-.924*dot(centre,centre));
    float wings = smoothstep(1.55,1.88,P.z)*(.46+.54*gardenEdge);
    gardenColor += gardenPigment*float3(.17,.389,.534)*(glow+1.29*wings);
}

if (k == 13)
{
    // Vary the moving highlights along the actual stream. Radial distance
    // increases through the arc apex, height decreases below the basin lip.
    float jetRadius = length(P.xy-float2(3.33,14.25));
    float streamPhase = 24.*jetRadius-12.*P.z-7.7*t;
    float pulses = sin(streamPhase+.9*sin(P.y*6.));
    float ripples = sin(dot(P.xy,float2(10.8,26.4))+1.87*t)
                  * cos(dot(P.xy,float2(19.7,-14.6))-1.69*t);
    float froth = smoothstep(.458,.56,P.z);
    float fleck = smoothstep(.59,.98,lerp(ripples,.85*pulses+.34*ripples,froth));
    float3 reflection = lerp(float3(.695,.914,1.),float3(1.,.837,.528),gardenGold);
    gardenColor *= float3(.607,.845,.886)+.09*ripples;
    gardenColor += reflection*(.087+.176*gardenEdge+.81*fleck)*(1.-.355*gardenNight);
    float gleam = smoothstep(.58,.975,sin(streamPhase*1.15+P.x*4.8))*
                  smoothstep(.29,.93,cos(P.z*15.83+P.y*7.61-3.12*t));
    gardenColor += float3(.058,.32,.49)*gardenNight*(.56+.29*froth+.413*fleck);
    gardenColor += float3(.937,1.126,1.20)*gleam*(1.-.39*gardenRain);
}
if (k == 14)
{
    // Each box has a single authored glass tint. Leave some rooms unlit,
    // vary the candle colour, and reflect sky along the top of the glazing.
    float room = saturate((gardenPigment.b-.249)*2.59);
    float occupied = smoothstep(.116,.324,room);
    float shadeBand = .868+.132*sin(3.05*P.z+.51);
    float3 candle = lerp(float3(.914,.395,.113),float3(1.302,.997,.546),room);
    float3 unlit = gardenColor*float3(.44,.614,.768);
    gardenColor = lerp(gardenColor,lerp(unlit,candle*shadeBand,occupied),gardenLamp);
}
return float4(max(gardenColor,0.),1.0);
