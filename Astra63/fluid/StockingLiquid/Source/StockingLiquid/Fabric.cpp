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
    // Cuff compression and shallow, asymmetric bend creases in centimetres.
    const double Ankle=FMath::Exp(-FMath::Square((Z-13.5)/2.8));
    const double BackKnee=FMath::Exp(-FMath::Square((Z-48.6)/2.25))*FMath::Pow(.5-.5*Cos,1.35);
    const double Phase=Z+.34*FMath::Sin(2*Theta+.18*Z)+.21*Side*Sin;
    const double Creases=(.048*Ankle+.061*BackKnee)*(FMath::Sin(4.34*Phase)+.35*FMath::Cos(6.72*Phase));
    const double Welt=.093*FMath::Exp(-FMath::Square((Z-90.25)/.32))-.17*FMath::Exp(-FMath::Square((Z-91.8)/2.));
    const double Tibia=FMath::Exp(-FMath::Square((Z-34.)/10.)-FMath::Square((Sin-Side*.085)/.31))*FMath::Max(0.,Cos);
    const double Relief=Creases+Welt+.19*Tibia;
    double X=-Cos*(S(&FSection::Depth)+Relief)-.66*Knee;
    double Y=Sin*(S(&FSection::Width)+Relief)+Side*.18*Knee;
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
    Active.Reset(); MovingEdges.Reset(); Patch=FVector2D(-1,-1); HeldSteps=0;
    LastInterval=Step;
    Rest.Reserve(Around*(Down+1));
    for(int Y=0;Y<=Down;Y++)
        for(int X=0;X<Around;X++) Rest.Add(Form(Leg,double(X)/Around,double(Y)/Down));
    Nodes=Previous=Rest;
    Normal.SetNum(Nodes.Num());
    InverseSpan.SetNum(Nodes.Num());
    InvArea.SetNum(Nodes.Num()); RelativeArea.Init(1.f,Nodes.Num());
    Extension.Init(FVector2f::ZeroVector,Nodes.Num());
    Weights.Init(0.,Nodes.Num());
    Perimeter.Init(0.,Down+1);
    Edges.Reserve(Nodes.Num()*4);
    for(int Y=0;Y<=Down;Y++) for(int X=0;X<Around;X++)
    {
        const int A=Index(X,Y);
        auto Link=[&](int B){Edges.Add({A,B,FVector::Dist(Rest[A],Rest[B]),0});};
        Link(Index(X+1,Y));
        Perimeter[Y]+=Edges.Last().Length;
        const FVector Du=Rest[Index(X+1,Y)]-Rest[Index(X-1,Y)];
        const FVector Dv=Rest[Index(X,FMath::Min(Down,Y+1))]-Rest[Index(X,FMath::Max(0,Y-1))];
        InverseSpan[A]=FVector2f(float(1./Du.Size()),float(1./Dv.Size()));
        Normal[A]=(Du^Dv).GetSafeNormal();
        InvArea[A]=float(1./FMath::Max(1.e-9,(Du^Dv).Size()));
        if(Y==Down) continue;
        Link(Index(X,Y+1)); Link(Index(X+1,Y+1)); Link(Index(X-1,Y+1));
    }
    RestNormal=Normal;
    Backing=Rest;
    for(int I=0;I<Nodes.Num();++I) Backing[I]-=RestNormal[I]*.095;
    Refit(ShellBounds,Nodes);
    Refit(BackingBounds,Backing); BoundsDirty=false;
}

void FFabric::Refit(TArray<FBox>& Bounds,const TArray<FVector>& Points) const
{
    Bounds.SetNumUninitialized(BlockRows*BlockCols);
    for(int Y=0;Y<Down;Y+=Block) for(int X=0;X<Around;X+=Block)
    {
        FBox Box(ForceInit);
        for(int J=Y;J<=Y+Block;++J)
            for(int I=X;I<=X+Block;++I)
                Box+=Points[Index(I,J)];
        Bounds[(Y/Block)*BlockCols+X/Block]=Box.ExpandBy(.001);
    }
}

void FFabric::RefreshBounds() const
{
    if(BoundsDirty)
    {
        Refit(ShellBounds,Nodes);
        BoundsDirty=false;
    }
}

