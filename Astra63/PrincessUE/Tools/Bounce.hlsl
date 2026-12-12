// Match the character's key light to the salon. Preserve lash/ink and the
// original dress colors. Portrait-only captures receive neutral studio light.
if(Studio.z<.5)return Albedo;
int phase=(int)round(Studio.y);
float winter=Studio.x>2.5?1.:0.;
float3 n=SurfaceNormal.yxz;
float3 v=EyeDir.yxz;
float rim=pow(saturate(1.-abs(dot(n,v))),2.4);
float side=saturate(.5+n.x*.6+LocationCM.y*.011);
float tilt=saturate(.31+.54*abs(n.x)+.38*n.z);
float luma=dot(Albedo,float3(.22,.69,.09));
float reserve=smoothstep(.016,.14,luma);
float3 fill=1.;
float3 gleam=lerp(float3(1.,.85,.58),float3(.66,.85,1.),winter);
float strength=.125;
if(phase==0)
{
    fill=float3(1.,.948,.934);
    gleam=float3(1.12,.76,.51);
    strength=.178;
}
else if(phase==2)
{
    fill=float3(1.,.815,.737)+.048*side;
    gleam=float3(1.27,.64,.28);
    strength=.308;
}
else if(phase==3)
{
    float warm=side*(.22+.78*winter);
    float height=smoothstep(24.,150.,LocationCM.z);
    fill=lerp(float3(.51,.568,.84),float3(.91,.619,.545),warm)*(.81+.19*height);
    gleam=lerp(float3(.438,.678,1.21),float3(1.29,.593,.188),warm);
    strength=.307;
}
return max(0.,Albedo*fill+reserve*gleam*strength*rim*tilt);
