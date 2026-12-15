#include "Async/ParallelFor.h"
#include "SurfaceModel.h"

namespace Knit
{
void FStudy::Initialize()
{
    for(int L=0;L<2;L++) Cloth[L].Init(L);
    Clear();
    Grip=FHit();
    Offset=FVector::ZeroVector;
}
namespace
{
double Cube(double R) {return R*R*R;}

double Wrap(double X) {return X-FMath::FloorToDouble(X);}
}

FHit FStudy::Hit(const FVector& Start,const FVector& Ray,double Distance) const
{
    FHit Result;
    for(int Leg=0;Leg<2;Leg++)
    {
        const FFabric& F=Cloth[Leg];
        F.RefreshBounds();
        auto Cast=[&](int A,int B,int C,FVector2D Origin,double Sign,bool Inner)
        {
            const auto& Points=Inner?F.Backing:F.Nodes;
            const FVector U=Points[B]-Points[A],V=Points[C]-Points[A], P=Ray^V;
            double Det=U|P;
            if(FMath::Abs(Det)<1.e-8) return;
            FVector T=Start-Points[A];
            double X=(T|P)/Det;
            if(X<0 || X>1) return;
            FVector Q=T^U;
            double Y=(Ray|Q)/Det;
            if(Y<0 || X+Y>1) return;
            double D=(V|Q)/Det;
            if(D<=.001 || D>=Distance) return;
            FVector2D UV=(Origin+Sign*FVector2D(X,Y))/FVector2D(Around,Down);
            if(!Inner && F.InOpening(UV)) return;
            Distance=D;
            Result={Leg,UV,Start+D*Ray,Inner};
        };
        const FVector Direction=Ray*Distance,End=Start+Direction;
        const FVector Inv=Direction.Reciprocal();
        auto Visit=[&](int PatchId,bool Inner)
        {
            const int StartX=(PatchId%BlockCols)*Block,StartY=(PatchId/BlockCols)*Block;
            for(int Y=StartY;Y<StartY+Block;Y++) for(int X=StartX;X<StartX+Block;X++)
            {
                int A=FFabric::Index(X,Y),B=FFabric::Index(X+1,Y),C=A+Around,D=B+Around;
                Cast(A,B,C,FVector2D(X,Y),1,Inner);
                Cast(D,C,B,FVector2D(X+1,Y+1),-1,Inner);
            }
        };
        for(int I=0;I<F.ShellBounds.Num();I++)
        {
            if(FMath::LineBoxIntersection(F.ShellBounds[I],Start,End,Direction,Inv)) Visit(I,false);
            if(F.Size>0 && FMath::LineBoxIntersection(F.BackingBounds[I],Start,End,Direction,Inv)) Visit(I,true);
        }
    }
    return Result;
}
int32 FStudy::Add(const FHit& Where,ELiquid Type,double Radius)
{
    if(!Where.Valid()) return -1;
    if(Drops.Num()>=128)
    {
        int I=Drops.IndexOfByPredicate([](const FDrop& D){return D.Residual;});
        Drops.RemoveAt(I==INDEX_NONE?0:I);
    }
    FDrop& D=Drops.AddDefaulted_GetRef();
    D.Id=++LastId;
    D.Type=Type;
    D.Leg=Where.Leg;
    D.UV={Wrap(Where.UV.X),FMath::Clamp(Where.UV.Y,.001,.999)};
    D.Inner=Where.Inner || Cloth[D.Leg].InOpening(D.UV);
    D.Radius=Radius>0?Radius:Random.FRandRange(.33f,.57f)*(Type==ELiquid::Gel?1.24:1.);
    D.RestTime=Random.FRandRange(.04f,.21f);
    D.Seed(Cloth[D.Leg]);
    return D.Id;
}
FDrop* FStudy::Find(int32 Id)
{
    return Drops.FindByPredicate([Id](const FDrop& D){return D.Id==Id;});
}
void FStudy::Fly(FDrop& D,FVector Velocity,bool Stretch)
{
    for(auto& A:D.Fluid)
    {
        A.V+=FVector3f(Velocity-D.Velocity);
        A.Pin=0;
    }
    D.Air=true; D.AirTime=0; D.SnapAt=-1.; D.Velocity=Velocity; D.Thread=Stretch;
    ++DetachCount;
    if(Stretch) ++ThreadCount;
}
void FStudy::Release()
{
    if(!Grip.Valid()) return;
    Cloth[Grip.Leg].Exposure=0;
    const auto& F=Cloth[Grip.Leg];
    for(FDrop& D:Drops)
    {
        if(D.Air || D.Inner || D.Leg!=Grip.Leg) continue;
        FVector Moved=F.Sample(D.UV).P-F.Sample(D.UV,true).P;
        // The bead retains its pre-release velocity as the stretched patch recoils.
        double Peel=Moved.Size()*D.Radius;
        if(Peel>(D.Type==ELiquid::Gel?1.52:.91))
        {
            Fly(D,D.Velocity+Moved.GetSafeNormal()*FMath::Min(28.,Peel*4.)+FVector(0,0,-4),D.Type==ELiquid::Gel);
        }
    }
    Grip=FHit();Offset=FVector::ZeroVector;
}
void FStudy::Clear()
{
    Drops.Reset(); Selected=-1;Feed=false;FeedTime=0;
    for(auto& Layer:Paint) Layer.Clear();
}
void FStudy::Repair()
{
    for(auto& F:Cloth) { F.Size=0; F.Exposure=0; }
}
void FStudy::Advance(bool Slow)
{
    const double Interval=Slow?Step*.2:Step;
    TransportTicks+=Slow?1:5;
    const bool Transport=TransportTicks>=5;
    if(Transport) {TransportTicks-=5;++TickCount;}
    for(int L=0;L<2;L++) Cloth[L].Solve(Grip.Leg==L,Grip.UV,Offset,Interval);
    if(Feed && (FeedTime-=Interval)<=0)
    {
        int L=Grip.Valid()?Grip.Leg:Random.RandRange(0,1);
        double U=Grip.Valid()?Grip.UV.X+Random.FRandRange(-.045f,.045f):Random.FRandRange(.36f,.64f);
        Add({L,{U,.075}},Kind);
        FeedTime=.124;
    }
    // Retain all samples at contact. From this step on they share the same
    // pressure and surface tension neighbourhood, even across the UV seam.
    Merge();
    const int InitialCount=Drops.Num();
    TArray<FVector2D,TInlineAllocator<128>> Start;
    for(const auto& D:Drops) Start.Add(D.UV);
    auto Solve=[&](int32 I)
    {
        auto& D=Drops[I];
        D.Age+=Interval;
        if(D.Residual && D.Age>6.)
        {
            const double Shrink=1.-.45*Interval;
            for(auto& A:D.Fluid) A.P=D.P+(A.P-D.P)*Shrink;
            D.SetRadius(D.Radius*Shrink);
        }
        // Bound the predicted travel between neighbour rebuilds. Very
        // fast motion in air is common to all samples in a ballistic group.
        const int Substeps=(!Slow && !D.Air && D.Age>=D.RestTime && (D.Radius>=.225 || D.Age<.16 || D.Joined<.25))?2:1;
        for(int Iter=0;Iter<Substeps;Iter++)
            D.SolveFluid(Cloth[D.Leg],Paint[2*D.Leg+int(D.Inner)],Interval/Substeps);
    };
    // Film and the moving solid are read-only until all islands finish.
    if(InitialCount>=4) ParallelFor(InitialCount,Solve);
    else for(int I=0;I<InitialCount;I++) Solve(I);
    for(int I=InitialCount-1;I>=0;--I)
    {
        if(Drops[I].Pieces>1 && !Drops[I].Air) Split(I);
        FDrop& D=Drops[I];
        FFabric& F=Cloth[D.Leg];
        if(D.P.Z<-.6 || D.Age>32. || (D.Residual && D.Radius<.021))
        {
            Drops.RemoveAtSwap(I);
            continue;
        }
        if(D.Air)
        {
            D.AirTime+=Interval;
            if(D.Thread && (D.AirTime>.17 || FVector::Distance(D.P,F.Sample(D.UV).P)>22.))
            {
                const auto Seat=F.Sample(D.UV);
                const double Sag=BridgeSag(FVector::Distance(D.P,Seat.P));
                D.SnapAt=D.AirTime;
                D.BreakPoint=FMath::Lerp(Seat.P,D.P,PinchAt)+FVector(0,0,-4.*Sag*PinchAt*(1.-PinchAt));
                D.Thread=false;
                ++BreakCount;
                if(Drops.Num()<128 && !F.InOpening(D.UV) && D.Radius>.19)
                {
                    const double RemnantRadius=FMath::Min(.12,D.Radius*.22);
                    const FHit Foot={D.Leg,D.UV};
                    D.SetRadius(FMath::Pow(Cube(D.Radius)-Cube(RemnantRadius),1./3.));
                    Add(Foot,ELiquid::Gel,RemnantRadius);
                    Drops.Last().Residual=true;
                    continue; // Add can reallocate Drops.
                }
            }
            const FVector Path=D.Velocity*Interval;
            if(D.AirTime>.045 && !D.Thread)
            {
                auto Touch=Hit(D.P-Path,Path.GetSafeNormal(),Path.Size()+.015);
                if(Touch.Valid() && Touch.UV.Y<.993)
                {
                    D.Air=false; D.Leg=Touch.Leg; D.Inner=Touch.Inner; D.UV=Touch.UV;
                    D.ContactTime=0.;
                    D.Velocity*=.08; D.RestTime=D.Age+.02;
                    D.MoveTo(Cloth[D.Leg]);
                }
            }
            continue;
        }
        auto S=F.Sample(D.UV,D.Inner);
        auto& Film=Paint[2*D.Leg+int(D.Inner)];
        FVector2D Shift=D.UV-Start[I];
        Shift.X-=FMath::RoundToDouble(Shift.X);
        const double Distance=(S.Du*Shift.X+S.Dv*Shift.Y).Size();
        if(Distance>.00001 && !D.Residual)
        {
            const double Wet=Film.Moisture(D.UV,D.Type);
            const double Deposit=D.Type==ELiquid::Water?.00078:(D.Type==ELiquid::Ink?.00104:.00119);
            const double Loss=Deposit*Distance*D.Radius*(1.-.77*Wet);
            Film.Stroke(Start[I],D.UV,D.Type,D.Radius,{S.Du.Size(),S.Dv.Size()},D.Velocity.Size(),!D.Inner);
            D.SetRadius(FMath::Pow(FMath::Max(Cube(FMath::Min(.092,D.Radius)),Cube(D.Radius)-Loss),1./3.));
        }
        if(!D.Inner && !D.Residual && D.Velocity.SizeSquared()<.64)
        {
            D.ContactTime+=Interval;
            if(Transport && D.ContactTime>.08 && (TickCount+D.Id)%12==0)
                Film.FeedStitches(D.UV,{S.Du.Size(),S.Dv.Size()},D.Type,D.Radius,D.ContactTime);
        }
        else D.ContactTime=0;
        if(!D.Inner && F.InOpening(D.UV))
        {
            auto Below=F.Sample(D.UV,true);
            if(FVector::Distance(S.P,Below.P)>.91) { Fly(D,D.Velocity,false);continue; }
            D.Inner=true;
            D.MoveTo(F);
        }
        if(D.UV.Y>.997 || (S.N.Z<-.64 && D.Radius>.37 && !D.Inner && D.Age>.35))
            Fly(D,D.Velocity,D.Type==ELiquid::Gel);
    }
    if(!Transport) return;
    for(int I=0;I<4;I++)
    {
        Paint[I].Dry(TickCount);
        if((I&1)==0) Paint[I].Wick(TickCount,Cloth[I/2]);
    }
}

void FStudy::Merge()
{
    for(int I=0;I<Drops.Num();I++)
    {
        auto& A=Drops[I];
        for(int J=Drops.Num()-1;J>I;J--)
        {
            auto& B=Drops[J];
            if(A.Type!=B.Type || A.Leg!=B.Leg || A.Inner!=B.Inner || A.Air!=B.Air || A.Thread || B.Thread) continue;
            if(!A.Touches(B)) continue;
            A.Fluid.Append(MoveTemp(B.Fluid));
            A.Age=FMath::Min(A.Age,B.Age);
            A.Residual&=B.Residual;
            A.RestTime=0;
            A.Joined=0;
            A.Summarize();
            if(Selected==B.Id) Selected=A.Id;
            Drops.RemoveAtSwap(J);
        }
    }
}

void FStudy::Split(int32 Index)
{
    auto& Body=Drops[Index];
    TMap<int32,int32> Sizes;
    int Largest=INDEX_NONE,MaxCount=0;
    for(const auto& A:Body.Fluid)
    {
        const int Size=++Sizes.FindOrAdd(A.Component);
        if(Size>MaxCount) {Largest=A.Component; MaxCount=Size;}
    }
    // Keep the camera on the main lobe. Detached liquid carries its own
    // positions, momentum and volume. At capacity wick excess into the yarn.
    TArray<FDrop> Children;
    TMap<int32,int32> Group;
    for(int I=Body.Fluid.Num()-1;I>=0;I--)
    {
        const auto& A=Body.Fluid[I];
        if(A.Component==Largest) continue;
        int32* Found=Group.Find(A.Component);
        if(!Found)
        {
            Found=&Group.Add(A.Component,Children.Num());
            auto& Part=Children.AddDefaulted_GetRef();
            Part.Leg=Body.Leg; Part.Inner=Body.Inner; Part.Type=Body.Type;
            Part.UV=A.UV; Part.Id=++LastId;
        }
        Children[*Found].Fluid.Add(A);
        Body.Fluid.RemoveAtSwap(I,EAllowShrinking::No);
    }
    Body.Summarize();
    Body.Pieces=1;
    for(auto& Part:Children)
    {
        Part.Summarize();
        Part.Residual=Part.Radius<.225;
        auto S=Cloth[Part.Leg].Sample(Part.UV,Part.Inner);
        Part.Outward=S.N;
        if(Drops.Num()<128) Drops.Add(MoveTemp(Part));
        else Paint[Part.Leg*2+int(Part.Inner)].Stroke(Part.UV,Part.UV,Part.Type,Part.Radius,
            {S.Du.Size(),S.Dv.Size()},0,!Part.Inner);
    }
}
}
