float2 uv=GetViewportUV(Parameters);
float2 delta=(uv-float2(.5,.46))*float2(1.65,1);
float halo=exp(-dot(delta,delta)*3.1);
float3 bg=lerp(float3(.008,.014,.025),float3(.075,.133,.192),halo);
bg+=float3(.012,.023,.04)*smoothstep(.65,1,uv.y);
float3 metal=lerp(float3(.013,.022,.032),float3(.09,.16,.194),saturate(Nrm.z*.6+.35));
float glint=pow(1-abs(dot(normalize(Nrm.xyz),normalize(Eye.xyz))),4);
metal+=glint*float3(.066,.135,.17);
return float4(Tint.r>.8?bg:metal,1);
