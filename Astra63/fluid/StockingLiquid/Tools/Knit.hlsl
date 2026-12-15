// Plain nylon jersey. Cloth coordinates remain attached to the simulation.
// The micro tile covers 8 wales by 12 courses. All sampling is in linear space.
float2 p=Tex.xy;
float3 N=normalize(Nrm.xyz), V=normalize(Eye.xyz);
float3 dx=ddx(GetTranslatedWorldPosition(Parameters));
float3 dy=ddy(GetTranslatedWorldPosition(Parameters));
float2 px=ddx(p), py=ddy(p);
float orient=(px.x*py.y-px.y*py.x)<0 ? -1 : 1;
float3 U=normalize((dx*py.y-dy*px.y)*orient+1.e-9);
float3 D=normalize((dy*px.x-dx*py.x)*orient+1.e-9);
U=normalize(U-N*dot(U,N));
D=normalize(cross(N,U));
float nv=abs(dot(N,V));
float pale=Options.r;
float lift=Tint.r;
// Gauge stores two independently integrated edge length ratios. Area uses
// the cross product, so a sheared diamond does not behave like an open loop.
float2 spacing=clamp(Gauge.xy,.32,5.);
float area=clamp(Tint.g*(255./48.),.33,5.31);
float stress=saturate(1.-rcp(area));
float compression=saturate(1.-min(spacing.x,spacing.y));
// B encodes the original local circumference and the sign of the form.
// A close fit at the ankle gathers yarns. The wider thigh opens them slightly.
float bandFit=2.*Tint.b-1.;
float inward=sign(bandFit)*N.y;
float fit=clamp(abs(bandFit)*80./47.,.49,1.49);
float2 count=float2(512,1536);
float2 cell=p*count;
float4 longWave=Texture2DSample(Variation,VariationSampler,p*float2(2,3.7)+float2(.53,.17))-.5;
float4 slub=Texture2DSample(Variation,VariationSampler,p*float2(11,19))-.5;
float4 dust=Texture2DSample(Variation,VariationSampler,p*float2(4,7))-.5;
float4 pile=Texture2DSample(Variation,VariationSampler,p*float2(9,4))-.5;

// Low-frequency tension, fine needle wander, and course by course variation.
// The screen gradients are taken before the warp to preserve stable mip levels.
float2 uv=(cell+longWave.rg*2.47+slub.rg*.49)/float2(8,12);
float2 ax=px*count/float2(8,12), ay=py*count/float2(8,12);
float4 thread=Texture2DSampleGrad(Stitches,StitchesSampler,uv,ax*.91,ay*.91);
float2 footprint=fwidth(cell);
float fine=1-smoothstep(.16,.62,max(footprint.x,footprint.y));
// A second lookup lets the lifted portion of a loop slide over the recessed
// intersection in an oblique view. Derivatives stay in undeformed UV space.
float2 parallax=float2(dot(V,U),dot(V,D))*(thread.a-.48)*fine*(.012/max(.42,nv));
thread=Texture2DSampleGrad(Stitches,StitchesSampler,uv+parallax,ax*.97,ay*.97);
float2 slope=thread.rg*2-1;
float castOn=1-smoothstep(.060,.061,p.y);
float piping=1-smoothstep(.00023,.00104,min(abs(p.y-.052),abs(p.y-.057)));
float rib=cos(cell.x*3.14159265)*(1-smoothstep(.36,1.03,footprint.x));
float weight=1+.094*longWave.r+.054*slub.y+.078*dust.b+.042*pile.a;
float yarn=thread.b;
float4 waleLines=Texture2DSample(Variation,VariationSampler,p*float2(3.,.58)+.147)-.5;
float4 courseLines=Texture2DSample(Variation,VariationSampler,p*float2(.42,4.))-.5;
weight+=.16*waleLines.b+.075*courseLines.a+.094*waleLines.r;
// Uncrimp across a filament before stretching it. The same material-space
// pitch widens with the mesh but the filament's projected width stays bounded.
float2 acrossWeight=(slope*slope+.024)/(.048+dot(slope,slope));
float normalScale=sqrt(dot(acrossWeight,spacing*spacing));
float uncrimp=saturate(1.-rcp(max(.45,normalScale)));
float yarnEdge=.105+.51*uncrimp+.17*stress;
float blurEdge=.176+.25*(1.-fine);
float fibers=lerp(saturate(yarn*1.42),smoothstep(yarnEdge-blurEdge,yarnEdge+blurEdge,yarn),.61);
float coverage=saturate(.48+(yarn-.42)*(.27*fine+.24));
float velour=(thread.a-.39)*.36+(.75*waleLines.b+.56*dust.b+.51*slub.b)*.26;
float open=smoothstep(.004,.095,lift);
float density=weight*(1.+.37*(coverage-.47)+.18*compression)*pow(fit,-.236);

