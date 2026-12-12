// A single Niagara emitter drives all four seasons. The real sprite depth
// keeps every petal behind the casements and the interior props.
float2 p=UV*2.-1.;
if(Weather.z>=.9999)
{
    float alpha=(1.-smoothstep(.26,.71,length(p)))*.88*smoothstep(.05,.44,P.z);
    return float4(float3(1.14,1.18,1.28)*(1.-.29*nightAmount),alpha);
}
float seed=sin(P.x*3.+P.y*1.9);
float angle=.81*P.z+.9*seed+.31*t;
p=float2(cos(angle)*p.x-sin(angle)*p.y,sin(angle)*p.x+cos(angle)*p.y);
float d=length(p);
float3 col;
float alpha;
if(s==0)
{
    p.x*=1.32;
    p.y+=.18;
    float petal=length(p)+.11*p.y+.28*exp2(-42.*p.x*p.x)*smoothstep(.02,.52,-p.y);
    alpha=1.-smoothstep(.67,.88,petal);
    col=lerp(float3(1.18,.72,.78),float3(.94,.23,.4),saturate(p.y+.23));
}
else if(s==1)
{
    float bright=.6+.4*sin(t*2.+P.x*3.15);
    alpha=bright*(exp2(-7.*d*d)*.46+.58*(1.-smoothstep(.08,.27,d)))*(.41+.59*nightAmount);
    col=float3(1.41,1.16,.45);
}
else if(s==2)
{
    float f=atan2(p.y,p.x);
    float edge=.62+.135*cos(5.*f)+.07*cos(11.*f);
    alpha=1.-smoothstep(edge-.1,edge+.1,d);
    col=lerp(float3(.85,.08,.017),float3(1.14,.57,.041),.5+.5*seed);
    col*=.82+.18*smoothstep(.01,.09,abs(p.x));
}
else
{
    alpha=(1.-smoothstep(.26,.71,d))*.88;
    col=float3(1.14,1.18,1.28);
}
// Spring petals, leaves and fireflies gradually give way to snowfall.
float flakes=(1.-smoothstep(.26,.71,d))*.88;
float seasonal=(s==3?0.:1.-saturate(Weather.z+Weather.y))*alpha;
float powder=flakes*Weather.z;
float coverage=seasonal+powder;
col=(col*seasonal*(s!=1?1.-.37*nightAmount:1.)+
     float3(1.14,1.18,1.28)*powder*(1.-.29*nightAmount))/max(.0001,coverage);
return float4(col,saturate(coverage)*smoothstep(.05,.44,P.z));
