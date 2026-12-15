// UV0 = height above the contact patch in cm, volume radius in cm.
// UV1 stores the contact normal. The shadow patches use their own local UVs.
float3 n=normalize(Nrm.xyz), v=normalize(Eye.xyz);
if(Tint.r>.9 && Tint.g>.9 && Tint.b<.1)
    return float4(.6,.92,.90,.84);
if(Tint.r<.1 && Tint.g>.9 && Tint.b>.9)
{
    float2 pointXY=Tex.xy;
    float2 shifted=pointXY-.37*Shape.xy;
    float shade=1-smoothstep(.42,1.57,length(shifted));
    float rimOcclusion=exp(-abs(length(pointXY)-.91)*9.);
    float focus=exp(-abs(length(shifted)-.97)*10.)*saturate(dot(pointXY,Shape.xy));
    return float4(.004+focus*float3(.088,.076,.063),saturate(.64*shade+.26*rimOcclusion+.085*focus));
}
float facing=dot(n,v);
if(facing<0.) return float4(0,0,0,0);
float nv=saturate(facing);
float3 R=reflect(-v,n);
bool stringGel=Tint.r>.9 && Tint.g>.9 && Tint.b>.9;
float dye=stringGel?0.:Tint.g;
float milk=stringGel?1.:Tint.b;
float indexOfRefraction=1.333+.037*dye+.085*milk;
float f0=(indexOfRefraction-1.)/(indexOfRefraction+1.);
float fresnel=f0*f0+(1.-f0*f0)*pow(1.-nv,5.);
float3 baseN=float3(Shape.xy,1.-abs(Shape.x)-abs(Shape.y));
float fold=saturate(-baseN.z);
baseN.xy+=float2(baseN.x>=0?-fold:fold,baseN.y>=0?-fold:fold);
baseN=normalize(baseN);
float heightCM=max(.0,Tex.x);
float radiusCM=max(.02,Tex.y);

// Trace a single Snell transmission to the plane tangent to the local knit.
// The SceneColor input also requests UE's pre-translucency scene color copy.
float3 through=refract(-v,n,1./indexOfRefraction);
float pathCM=min(heightCM/max(.19,dot(-through,baseN)),radiusCM*2.35);
float3 backPoint=GetTranslatedWorldPosition(Parameters)+through*pathCM;
float4 clipPoint=mul(float4(backPoint,1),ResolvedView.TranslatedWorldToClip);
float2 viewport=clipPoint.xy/max(.05,clipPoint.w)*float2(.5,-.5)+.5;
float2 sceneUV=ClampSceneTextureUV(ViewportUVToBufferUV(saturate(viewport)),0);
float3 fabric=Behind.rgb;
#if SHADING_PATH_DEFERRED
fabric=lerp(Behind.rgb,DecodeSceneColorForMaterialNode(sceneUV),.95);
#endif

// Opaque scene color omits translucent yarn when it lifts off the form.
// Recover that layer at the ray hit, in the same rest-space atlas as the
// surrounding cloth. Use explicit gradients through the curved meniscus.
float2 rayDx=ddx(YarnHit.xy), rayDy=ddy(YarnHit.xy);
if(abs(YarnPatch.x)>.5)
{
    float2 originTile=floor(float2(abs(YarnPatch.x)-.875,YarnPatch.y));
    float2 tileUV=YarnHit.xy+originTile;
    float2 repeatCount=float2(64.,128.);
    float2 yarnP=tileUV/repeatCount;
    float2 low=float2(2.,3.7);
    float2 high=float2(11.,19.);
    float4 warpLow=Texture2DSampleGrad(Variation,VariationSampler,yarnP*low+float2(.53,.17),
        rayDx*low/repeatCount,rayDy*low/repeatCount)-.5;
    float4 warpHigh=Texture2DSampleGrad(Variation,VariationSampler,yarnP*high,
        rayDx*high/repeatCount,rayDy*high/repeatCount)-.5;
    tileUV+=(warpLow.rg*2.47+warpHigh.rg*.49)/float2(8.,12.);
    float4 strand=Texture2DSampleGrad(Stitches,StitchesSampler,tileUV,rayDx*.80,rayDy*.80);
    float spread=saturate((frac(abs(YarnPatch.y))-.25)*2.);
    float resolved=1.-smoothstep(.32,.86,max(length(rayDx),length(rayDy))*11.);
    float isPale=YarnPatch.x<0.?1.:0.;
    float lifted=saturate(2.*(abs(YarnPatch.x)-1.-originTile.x));
    float baseCos=abs(dot(baseN,v));
    float strandDensity=1.65*(1.-spread*.94)+.49*(1.-lifted);
    float coat=1.-exp(-strandDensity/max(.48,baseCos));
    float yarnAmount=smoothstep(.008+.30*spread,.48+.24*spread,strand.b);
    yarnAmount=lerp(saturate(strand.b*1.42),yarnAmount,.61);
    coat=lerp(coat,saturate(.19+.82*yarnAmount-.16*spread),resolved*(.30+.48*spread));
    float frontCos=dot(baseN,normalize(float3(-.69,-.63,.54)));
    float keyN=saturate(.21+.80*frontCos);
    float3 yarnColor=lerp(float3(.014,.012,.015),float3(.575,.551,.504),isPale);
    yarnColor*=(.18+.84*keyN)*(.73+.72*strand.a);
    yarnColor+=.013*strand.a+.004+warpHigh.b*.004;
    // The opaque pass can still contain the original knit during the frame
    // that swaps the two material instances. Rebuild the contact backing
    // locally and reveal the real scene continuously as the gap opens.
    float sideFill=saturate(.31+.70*dot(baseN,normalize(float3(-.44,.81,.28))));
    float3 underKnit=float3(.535,.286,.187)*(.20+.8*saturate(.37+.70*frontCos)+.15*sideFill);
    underKnit*=1.+.055*warpLow.g+.07*warpHigh.b;
    float2 microSlope=strand.rg*2.-1.;
    float fuzz=saturate(.62+.3*microSlope.x-.22*microSlope.y+warpHigh.b);
    // Match the two-pass optical depth of the resting knit. Blending
    // opacities directly would leave bright holes under a newly lifted drop.
    float fullness=1.+.78*(.01+(strand.b-.42)*(.27*resolved+.24));
    fullness*=1.+.094*warpLow.r+.054*warpHigh.y;
    float fitted=exp(-2.10*fullness/(.25+.75*baseCos));
    fitted*=lerp(1.,1.27,isPale)*lerp(1.,.81+.66*(1.-yarnAmount),resolved);
    float3 inContact=lerp(yarnColor,underKnit,fitted)*(.78*YarnLight)+.004*fuzz;
    float3 hanging=lerp(fabric,yarnColor,coat)*lerp(.55,1.,YarnLight);
    fabric=lerp(inContact,hanging,lifted)*(.949+.126*strand.a)+(.003+.019*isPale)*fuzz;
}