// Tangential sheen is broad along the wale and subdued on the unlit side.
float grain=(dust.b*.70+pile.a*.58)*.109;
// A few narrow compression folds move with the knee and loosen when lifted.
float kneeLine=(p.y-.478)*96.+.43*sin(p.x*18.2)+.21*longWave.g;
float sideBend=smoothstep(.22,.91,abs(N.y))*(1.-smoothstep(.0,.49,lift));
float foldField=(.119*sideBend+.48*compression)*exp(-kneeLine*kneeLine*.191)
    *sin(5.*kneeLine+.32*kneeLine*kneeLine+longWave.r*1.95+.4*sin(p.x*78.));
float3 Y=normalize(N+U*(.245*slope.x+.063*slub.r+grain)+D*(.205*slope.y+grain*.73+foldField));
float3 K=normalize(float3(-.69,-.63,.54));
float3 F=normalize(float3(-.44,.81,.28));
float3 H=normalize(K+V);
float3 rimL=normalize(float3(.24,.86,.59));
float key=saturate(dot(Y,K)*.80+.21);
float fill=saturate(dot(Y,F)*.70+.31);
float contour=saturate(dot(Y,rimL));
float edge=pow(saturate(1-nv),3.);
float3 white=float3(1.,.945,.90);
float3 light=.084+white*key*.81+float3(.137,.151,.188)*fill;
float occ=(1.-.12*lift)*(1.-.32*smoothstep(.18,1.,-inward));
// Broad, weak cylinder reflections follow the local loop direction.
// At a grazing view several filaments are unresolved in each pixel.
float3 filament=normalize(U*(-slope.y)+D*slope.x+.025*D);
float axial=dot(H,filament);
float longitudinal=exp(-8.6*axial*axial)*pow(saturate(dot(Y,H)),3.8);
float silky=pow(saturate(dot(Y,H)),3.2)*exp(-7.1*pow(abs(dot(H,U)),2.));
float facing=saturate(.24+.76*key);
float haze=.0065*pow(saturate(dot(Y,normalize(V+F))),6.4)+.004*pow(contour,3.);
float fuzz=.62+thread.a*.73+.49*slub.b+.53*waleLines.b;
float sheen=(.019*silky+haze+fine*.009*longitudinal)*fuzz*facing;
sheen+=.009*edge*(.4+.6*contour)+.004*pow(saturate(dot(Y,normalize(V+rimL))),7.);
float3 scatter=(.002+sheen)*lerp(float3(1.,.956,.914),1.28.xxx,pale);

float2 projected=float2(dot(V,U),dot(V,D));
float crossView=(projected.x*projected.x+.001)/(.002+dot(projected,projected));
float transmission=Nylon.Transmission(nv,crossView,stress,open,density,fibers,fine,pale);
transmission*=1.-castOn*.95;
float3 backing=float3(.523,.271,.169)*(.18+.76*saturate(dot(N,K)*.78+.25));
backing*=1+.055*longWave.g+.075*dust.a+.07*slub.b;
float3 dye=lerp(float3(.0125,.011,.014),float3(.572,.541,.489),pale);
float3 fiber=dye*light*(.73+.72*thread.a+.21*grain);
// Preserve the actual background in game, whether it is the form, the
// opposite leg or the studio beyond the silhouette.
float3 col=FreeSpan?fiber:lerp(fiber,backing,transmission);
col=col*occ*(1.+velour*.48)+scatter;
col=lerp(col,light*dye*(.79+.13*rib+.48*thread.a)+scatter*.86,castOn);
col+=piping*(.016+.037*pale)*(.95+.18*rib);
// Refolded elastic at the welt and a denser, curved toe panel.
float topHem=1.-smoothstep(.0016,.0031,p.y);
float basting=abs(frac(p.x*256.+.28)-.5);
float needle=1.-smoothstep(.31,.38,basting);
float seam=1.-smoothstep(.00023,.00081,abs(p.y-.059));
col*=1.-.14*topHem;
col+=seam*(.013+.027*pale)*(.36+.64*needle);
float toeCurve=p.y+.062*cos(6.2831853*(p.x-.5));
float toe=smoothstep(1.000,1.0019,toeCurve);
float toeSeam=1.-smoothstep(.00064,.00205,abs(toeCurve-1.001));
col=lerp(col,fiber*(1.+.19*thread.a)+.79*scatter,toe*.74);
col*=1.-.23*toeSeam;
col+=.008*toeSeam*needle;

