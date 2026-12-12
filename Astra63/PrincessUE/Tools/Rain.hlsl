// The near curtain crosses the terrace. The far curtain falls behind
// the flowers. Distances are salon metres, time is frozen in Still mode.
if(Weather.y<.0001)return 0.;
float farRow=P.y>8.?1.:0.;
float gust=.054*sin(t*1.49+P.z*.54)+.019*cos(t*.97+.45*P.x);
float x=P.x+P.z*(.12+.026*farRow)+gust;
float column=x*(6.23+farRow*1.93);
float id=floor(column)+129.*farRow;
float2 speed=frac(float2(.1031,.11369)*id);
speed=frac((speed+33.33)*(speed.yx+speed));
float stream=(P.z+t*(2.53+1.57*speed.x))*1.47+speed.y*43.3;
float2 cell=float2(id,floor(stream));
float3 hash=frac(cell.xyx*float3(.1031,.11369,.13787));
hash+=dot(hash,hash.yzx+31.32);
hash=frac((hash.xxy+hash.yzz)*hash.zyx);
float dx=abs(frac(column)-(.12+.76*hash.x));
float dz=abs(frac(stream)-(.21+.58*hash.y));
float streak=(1.-smoothstep(.008,.057+.018*farRow,dx))*
            (1.-smoothstep(.016,.056+.119*hash.z,dz));
float fog=smoothstep(.05,1.41,P.z)*(.033+.051*farRow);
float3 cool=lerp(float3(.58,.75,.91),float3(.201,.369,.713),nightAmount);
float3 tint=lerp(cool,float3(1.02,.827,.716),.28*DayMix.b);
float strength=streak*(.21+.5*hash.y)*(.99-.37*farRow);
return float4(tint*(1.+.54*streak),saturate((fog+strength)*Weather.y)*smoothstep(.04,.48,P.z));
