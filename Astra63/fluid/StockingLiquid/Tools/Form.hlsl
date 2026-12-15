float3 n=normalize(Nrm.xyz);
float3 k=normalize(float3(-.69,-.63,.54));
float4 textureNoise=Texture2DSample(Variation,VariationSampler,Tex.xy*float2(3,6))-.5;
float3 v=normalize(Eye.xyz);
float key=.18+.76*saturate(dot(n,k)*.78+.25);
float3 color=float3(.523,.271,.169)*key*(1+.087*textureNoise.r+.079*textureNoise.b);
color+=.027*pow(saturate(dot(n,normalize(v+k))),9.);
float3 wet=TraceMap.rgb*Options.y;
color=lerp(color,color*.59,wet.r);
color=lerp(color,float3(.32,.012,.026)*key,wet.g);
color=lerp(color,float3(.84,.85,.89)*key,wet.b);
// A ladder belongs to the lifted knit. Its material coordinates no
// longer coincide with the backing when the user drags sideways.
return float4(color,1);
