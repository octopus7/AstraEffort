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
if(s==3)
{
    float2 a=P.xz*140.+P.y*11.;
    float f=.37*sin(a.x*.174+sin(a.y*.19))+.25*cos(.38*a.y+.84*sin(.21*a.x));
    float b=.5+.5*sin(.92*a.x+.51*a.y+1.2*sin(.36*a.y))*cos(.31*a.x-.72*a.y);
    float band=.057+.052*f+.029*b+.042*UV.y*UV.y;
    frost=(1.-smoothstep(.009,band+.014,edge))*(.54+.31*b);
}
float3 glint=(h==2)?float3(1.27,.86,.57):(h==3)?float3(.56,.76,1.05):float3(.88,1.,1.07);
float alpha=.013+.021*stripe+.016*small+.058*seam+.11*cut+.57*frost;
return float4(glint,alpha*(h==3?.65:1.));