void FFabric::RebuildNormals()
{
    for(const int I:Active)
    {
        const int X=I%Around, Y=I/Around;
        const FVector Du=Nodes[Index(X+1,Y)]-Nodes[Index(X-1,Y)];
        const FVector Dv=Nodes[I+Around]-Nodes[I-Around];
        const FVector Area=Du^Dv;
        const double Magnitude=Area.Size();
        Normal[I]=Magnitude>1.e-8?Area/Magnitude:RestNormal[I];
        RelativeArea[I]=float(Magnitude*InvArea[I]);
        // UV1 carries independent wale and course strain. Lift is separate.
        const FVector2f Scale=InverseSpan[I];
        Extension[I]=FVector2f(float(Du.Size()*Scale.X-1.),float(Dv.Size()*Scale.Y-1.));
    }
    BoundsDirty=true;
    Dirty=true;
}

FVector2D FFabric::LocalExtension(FVector2D UV) const
{
    if(Recover<=0) return FVector2D::ZeroVector;
    double X=(UV.X-FMath::FloorToDouble(UV.X))*Around,Y=FMath::Clamp(UV.Y,0.,1.)*Down;
    int I=FMath::FloorToInt(X),J=FMath::Min(Down-1,FMath::FloorToInt(Y));
    // Use the triangle's barycentrics, exactly like UV1 in the material.
    const double U=X-I,V=Y-J;
    const FVector2D B(Extension[Index(I+1,J)]),C(Extension[Index(I,J+1)]);
    if(U+V<=1.) return FVector2D(Extension[Index(I,J)])*(1.-U-V)+B*U+C*V;
    return FVector2D(Extension[Index(I+1,J+1)])*(U+V-1.)+B*(1.-V)+C*(1.-U);
}

FSample FFabric::Sample(FVector2D UV,bool Inner) const
{
    double X=(UV.X-FMath::FloorToDouble(UV.X))*Around, Y=FMath::Clamp(UV.Y,0.,1.)*Down;
    int I=FMath::FloorToInt(X),J=FMath::Min(Down-1,FMath::FloorToInt(Y));
    double U=X-I,V=Y-J;
    int A=Index(I,J),B=Index(I+1,J),C=Index(I,J+1),D=Index(I+1,J+1);
    const auto& Grid=Inner?Backing:Nodes;
    const auto& Norm=Inner?RestNormal:Normal;
    const bool Low=U+V<=1;
    FVector Du=Low?Grid[B]-Grid[A]:Grid[D]-Grid[C];
    FVector Dv=Low?Grid[C]-Grid[A]:Grid[D]-Grid[B];
    FVector P=Low?Grid[A]+U*Du+V*Dv:Grid[D]+(U-1)*Du+(V-1)*Dv;
    FVector N=(Low ? Norm[A]*(1-U-V)+Norm[B]*U+Norm[C]*V :
        Norm[D]*(U+V-1)+Norm[B]*(1-V)+Norm[C]*(1-U)).GetSafeNormal();
    return {P,N,Du*Around,Dv*Down};
}
bool FFabric::InOpening(FVector2D UV) const
{
    if(Size<=0) return false;
    FVector2D Q=UV-Opening;
    Q.X-=FMath::RoundToDouble(Q.X);
    Q*=FVector2D(58.,96.);
    Q.X-=.060*FMath::Sin(Q.Y*2.9)+.037*FMath::Sin(Q.Y*8.1+.60)+.016*FMath::Sin(Q.Y*29.);
    Q.Y*=.625;
    Q.X/=(1.-.22*FMath::Clamp(FMath::Square(Q.Y/FMath::Max(.001,Size)),0.,1.));
    return Q.SizeSquared()<Size*Size;
}

void FFabric::PreparePatch(FVector2D Grip)
{
    // Geodesic support prevents the back of a narrow ankle following the hand.
    Patch=Grip; HeldSteps=0;
    Weights.Init(0.,Nodes.Num()); Active.Reset(); MovingEdges.Reset();
    TBitArray<> Enabled(false,Nodes.Num());
    double Circ=Perimeter[FMath::Clamp(FMath::RoundToInt(Grip.Y*Down),0,Down)];
    for(int Y=1;Y<Down;Y++)
    {
        const double Z=(double(Y)/Down-Grip.Y)*96.;
        if(FMath::Abs(Z)>30.) continue;
        const double Scale=(Circ+Perimeter[Y])*.5;
        for(int X=0;X<Around;X++)
        {
            int I=Index(X,Y);
            double Du=double(X)/Around-Grip.X;
            Du-=FMath::RoundToDouble(Du);
            double R=FMath::Sqrt(FMath::Square(Du*Scale)+.72*Z*Z);
            if(R>24.5 && Rest[I].Equals(Nodes[I],.00001)) continue;
            Active.Add(I); Enabled[I]=true;
            const double Core=FMath::Sqrt(R*R+1.44)-1.2;
            Weights[I]=FMath::Exp(-Core/7.8)*(1.-FMath::SmoothStep(15.,23.,R));
        }
    }
    // Include previously moving points when the user re-grips during recoil.
    for(int I=Around;I<Nodes.Num()-Around;++I)
    {
        if(!Enabled[I] && !Nodes[I].Equals(Rest[I],.00001)) { Active.Add(I); Enabled[I]=true; }
    }
    for(int I=0;I<Edges.Num();++I)
        if((Enabled[Edges[I].A] && Enabled[Edges[I].B]) ||
            (Edges[I].A<Around && Enabled[Edges[I].B]) ||
            (Edges[I].B>=Down*Around && Enabled[Edges[I].A])) MovingEdges.Add(Edges[I]);
}

