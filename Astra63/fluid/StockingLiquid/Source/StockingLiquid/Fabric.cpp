#include "SurfaceModel.h"

namespace Knit
{
namespace
{
// Horizontal sections in cm, from the display foot to the thigh cuff.
struct FSection { double Z,X,Depth,Width,Splay; };
constexpr FSection Profile[]={
    {0,-6.1,9.3,3.5,3.5},{1.2,-6.2,11.5,4.3,3.5},{2.6,-6.1,11.6,4.35,3.3},
    {4.0,-5.4,10.6,4.0,3},{5.6,-3.4,8,3.74,2.5},{8,-1.1,5.2,3.45,2.2},
    {11,.1,3.94,3.32,2.05},{14,.5,3.76,3.1,2.2},{18,.94,4.13,3.49,2.7},
    {25,1.4,5.37,4.62,3.1},{32,1.55,6.8,5.82,3.35},{36,1.02,7.18,6.02,3.12},
    {41,-.21,6.53,5.67,2.42},{45,-1.25,5.87,5.27,1.96},{49,-1.97,6.25,5.8,1.57},
    {52,-2.22,6.4,5.95,1.42},{55,-1.56,6.45,5.82,1.18},{59,-.97,7.03,6.38,1.14},
    {65,-.15,8.3,7.28,1.21},{73,.88,9.64,8.11,1.33},{81,1.35,10.8,8.96,1.56},
    {89,1.33,11.49,9.45,1.8},{94,1.26,11.58,9.57,1.94},{96,1.3,11.42,9.52,1.97}
};
FVector Form(int32 Leg,double U,double V)
{
    const double Z=96*(1-V);
    int32 I=0;
    while(I+2<UE_ARRAY_COUNT(Profile) && Profile[I+1].Z<Z) ++I;
    const auto& A=Profile[FMath::Max(0,I-1)];
    const auto& B=Profile[I];
    const auto& C=Profile[I+1];
    const auto& D=Profile[FMath::Min(int32(UE_ARRAY_COUNT(Profile))-1,I+2)];
    double Span=C.Z-B.Z, T=(Z-B.Z)/Span;
    auto S=[&](double FSection::*Member)
    {
        return FMath::CubicInterp(B.*Member,(C.*Member-A.*Member)*Span/(C.Z-A.Z),
            C.*Member,(D.*Member-B.*Member)*Span/(D.Z-B.Z),T);
    };
    double Theta=(U-.5)*2*UE_DOUBLE_PI;
    double Side=Leg==0?-1.:1.;
    double Sin=FMath::Sin(Theta),Cos=FMath::Cos(Theta);
    double Knee=FMath::Exp(-FMath::Square((Z-51.)/3.5))*FMath::Pow(FMath::Max(Cos,0.),6.);
    double HeelAngle=FMath::Clamp((14.-Z)/10.,0.,1.)*Side*.115;
    double X=-Cos*S(&FSection::Depth)-.78*Knee;
    double Y=Sin*S(&FSection::Width);
    return FVector(S(&FSection::X)+X*FMath::Cos(HeelAngle)+Y*FMath::Sin(HeelAngle)+Side*1.9,
        Side*(8.65+S(&FSection::Splay))+Y*FMath::Cos(HeelAngle)-X*FMath::Sin(HeelAngle),Z);
}
}

FVector2D FSample::Resolve(FVector Velocity) const
{
    const double A=Du.SquaredLength(), B=FVector::DotProduct(Du,Dv), C=Dv.SquaredLength();
    const double X=Du|Velocity,Y=Dv|Velocity;
    return FVector2D(C*X-B*Y,A*Y-B*X)/FMath::Max(1.e-6,A*C-B*B);
}

void FFabric::Init(int32 Leg)
{
    Rest.Reset(); Edges.Reset(); Size=0; Exposure=0; Recover=0; Dirty=true;
    for(int Y=0;Y<=Down;Y++)
        for(int X=0;X<Around;X++) Rest.Add(Form(Leg,double(X)/Around,double(Y)/Down));
    Nodes=Previous=Rest;
    Normal.SetNum(Nodes.Num());
    Weights.Init(0,Nodes.Num());
    for(int Y=0;Y<=Down;Y++) for(int X=0;X<Around;X++)
    {
        int32 A=Index(X,Y);
        auto Link=[&](int B){ Edges.Add({A,B,FVector::Dist(Rest[A],Rest[B]),0}); };
        Link(Index(X+1,Y));
        if(Y==Down) continue;
        Link(Index(X,Y+1)); Link(Index(X+1,Y+1)); Link(Index(X-1,Y+1));
    }
    RebuildNormals();
}
void FFabric::RebuildNormals()
{
    for(int Y=0;Y<=Down;Y++) for(int X=0;X<Around;X++)
    {
        Normal[Index(X,Y)]=FVector::CrossProduct(Nodes[Index(X+1,Y)]-Nodes[Index(X-1,Y)],
            Nodes[Index(X,FMath::Min(Down,Y+1))]-Nodes[Index(X,FMath::Max(0,Y-1))]).GetSafeNormal();
    }
    Dirty=true;
}
FSample FFabric::Sample(FVector2D UV,bool Inner) const
{
    double X=(UV.X-FMath::FloorToDouble(UV.X))*Around, Y=FMath::Clamp(UV.Y,0.,1.)*Down;
    int I=FMath::FloorToInt(X),J=FMath::Min(Down-1,FMath::FloorToInt(Y));
    double U=X-I,V=Y-J;
    int A=Index(I,J),B=Index(I+1,J),C=Index(I,J+1),D=Index(I+1,J+1);
    const auto& Grid=Inner?Rest:Nodes;
    const bool Low=U+V<=1;
    FVector Du=Low?Grid[B]-Grid[A]:Grid[D]-Grid[C];
    FVector Dv=Low?Grid[C]-Grid[A]:Grid[D]-Grid[B];
    FVector P=Low?Grid[A]+U*Du+V*Dv:Grid[D]+(U-1)*Du+(V-1)*Dv;
    FVector N=Inner ? FVector::CrossProduct(Du,Dv).GetSafeNormal() :
        (Low ? Normal[A]*(1-U-V)+Normal[B]*U+Normal[C]*V :
        Normal[D]*(U+V-1)+Normal[B]*(1-V)+Normal[C]*(1-U)).GetSafeNormal();
    if(Inner) P-=.14*N;
    return {P,N,Du*Around,Dv*Down};
}
bool FFabric::InOpening(FVector2D UV) const
{
    FVector2D Q=(UV-Opening)*FVector2D(58,88);
    return Size>0 && FVector2D(Q.X,.74*Q.Y).Size()<Size*(1+.05*FMath::Sin(3*(Q.X+Q.Y)));
}
void FFabric::Solve(bool Pull,FVector2D Grip,FVector Offset)
{
    if(!Pull && Recover<=0) return;
    if(Pull)
    {
        Recover=.48;
        double Dist=Offset.Size();
        if(Dist>17.5 && Grip.Y>.085 && Grip.Y<.9)
        {
            Exposure+=Step;
            if(Exposure>.22 && (Size==0 || FVector2D::Distance(Opening,Grip)<.06))
            {
                if(Size==0) Opening=Grip;
                Size=FMath::Min(4.7,Size+Step*(Dist-14)*.72);
            }
        }
        else Exposure=0;
    }
    else
    {
        Exposure=0; Recover-=Step;
        if(Recover<=0) { Nodes=Previous=Rest; RebuildNormals(); return; }
    }
    const FVector Base=Sample(Grip,true).P;
    for(int I=0;I<Nodes.Num();++I)
    {
        double D=FVector::Dist(Rest[I],Base);
        double Influence=Pull?FMath::Exp(-D/6.9)*FMath::Clamp((26.-D)/7.,0.,1.):0;
        Weights[I]=Influence;
        FVector Old=Nodes[I];
        Nodes[I]+=(Nodes[I]-Previous[I])*(Pull?.53:.51);
        Previous[I]=Old;
        Nodes[I]+=(Rest[I]+Offset*Influence-Nodes[I])*(Pull?.24:.21);
    }
    // Compliant edge limits (XPBD). Allow knit stretch, but distribute a local pull.
    for(FEdge& E:Edges) E.Lambda=0;
    for(int Iter=0;Iter<4;Iter++)
    {
        for(FEdge& E:Edges)
        {
            FVector L=Nodes[E.B]-Nodes[E.A];
            double Len=L.Size(),Limit=E.Length*1.065;
            if(Len<=Limit || Len<1.e-5) continue;
            double Alpha=1.15;
            double Change=(Limit-Len-Alpha*E.Lambda)/(2+Alpha);
            E.Lambda+=Change;
            FVector Corr=L*(Change/Len);
            Nodes[E.B]+=Corr; Nodes[E.A]-=Corr;
        }
        for(int I=0;I<Nodes.Num();I++)
        {
            if(I<Around || I>=Around*Down) {Nodes[I]=Rest[I];continue;}
            if(Weights[I]>.64)
                Nodes[I]=FMath::Lerp(Nodes[I],Rest[I]+Offset*FMath::Min(1.,Weights[I]*1.18),FMath::Clamp((Weights[I]-.64)*2.,0.,.79));
            FVector Radial=(Rest[I]-Rest[(I/Around)*Around+(I+Around/2)%Around]).GetSafeNormal();
            double In=(Nodes[I]-Rest[I])|Radial;
            if(In<0) Nodes[I]-=In*Radial;
        }
    }
    RebuildNormals();
}
}
