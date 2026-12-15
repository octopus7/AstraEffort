float3 n=normalize(Nrm.xyz);
float key=.23+.77*saturate(dot(n,normalize(float3(-.81,-.52,.6))));
float3 color=float3(.56,.312,.20)*key+float3(.09,.22,.29)*pow(saturate(n.y),7);
float3 wet=TraceMap.rgb*Options.y;
color=lerp(color,color*.63+float3(.012,.044,.077),wet.r);
color=lerp(color,float3(.32,.012,.026)*key,wet.g);
color=lerp(color,float3(.84,.85,.89)*key,wet.b);
return float4(color,1);