float opacity=FreeSpan?1.-transmission:1.;
opacity=lerp(opacity,1.,toe*.74);
// The bead leaves a continuous surface film over a slower per-stitch reservoir.
// Retain the covered nylon texture, even at the centre of a dark stain.
float3 absorbed=SoakMap.rgb*Options.y;
float3 wet=TraceMap.rgb*Options.y;
float3 tint=saturate(absorbed*(.73+.76*yarn+.30*slub.b));
float wash=saturate(max(wet.r,max(wet.g,wet.b)));
float edgeWet=smoothstep(.027,.77,wash);
float wick=saturate(max(tint.r,max(tint.g,tint.b)));
float3 ink=float3(.106,.0021,.0083)*(.37+.68*key);
col*=1-.39*wick;
col=lerp(col,ink*(.58+.43*thread.a+.09*dust.b),saturate(tint.g*.59));
col=lerp(col,float3(.34,.33,.31)*light,saturate(tint.b*.21));
float2 tilt=float2(ddx(wash),ddy(wash));
float3 grad=tilt.x*dx/max(dot(dx,dx),.00001)+tilt.y*dy/max(dot(dy,dy),.00001);
float3 filmN=normalize(N-.026*grad+.085*(slope.x*U+slope.y*D));
float3 R=reflect(-V,filmN);
float periphery=pow(saturate(1.-abs(dot(filmN,V))),3.);
float highlight=pow(saturate(dot(R,K)),58.)+.41*pow(saturate(dot(R,F)),84.);
float stripGlint=exp(-abs(R.z-.63)*45.)*smoothstep(.03,.56,-R.x);
float3 film=col*(1.-.34*wet.r)+wet.r*float3(.005,.009,.014);
film=lerp(film,ink*(.88+.39*thread.a+.12*dust.b),saturate(wet.g*.94));
film=lerp(film,float3(.38,.37,.35)*light*(.72+.49*thread.a),saturate(wet.b*.65));
col=film+edgeWet*(.004+.08*periphery+.13*highlight+.04*stripGlint)*(.76+.61*thread.a);
opacity=lerp(opacity,1.,saturate(wet.r*.22+wet.g*.82+wet.b*.75+wick*.14));

#if KNIT_SCATTER && SHADING_PATH_DEFERRED
// Split transmitted light between clear transmission (ordinary alpha)
// and a short forward-scattering lobe. Only the second part is filtered.
// The kernel widens in world units as the gap opens. It samples the opaque
// scene, never a baked image of the body, including along its silhouette.
float2 screen=GetViewportUV(Parameters);
float2 inverseSize=abs(float2(ddx(screen.x),ddy(screen.y)));
float blurCM=.012+.29*lift;
float2 widthPX=clamp(blurCM/max(.002,float2(length(dx),length(dy))),.5,10.);
float2 deltaUV=widthPX*inverseSize;
if(open>.001 && opacity<.994)
{
    float3 forwardLight=Behind.rgb*.12;
    const float2 directions[8]={float2(.35,.15),float2(-.35,-.15),float2(-.15,.35),float2(.15,-.35),
        float2(.72,-.62),float2(-.72,.62),float2(.62,.72),float2(-.62,-.72)};
    [unroll] for(int sampleIndex=0;sampleIndex<8;sampleIndex++)
    {
        float2 at=saturate(screen+deltaUV*directions[sampleIndex]);
        forwardLight+=.11*DecodeSceneColorForMaterialNode(ClampSceneTextureUV(ViewportUVToBufferUV(at),0));
    }
    float dispersed=(1.-opacity)*open*.78;
    col=(col*opacity+forwardLight*dispersed)/(opacity+dispersed);
    opacity+=dispersed;
}
#endif
#undef KNIT_SCATTER

// Free, frayed ends and partially surviving threads around a ladder.
float border=opened*exp(-abs(runDistance)*8.);
col*=1.-.41*border;
col+=.010*border*thread.a;
float cut=lerp(1.,saturate(strings*1.48),interior);
return float4(max(.0001,col),opacity*cut);
