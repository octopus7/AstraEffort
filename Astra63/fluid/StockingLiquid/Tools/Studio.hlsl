// A matte cyclorama, gently graduated beyond the cloth silhouette.
float2 uv=GetViewportUV(Parameters);
float2 delta=(uv-float2(.445,.31))*float2(1.31,1.);
float halo=exp(-dot(delta,delta)*2.85);
float3 bg=lerp(float3(.014,.019,.026),float3(.163,.163,.166),halo);
bg+=float3(.030,.032,.037)*smoothstep(.56,1.16,uv.y);
float4 haze=Texture2DSample(Variation,VariationSampler,uv*float2(1.8,1))-.5;
bg*=1+.024*haze.r+.013*haze.b;
if(Tint.r>.8) return float4(bg,1.);

// The two forms are rigid. Project their soles onto the powder-coated plinth.
float2 xy=Tex.xy;
float2 left=xy-float2(-8.,-12.15);
float2 right=xy-float2(-4.2,12.15);
left.y-=.115*left.x;
right.y+=.115*right.x;
float2 measure=float2(1./11.67,1./4.42);
float feet=min(length(left*measure),length(right*measure));
float contact=1.-smoothstep(.72,1.39,feet);
float2 castOffset=float2(2.,1.6);
float castShadow=min(length((left-castOffset)*measure),length((right-castOffset)*measure));
float occlusion=1.-smoothstep(.4,2.04,castShadow);
float3 n=normalize(Nrm.xyz);
float glint=pow(1-abs(dot(n,normalize(Eye.xyz))),4.);
float3 coating=lerp(float3(.0075,.009,.012),float3(.062,.063,.070),saturate(n.z*.78+.16));
float4 speckle=Texture2DSample(Variation,VariationSampler,xy*.099)-.5;
float bevel=1.-smoothstep(.03,.24,abs(length(xy+float2(3.,0.))-27.17));
float3 plinth=coating*(1.+.081*speckle.b)+glint*float3(.048,.046,.045)+bevel*.038;
plinth*=1.-.59*contact-.32*occlusion;
return float4(plinth,1);
