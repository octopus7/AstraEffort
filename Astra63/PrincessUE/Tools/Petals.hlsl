// A single Niagara emitter drives all four seasons. The real sprite depth
// keeps every petal behind the casements and the interior props.
float2 p=UV*2.-1.;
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
    alpha=bright*(exp2(-7.*d*d)*.46+.58*(1.-smoothstep(.08,.27,d)))*(h==3?1.:.41);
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
return float4(col*(h==3&&s!=1?.63:1.),saturate(alpha)*smoothstep(.05,.44,P.z));
