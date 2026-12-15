#include "SurfaceModel.h"

namespace Knit
{
void FPaint::Clear()
{
    Pixels.Init(FColor::Black,W*H);
    Dirty=true;
}
void FPaint::Stroke(FVector2D A,FVector2D B,ELiquid Type,double Radius)
{
    if(FMath::Abs(A.X-B.X)>.5) A.X+=A.X<B.X?1.:-1.;
    A*=FVector2D(W,H);
    B*=FVector2D(W,H);
    double R=FMath::Clamp(Radius*(Type==ELiquid::Water?2.85:3.72),1.,9.);
    int Steps=FMath::Clamp(FMath::CeilToInt((B-A).Size()),1,60);
    for(int I=0;I<=Steps;I++)
    {
        FVector2D P=FMath::Lerp(A,B,double(I)/Steps);
        int X0=FMath::FloorToInt(P.X-R), X1=FMath::CeilToInt(P.X+R);
        int Y0=FMath::Max(0,FMath::FloorToInt(P.Y-R)),Y1=FMath::Min(H-1,FMath::CeilToInt(P.Y+R));
        for(int Y=Y0;Y<=Y1;Y++) for(int X=X0;X<=X1;X++)
        {
            double D=FVector2D::Distance(FVector2D(X+.5,Y+.5),P)/R;
            if(D>1) continue;
            auto& C=Pixels[Y*W+(X+W)%W];
            auto& Channel=Type==ELiquid::Water?C.R:(Type==ELiquid::Ink?C.G:C.B);
            Channel=FMath::Max(Channel,uint8(245*(1-D*D)));
        }
    }
    Dirty=true;
}
void FPaint::Dry()
{
    for(FColor& C:Pixels)
    {
        if(!(C.R|C.G|C.B)) continue;
        C.R=C.R>8?C.R-8:0;
        C.G=C.G>2?C.G-2:0;
        C.B=C.B>4?C.B-4:0;
        Dirty=true;
    }
}

void FStudy::Initialize()
{
    for(int L=0;L<2;L++) Cloth[L].Init(L);
    Clear();
    Grip=FHit();
    Offset=FVector::ZeroVector;
}
FHit FStudy::Hit(const FVector& Start,const FVector& Ray,double Distance) const
{
    FHit Result;
    for(int Leg=0;Leg<2;Leg++)
    {
        const FFabric& F=Cloth[Leg];
        auto Cast=[&](int A,int B,int C,FVector2D Origin,double Sign,bool Inner)
        {
            const auto& Points=Inner?F.Rest:F.Nodes;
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
        for(int Y=0;Y<Down;Y++) for(int X=0;X<Around;X++)
        {
            int A=FFabric::Index(X,Y),B=FFabric::Index(X+1,Y),C=A+Around,D=B+Around;
            if(Distance<8. && FVector::DistSquared(Start,F.Nodes[A])>FMath::Square(Distance+12.) &&
                (F.Size<=0 || FVector::DistSquared(Start,F.Rest[A])>FMath::Square(Distance+12.))) continue;
            Cast(A,B,C,FVector2D(X,Y),1,false);
            Cast(D,C,B,FVector2D(X+1,Y+1),-1,false);
            if(F.Size>0)
            {
                Cast(A,B,C,FVector2D(X,Y),1,true);
                Cast(D,C,B,FVector2D(X+1,Y+1),-1,true);
            }
        }
    }
    return Result;
}
int32 FStudy::Add(const FHit& Where,ELiquid Type,double Radius)
{
    if(!Where.Valid()) return -1;
    if(Drops.Num()>=128) Drops.RemoveAt(0);
    FDrop& D=Drops.AddDefaulted_GetRef();
    D.Id=++LastId;
    D.Type=Type;
    D.Leg=Where.Leg;
    D.UV=Where.UV;
    D.Inner=Where.Inner || Cloth[D.Leg].InOpening(D.UV);
    D.Radius=Radius>0?Radius:Random.FRandRange(.33f,.57f)*(Type==ELiquid::Gel?1.24:1.);
    D.RestTime=Random.FRandRange(.04f,.21f);
    auto S=Cloth[D.Leg].Sample(D.UV,D.Inner);
    D.P=S.P+S.N*D.Radius*.44;
    D.Outward=S.N;
    return D.Id;
}
FDrop* FStudy::Find(int32 Id)
{
    return Drops.FindByPredicate([Id](const FDrop& D){return D.Id==Id;});
}
void FStudy::Fly(FDrop& D,FVector Velocity,bool Stretch)
{
    D.Air=true; D.AirTime=0; D.Velocity=Velocity; D.Thread=Stretch;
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
void FStudy::Advance()
{
    ++TickCount;
    for(int L=0;L<2;L++) Cloth[L].Solve(Grip.Leg==L,Grip.UV,Offset);
    if(Feed && (FeedTime-=Step)<=0)
    {
        int L=Grip.Valid()?Grip.Leg:Random.RandRange(0,1);
        double U=Grip.Valid()?Grip.UV.X+Random.FRandRange(-.045f,.045f):Random.FRandRange(.36f,.64f);
        Add({L,{U,.075}},Kind);
        FeedTime=.124;
    }
    for(int I=Drops.Num()-1;I>=0;--I)
    {
        FDrop& D=Drops[I];
        FFabric& F=Cloth[D.Leg];
        // Small beads stay pinned until they merge or a pull overcomes local adhesion.
        const bool Clings=!D.Air && D.Radius<.225 && (Grip.Leg!=D.Leg || FVector2D::Distance(D.UV,Grip.UV)>.09);
        if(!Clings) D.Age+=Step;
        if(D.P.Z<-.6 || D.Age>32.)
        {
            Drops.RemoveAtSwap(I);
            continue;
        }
        if(D.Air)
        {
            D.AirTime+=Step;
            if(D.Thread && (D.AirTime>.17 || FVector::Distance(D.P,F.Sample(D.UV).P)>22.))
            { D.Thread=false; ++BreakCount; }
            D.Velocity.Z-=981*Step;
            FVector L=D.Velocity*Step;
            if(D.AirTime>.045 && !D.Thread)
            {
                auto Touch=Hit(D.P,L.GetSafeNormal(),L.Size()+.015);
                if(Touch.Valid() && Touch.UV.Y<.993)
                {
                    D.Air=false; D.Leg=Touch.Leg; D.Inner=Touch.Inner; D.UV=Touch.UV;
                    D.P=Touch.P; D.Velocity*=.08; D.RestTime=.02;
                    continue;
                }
            }
            D.P+=L;
            continue;
        }
        auto S=F.Sample(D.UV,D.Inner);
        FVector2D Old=D.UV;
        if(!Clings && D.Age>D.RestTime)
        {
            double Drag=D.Type==ELiquid::Water?5.4:(D.Type==ELiquid::Ink?7.9:12.4);
            FVector G(0,0,-154*FMath::Clamp(D.Radius/.44,.4,1.6));
            FVector Flow=FVector::VectorPlaneProject(G,S.N);
            double Grain=FMath::Sin(43*D.UV.X+18*D.UV.Y+.7*D.Id);
            Flow+=S.Du.GetSafeNormal()*(Grain*9.2);
            D.Velocity=FVector::VectorPlaneProject((D.Velocity+Step*Flow)/(1.+Drag*Step),S.N);
            D.UV+=S.Resolve(D.Velocity*Step);
            D.UV.X-=FMath::FloorToDouble(D.UV.X);
            D.UV.Y=FMath::Clamp(D.UV.Y,.001,.999);
            Paint[D.Leg*2+(D.Inner?1:0)].Stroke(Old,D.UV,D.Type,D.Radius);
        }
        if(!D.Inner && F.InOpening(D.UV))
        {
            auto Below=F.Sample(D.UV,true);
            if(FVector::Distance(S.P,Below.P)>.91) { Fly(D,D.Velocity,false);continue; }
            D.Inner=true;
        }
        S=F.Sample(D.UV,D.Inner);
        D.P=S.P+S.N*(D.Radius*.44);
        D.Outward=S.N;
        if(D.UV.Y>.997 || (S.N.Z<-.64 && D.Radius>.37 && !D.Inner && D.Age>.35))
            Fly(D,D.Velocity,D.Type==ELiquid::Gel);
    }
    if(TickCount%4==0) Merge();
    if(TickCount%30==0) for(auto& Layer:Paint) Layer.Dry();
}
void FStudy::Merge()
{
    for(int I=0;I<Drops.Num();I++)
    {
        auto& A=Drops[I];
        if(A.Air) continue;
        for(int J=Drops.Num()-1;J>I;J--)
        {
            const auto& B=Drops[J];
            if(A.Type!=B.Type || A.Leg!=B.Leg || A.Inner!=B.Inner || B.Air) continue;
            double U=FMath::Abs(A.UV.X-B.UV.X);
            if(FMath::Min(U,1-U)>.055 || FMath::Abs(A.UV.Y-B.UV.Y)>.045) continue;
            if(FVector::DistSquared(A.P,B.P)>FMath::Square(.79*(A.Radius+B.Radius))) continue;
            double V1=A.Radius*A.Radius*A.Radius,V2=B.Radius*B.Radius*B.Radius;
            A.Velocity=(A.Velocity*V1+B.Velocity*V2)/(V1+V2);
            A.Radius=FMath::Pow(V1+V2,1./3.);
            if(Selected==B.Id) Selected=A.Id;
            Drops.RemoveAtSwap(J);
        }
    }
}
}
