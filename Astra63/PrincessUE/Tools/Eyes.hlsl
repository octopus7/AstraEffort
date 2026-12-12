// Reconstructed from scene.js. Style = eye style, spiral angle, blush.
// The web effect paints its graphic marks in display space after sRGB encoding.
struct FInk
{
    float Edge(float d,float width) { return 1-smoothstep(-width,width,d); }
    float3 Linear(float3 v) { return pow(saturate((v+.055)/1.055),2.4); }
    float3 Heart(float3 base,float2 p,float side,bool pupil,float aa)
    {
        float2 q=float2(abs(p.x)-.493,.86*p.y+.365);
        float slope=(q.x+q.y)*.707107-.507;
        float d=length(q)-.507;
        if(q.x<0 && q.y>q.x*.24) d=max(slope,-length(float2(p.x,q.y+.1183)));
        else if(q.x>=0 && q.y>q.x) d=slope;
        p.x*=side;
        float3 ruby=lerp(float3(.83,.085,.32),float3(1,.47,.64),smoothstep(-.65,.77,p.y));
        ruby+=float3(.12,.08,.035)*(1-smoothstep(-.9,-.05,p.y));
        float gleam=length((p-float2(-.57,-.54))*float2(.79,1.24))-.136;
        float2 star=abs(p-float2(.50,-.24));
        ruby=lerp(ruby,float3(1,.98,.91),max(Edge(gleam,aa),Edge(sqrt(star.x)+sqrt(star.y)-.47,aa)));
        float3 rim=pupil ? float3(1,.93,.98) : float3(.63,.09,.26);
        return lerp(lerp(base,Linear(rim),Edge(d-.06,aa)),Linear(ruby),Edge(d+.037,aa));
    }
};
FInk fx;
float3 base=Pigment*Tint;
if (IS_IRIS)
{
    float2 p=(Pt*float2(107,88)-float2(44.8,43.3))/float2(18.3,19);
    float aa=max(.001,.58*max(length(ddx(p)),length(ddy(p))));
    return abs(Style.x-1)<.5 ? fx.Heart(base,p,sign(ddx(Pt.x)),true,aa) : base;
}
float2 delta=(abs(Pt-float2(.5,0))-float2(.110,.755))/float2(.052,.066);
base*=lerp(float3(1,1,1),float3(1,.51,.57),Style.z*exp(-dot(delta,delta)));
float y=Pt.y*513.5-326;
float x=sin((Pt.x-.5)*6.2831853)*(178-.22*y-.0013*y*y);
float2 p=float2(abs(x)-92,y+1)/float2(42,39);
float aa=max(.001,.58*max(length(ddx(p)),length(ddy(p))));
if(Style.x<1.5 || abs(Pt.x-.5)>.23 || abs(y)>85) return base;
if(Style.x<2.5) return fx.Heart(base,p,sign(x),false,aa);
if(Style.x<3.5)
{
    float r=length(p), tau=6.2831853, pitch=.385, turns=2.22;
    float angle=(atan2(p.y,p.x+.00001)-Style.y)/tau;
    float turn=angle+floor(r/pitch-angle+.5);
    if(turn>turns)turn-=1;
    float d=abs(r-pitch*turn), tip=turns*tau+Style.y;
    d=min(d,min(r,length(p-turns*pitch*float2(cos(tip),sin(tip)))));
    float3 paper=lerp(float3(.93,.88,.97),float3(1,1,1),smoothstep(-.9,.4,p.y));
    return lerp(lerp(base,fx.Linear(paper),fx.Edge(r-1,aa)),fx.Linear(float3(.235,.15,.245)),fx.Edge(d-.087,aa));
}
float2 a=float2(p.x+.78,abs(p.y)), b=float2(1.68,.63);
float t=saturate(dot(a,b)/dot(b,b));
float d=length(a-b*t)-lerp(.16,.083,t*t);
return lerp(base,fx.Linear(float3(.235,.13,.165)),fx.Edge(d,aa));
