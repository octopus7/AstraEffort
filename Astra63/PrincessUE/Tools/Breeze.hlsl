// Return a displacement in Unreal centimetres. Endpoints stay tied to the
// pelmet, trunk and stone basin. The motion-reduction preset is stationary.
if (fmod(Options.z,2.0)>.5) return 0.0;
float phase = t * 1.14 + 1.72*P.x + .68*P.y;
float gust = sin(phase) + .39*sin(1.63*phase-.72*P.z) + .24*cos(2.11*phase+P.z);
if(k==3)
{
    float veil=1.0-smoothstep(2.24,2.88,P.z);
    float freeEnd=1.0-smoothstep(.1,1.12,P.z);
    float wave=(.31+.69*freeEnd)*veil*(s==3?.085:1.-.91*saturate(Weather.y+Weather.z));
    return float3(-1.75*gust,.88*gust*sin(P.z*3.4+t*.5),.12*gust*gust)*wave;
}
if(k==11)
{
    float leaf=smoothstep(.17,2.1,P.z);
    float small=.22*sin(t*2.22+P.y*3.5+11.72*P.x+P.z*3.);
    return float3(.38*gust,2.41*gust+small,.58*gust+small)*leaf*(s==3?.34:1.)*(1.+.34*Weather.y);
}
if(k==13)return float3(0,0,.48*sin(t*2.46+P.x*9.0+P.y*4.9));
if(k==18)
{
    float rise=frac(Tint.r*37.+t*(.45+.36*Tint.r));
    return float3(0,2.6*sin(5.*rise+Tint.r*97.),(.21-P.z+rise*.45)*100.);
}
if(k==24)
{
    float a=UV.y*19.+t*(.87+.34*UV.y);
    float flight=sin(a*2.87)*.4+sin(a)*.6;
    float flap=lerp(.69+.57*sin(t*(21.+UV.y*8.)+UV.y*6.28),.77,nightAmount);
    float3 move=float3(8.*cos(a*.76),10.*sin(a),12.*flight+2.*sin(5.7*a));
    float shelter=saturate(Weather.y+Weather.z);
    return float3(abs(UV.x)*sin(flap),UV.x*(cos(flap)-1.),0.)+lerp(move,float3(0.,0.,-26.),nightAmount)-float3(0.,0.,212.*shelter);
}
if(k==23)
{
    float a=Tint.r*63.+t*.43;
    return float3(sin(a)*3.,cos(a)*4.+sin(a*1.53)*5.,8.*sin(a*.57));
}
return 0.0;
