// Each pane has its own full-range coordinates. Keep the view to the garden
// open, with frost feathered just inside the bevel in winter.
float2 margin=min(UV,1.-UV);
float edge=min(margin.x,margin.y);
float cut=1.-smoothstep(.0,.018,edge);
float seam=exp2(-edge*32.);
float streak=frac(P.x*.67+P.z*.38+.22);
float stripe=smoothstep(.61,.64,streak)*(1.-smoothstep(.64,.89,streak));
float small=1.-smoothstep(.0,.015,abs(streak-.56));
float frost=0.;
if(s==3||Weather.z>.001)
{
    float2 a=P.xz*140.+P.y*11.;
    float f=.37*sin(a.x*.174+sin(a.y*.19))+.25*cos(.38*a.y+.84*sin(.21*a.x));
    float b=.5+.5*sin(.92*a.x+.51*a.y+1.2*sin(.36*a.y))*cos(.31*a.x-.72*a.y);
    float band=.057+.052*f+.029*b+.042*UV.y*UV.y;
    frost=(1.-smoothstep(.009,band+.014,edge))*(.54+.31*b)
          *(s==3?1.-Weather.y:.68*Weather.z);
}
float3 glint=lerp(float3(.88,1.,1.07),float3(1.27,.86,.57),DayMix.z);
glint=lerp(glint,float3(.56,.76,1.05),nightAmount);
float alpha=.013+.021*stripe+.016*small+.058*seam+.11*cut+.57*frost;
alpha*=1.-.35*nightAmount;
[branch] if(Weather.y>.001)
{
    // Use true pane coordinates in metres for the bead size. The sash
    // interrupts the moving trails at the edge of each piece of glass.
    float2 pane=float2(P.x*1.34536,P.z);
    float2 mist=exp2(-margin*13.);
    float haze=.029+.12*mist.x+.081*mist.y;
    float highlight=0., shadow=0.;
    [unroll] for(int layer=0;layer<2;layer++)
    {
        float scale=layer==0?1.:2.32;
        float lane=scale*(pane.x*6.7+3.4);
        float strip=floor(lane)+79.*layer;
        float speed=frac((strip+1.32)*.613);
        float shift=layer==0 ? t*(.31+.43*speed)+.083*sin(t*1.43+strip) : 0.;
        float phase=pane.y*scale*2.74+shift+53.72*speed;
        float2 cell=float2(strip,floor(phase));
        float3 hash=frac(cell.xyx*float3(.1031,.11369,.13787));
        hash+=dot(hash,hash.yzx+31.32);
        hash=frac((hash.xxy+hash.yzz)*hash.zyx);
        float curve=.031*sin(23.*P.z+91.*hash.z)+.019*sin(48.*P.z+hash.x*11.);
        float du=frac(lane)-(.17+.66*hash.x)-curve;
        float dv=frac(phase)-(.16+.40*hash.y);
        float r=.039+.064*hash.z*hash.z;
        float2 q=float2(du,dv*(layer==0?1.44:2.21))/r;
        float d2=dot(q,q);
        float rim=(1.-smoothstep(.44,1.42,d2));
        float2 spec=q-float2(-.28,.41);
        highlight+=rim*(.14+.59*exp2(-7.8*dot(spec,spec))+.22*smoothstep(.12,.91,-q.y));
        shadow+=rim*smoothstep(-.31,.71,-q.y)*.61;
        if(layer==0)
        {
            float tail=(1.-smoothstep(.009,.035,abs(du)))*smoothstep(.013,.063,dv)*(1.-smoothstep(.086,.362,dv));
            highlight+=.23*tail;
        }
    }
    float mask=Weather.y*smoothstep(.005,.046,edge);
    float dropAlpha=saturate(haze+highlight+shadow)*mask;
    float3 rainColor=lerp(float3(.51,.731,.912),float3(.136,.24,.446),nightAmount);
    float3 bead=rainColor*(haze+1.97*highlight+shadow*.03)/max(.001,haze+highlight+shadow);
    float combined=dropAlpha+alpha*(1.-dropAlpha);
    glint=lerp(glint,bead,dropAlpha/max(.001,combined));
    alpha=combined;
}
return float4(glint,alpha);