// Two finite studio diffusers. Reflect the room with a dark horizon and
// a small bounce from the paper sweep. Water has no uniform white outline.
float3 key=normalize(float3(-.64,-.47,.69));
float3 side=normalize(float3(-.22,.91,.24));
float3 du=normalize(cross(key,float3(0,0,1)));
float3 dv=cross(du,key);
float3 su=normalize(cross(side,float3(0,0,1)));
float3 sv=cross(su,side);
float2 keyUV=float2(dot(R,du),dot(R,dv));
float2 sideUV=float2(dot(R,su),dot(R,sv));
float blur=.036+.066*milk+.056*saturate(.5-radiusCM);
float card=(1-smoothstep(.086-blur,.086+blur,abs(keyUV.x)))*
           (1-smoothstep(.33-blur,.33+blur,abs(keyUV.y)))*step(.6,dot(R,key));
float fill=(1-smoothstep(.072-blur,.072+blur,abs(sideUV.x)))*
           (1-smoothstep(.26-blur,.26+blur,abs(sideUV.y)))*step(.6,dot(R,side));
float soft=pow(saturate(dot(R,key)),44.)+.52*pow(saturate(dot(R,side)),63.);
float sky=saturate(.50+.56*R.z);
float3 room=lerp(float3(.012,.009,.009),float3(.29,.315,.346),sky*sky);
room+=.14*pow(saturate(-R.x),12.)+.022*pow(saturate(-R.z),6.);
float flag=smoothstep(-.06,.17,R.x)*pow(1.-abs(R.z),4.);
room*=1.-.87*flag;
float narrow=exp(-78.*abs(keyUV.x+.16))*smoothstep(.92,1.,dot(R,key));
float3 spec=room*fresnel+(card*(1.34-keyUV.y*1.44)+.091*soft+.22*narrow)*float3(1.,.954,.91)
    +fill*(.68+.83*sideUV.y)*float3(.87,.95,1.);

// Beer-Lambert extinction and the concentrated light near the lower meniscus.
float pool=pow(saturate(dot(R,normalize(float3(-.2,.27,-.94)))),8.);
float arc=exp(-abs(R.z+.82)*20.)*smoothstep(-.40,.74,-R.x+.31*R.y);
float thickness=saturate(pathCM/(radiusCM*1.6));
float shade=.62+.38*saturate(n.z*.5+.5);
float3 water=fabric*float3(.886,.935,.972)*(.24+.97*nv);
water+=float3(.005,.009,.014)*sky+float3(.22,.239,.26)*(.53*pool+.37*arc);
float3 ruby=(fabric+float3(.145,.001,.008))*exp(-float3(2.68,13.2,8.93)*pathCM);
ruby*=.24+.74*nv;
ruby+=float3(.30,.0016,.0074)*(.49*pool+.54*arc+.049*shade);
// Thin strands transmit more of the background than a pooled gel cap.
float gelPath=stringGel?max(.005,radiusCM*1.92*nv):pathCM;
float cloudy=1.-exp(-gelPath*3.8);
float3 pearl=lerp(fabric*float3(.82,.86,.89),float3(.55,.527,.49),.15+.82*cloudy);
pearl*=.23+.85*saturate(.41+dot(n,key)*.69);
pearl+=float3(.076,.079,.082)*pool+float3(.037,.041,.047)*pow(1.-nv,2.);
pearl+=.033*thickness+.11*arc;
float3 body=lerp(lerp(water,ruby,dye),pearl,milk);
float3 outColor=body*(1.-fresnel)+spec;
float alpha=saturate(.90+.08*dye+.065*milk+.38*fresnel+card+fill);
return float4(outColor,alpha);