void FFabric::Solve(bool Pull,FVector2D Grip,FVector Offset,double Interval)
{
    if(!Pull && Recover<=0) return;
    const double Ratio=Interval/Step;
    if(Pull)
    {
        if(Patch!=Grip || Recover<=0) PreparePatch(Grip);
        Recover=.48;
        double Dist=Offset.Size();
        if(Dist>17.5 && Grip.Y>.085 && Grip.Y<.9)
        {
            Exposure+=Interval;
            if(Exposure>.22 && (Size==0 || FVector2D::Distance(Opening,Grip)<.06))
            {
                if(Size==0) Opening=Grip;
                Size=FMath::Min(4.7,Size+Interval*(Dist-14)*.72);
            }
        }
        else Exposure=0;
        if(Offset.Equals(LastOffset,.00001)) ++HeldSteps;
        else { HeldSteps=0; LastOffset=Offset; }
        if(HeldSteps*Ratio>33.) return;
    }
    else
    {
        Exposure=0; Recover-=Interval; HeldSteps=0; Patch=FVector2D(-1,-1);
        if(Recover<=0)
        {
            Nodes=Previous=Rest; Normal=RestNormal;
            Extension.Init(FVector2f::ZeroVector,Nodes.Num());
            RelativeArea.Init(1.f,Nodes.Num());
            BoundsDirty=true;
            Patch=FVector2D(-1,-1); Dirty=true;
            return;
        }
    }
    // Match the roots of the damped spring recurrence at smaller time steps.
    // A 0.2x replay still integrates motion at 120 wall-clock samples per second.
    double Spring=Pull?.22:.20;
    double Momentum=(Pull?.55:.57)*(1.-Spring);
    if(Ratio!=1.)
    {
        const double Frequency=FMath::Acos((1.+Momentum-Spring)/(2.*FMath::Sqrt(Momentum)));
        Momentum=FMath::Pow(Momentum,Ratio);
        Spring=1.+Momentum-2.*FMath::Sqrt(Momentum)*FMath::Cos(Frequency*Ratio);
    }
    Momentum*=Interval/LastInterval;
    LastInterval=Interval;
    for(const int I:Active)
    {
        if(!Pull) Weights[I]=0;
        FVector Old=Nodes[I];
        Nodes[I]+=(Nodes[I]-Previous[I])*Momentum+(Rest[I]+Offset*Weights[I]-Nodes[I])*Spring;
        Previous[I]=Old;
    }
    // Compliant edge limits (XPBD). Wale and course extension are measured
    // after solving, so the local yarn spacing follows the actual deformation.
    const double Alpha=.82/(Ratio*Ratio);
    const double PinStrength=Ratio*Ratio;
    for(auto& E:MovingEdges) E.Lambda=0;
    for(int Iter=0;Iter<4;Iter++)
    {
        for(FEdge& E:MovingEdges)
        {
            FVector L=Nodes[E.B]-Nodes[E.A];
            double LenSq=L.SquaredLength(),Limit=E.Length*1.052;
            if(LenSq<=Limit*Limit || LenSq<1.e-10) continue;
            double Len=FMath::Sqrt(LenSq);
            double Change=(Limit-Len-Alpha*E.Lambda)/(2+Alpha);
            E.Lambda+=Change;
            FVector Corr=L*(Change/Len);
            Nodes[E.B]+=Corr; Nodes[E.A]-=Corr;
        }
        for(const int I:Active)
        {
            if(Weights[I]>.68)
                Nodes[I]=FMath::Lerp(Nodes[I],Rest[I]+Offset*Weights[I],PinStrength*FMath::Clamp((Weights[I]-.68)*2.,0.,.77));
            double In=(Nodes[I]-Rest[I])|RestNormal[I];
            if(In<0) Nodes[I]-=In*RestNormal[I];
        }
        for(int I=0;I<Around;++I) {Nodes[I]=Rest[I];Nodes[I+Down*Around]=Rest[I+Down*Around];}
    }
    RebuildNormals();
}
}
