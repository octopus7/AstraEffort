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

// Periodic, continuous variation in local wetting and yarn tension. Neighbouring
// drops see the same surface field, even when they cross the rear UV seam.
double ThreadField(FVector2D UV,int Columns,int Rows,int Salt)
{
    const double X=UV.X*Columns,Y=UV.Y*Rows;
    const int I=FMath::FloorToInt(X),J=FMath::FloorToInt(Y);
    const double U=FMath::SmoothStep(0.,1.,X-I),V=FMath::SmoothStep(0.,1.,Y-J);
    auto RandomCell=[&](int A,int B)
    {
        uint32 H0=uint32(A&(Columns-1))*0x9e3779b1u ^ uint32(B)*0x85ebca6bu ^ uint32(Salt)*0xdd31fc21u;
        H0=(H0^(H0>>16))*0x7feb352du;
        return double((H0^(H0>>15))&65535)*(2./65535.)-1.;
    };
    return FMath::Lerp(FMath::Lerp(RandomCell(I,J),RandomCell(I+1,J),U),
        FMath::Lerp(RandomCell(I,J+1),RandomCell(I+1,J+1),U),V);
}
double Wrap(double X) {return X-FMath::FloorToDouble(X);}

void Advect(FDrop& D,FSample& S,const FFabric& F,FPaint& Film,double Interval)
{
    const FVector2D Start=D.UV;
    const FVector2D Metric(S.Du.Size(),S.Dv.Size());
    const FVector TravelAxis=D.Velocity.SizeSquared()>1.?D.Velocity.GetSafeNormal():FVector::DownVector;
    const FVector2D Ahead=D.UV+S.Resolve(TravelAxis*(D.Radius*.84));
    const FVector2D Side=S.Resolve(S.Du.GetSafeNormal()*(D.Radius*.51));
    const double Wet=Film.Moisture(Ahead,D.Type);
    const double Bias=Film.Moisture(Ahead+Side,D.Type)-Film.Moisture(Ahead-Side,D.Type);
    const double Friction=D.Type==ELiquid::Water?5.35:(D.Type==ELiquid::Ink?7.72:12.26);
    const double Imprint=D.Inner?.22:1.;
    const double Adhesion=ThreadField(D.UV,16,38,5)*.19+ThreadField(D.UV,64,162,2)*.16;
    const double Drag=Friction*(1.+Imprint*Adhesion-.37*Wet);
    const double Pull=FMath::Clamp((D.Radius-.148)/.28,.20,1.51);
    const FVector Gravity(0,0,-158.*Pull);
    // Limit surface travel to approximately one millimetre per integration
    // interval. The film subsequently rasterizes the entire continuous path.
    const int Substeps=FMath::Clamp(FMath::CeilToInt((D.Velocity.Size()+2.)*Interval/.094),1,6);
    const double Dt=Interval/Substeps;
    double Length=0.;
    for(int I=0;I<Substeps;++I)
    {
        const double Grain=ThreadField(D.UV,32,57,1)*29.+ThreadField(D.UV,128,201,4)*14.;
        const double Steer=Imprint*Grain+64.*Bias;
        FVector Force=Gravity+S.Du.GetSafeNormal()*Steer;
        D.Velocity=FVector::VectorPlaneProject((D.Velocity+Dt*Force)/(1.+Drag*Dt),S.N);
        const FVector Movement=D.Velocity*Dt;
        D.UV+=S.Resolve(Movement);
        D.UV.X=Wrap(D.UV.X);
        D.UV.Y=FMath::Clamp(D.UV.Y,.001,.999);
        Length+=Movement.Size();
        S=F.Sample(D.UV,D.Inner);
    }
    if(Length<.00001) return;
    const double Deposit=D.Type==ELiquid::Water?.00078:(D.Type==ELiquid::Ink?.00104:.00119);
    const double Loss=Deposit*Length*D.Radius*(1.-.77*Wet);
    Film.Stroke(Start,D.UV,D.Type,D.Radius,Metric,D.Velocity.Size(),!D.Inner);
    // Volume is proportional to r^3. Less is deposited on a saturated path.
    D.Radius=FMath::Pow(FMath::Max(Cube(FMath::Min(.092,D.Radius)),Cube(D.Radius)-Loss),1./3.);
    D.UntilPin-=Length;
}

FDrop Residue(FDrop& Parent,const FSample& S,const FFabric& F)
{
    // Peel a very small part of the tail onto a dry stitch. This local stream
    // is independent of the random stream for user-created drops.
    FRandomStream RNG(int32(uint32(Parent.Id)*982451653u+uint32(Parent.Shed)*179426549u));
    Parent.Shed++;
    Parent.UntilPin=RNG.FRandRange(4.2f,12.7f);
    FDrop Child;
    Child.Type=Parent.Type; Child.Leg=Parent.Leg; Child.Inner=Parent.Inner;
    Child.Radius=FMath::Min(Parent.Radius*.26,double(RNG.FRandRange(.043f,.093f)));
    Child.Residual=true;
    const FVector Back=-Parent.Velocity.GetSafeNormal();
    const FVector Across=(Back^S.N).GetSafeNormal();
    const FVector Offset=Back*Parent.Radius*(1.83+Parent.Elongation)
        +Across*Parent.Radius*RNG.FRandRange(-.59f,.59f);
    Child.UV=Parent.UV+S.Resolve(Offset);
    Child.UV.X=Wrap(Child.UV.X);
    Child.UV.Y=FMath::Clamp(Child.UV.Y,.001,.999);
    auto Seat=F.Sample(Child.UV,Child.Inner);
    Child.P=Seat.P+Seat.N*(.44*Child.Radius);
    Child.Outward=Seat.N;
    Parent.Radius=FMath::Pow(Cube(Parent.Radius)-Cube(Child.Radius),1./3.);
    return Child;
}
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
    D.UntilPin=3.8+.19*((D.Id*13)%31);
    D.Type=Type;
    D.Leg=Where.Leg;
    D.UV={Wrap(Where.UV.X),FMath::Clamp(Where.UV.Y,.001,.999)};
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
    TArray<FDrop,TInlineAllocator<8>> PinnedDrops;
    for(int I=Drops.Num()-1;I>=0;--I)
    {
        FDrop& D=Drops[I];
        FFabric& F=Cloth[D.Leg];
        // Small beads stay pinned until they merge or a pull overcomes local adhesion.
        FVector2D GripDelta=D.UV-Grip.UV;
        GripDelta.X-=FMath::RoundToDouble(GripDelta.X);
        const bool Clings=!D.Air && D.Radius<.225 && (D.Residual || Grip.Leg!=D.Leg || GripDelta.Size()>.09);
        if(!Clings || D.Residual) D.Age+=Interval;
        if(D.Residual && D.Age>6.) D.Radius*=1.-.45*Interval;
        // Damped capillary mode. A fast meniscus elongates, then oscillates
        // briefly on coalescence or detachment instead of snapping to a sphere.
        const double Speed=FMath::Min(1.,D.Velocity.Size()/24.);
        const double Target=D.Air?.055+Speed*.056:
            (.032+Speed*(D.Type==ELiquid::Gel?.97:(D.Type==ELiquid::Water?.36:.48)));
        const double Rate=(D.Type==ELiquid::Gel?18.:31.)/FMath::Sqrt(FMath::Max(.45,D.Radius/.46));
        const double Damping=D.Type==ELiquid::Gel?1.42:1.04;
        D.ElongationRate+=Interval*((Target-D.Elongation)*Rate*Rate-Damping*Rate*D.ElongationRate);
        D.Elongation=FMath::Clamp(D.Elongation+Interval*D.ElongationRate,-.22,1.42);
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
                if(Drops.Num()+PinnedDrops.Num()<128 && !F.InOpening(D.UV) && D.Radius>.19)
                {
                    auto& Remnant=PinnedDrops.AddDefaulted_GetRef();
                    Remnant.Residual=true; Remnant.Type=D.Type; Remnant.Id=++LastId;
                    Remnant.UV=D.UV; Remnant.Leg=D.Leg;
                    Remnant.Radius=FMath::Min(.12,D.Radius*.22);
                    Remnant.P=Seat.P+Seat.N*(.44*Remnant.Radius);
                    Remnant.Outward=Seat.N;
                    D.Radius=FMath::Pow(Cube(D.Radius)-Cube(Remnant.Radius),1./3.);
                }
            }
            D.Velocity.Z-=981*Interval;
            FVector L=D.Velocity*Interval;
            if(D.AirTime>.045 && !D.Thread)
            {
                auto Touch=Hit(D.P,L.GetSafeNormal(),L.Size()+.015);
                if(Touch.Valid() && Touch.UV.Y<.993)
                {
                    D.Air=false; D.Leg=Touch.Leg; D.Inner=Touch.Inner; D.UV=Touch.UV;
                    const auto Landing=Cloth[D.Leg].Sample(D.UV,D.Inner);
                    D.P=Landing.P+Landing.N*(D.Radius*.44); D.Outward=Landing.N;
                    D.ContactTime=0.;
                    D.ContactVelocity=FVector::ZeroVector; D.Velocity*=.08; D.RestTime=D.Age+.02;
                    D.ElongationRate=-4.;
                    continue;
                }
            }
            D.P+=L;
            continue;
        }
        auto S=F.Sample(D.UV,D.Inner);
        const FVector SurfaceSpeed=((S.P-D.P+D.Outward*(D.Radius*.44))/Interval).GetClampedToMaxSize(95.);
        if(!Clings && D.Age>D.RestTime)
        {
            D.Velocity-=FVector::VectorPlaneProject(SurfaceSpeed-D.ContactVelocity,S.N)*.14;
            FPaint& Film=Paint[D.Leg*2+(D.Inner?1:0)];
            Advect(D,S,F,Film,Interval);
            if(!D.Inner && D.Type!=ELiquid::Gel && D.Radius>.285 && D.UntilPin<=0. &&
                D.Velocity.SizeSquared()>100. && Drops.Num()+PinnedDrops.Num()<96 && !F.InOpening(D.UV))
            {
                auto& Particle=PinnedDrops.Add_GetRef(Residue(D,S,F));
                Particle.Id=++LastId;
            }
        }
        else if(Clings) D.Velocity=FVector::ZeroVector;
        if(!D.Inner && !D.Residual && D.Velocity.SizeSquared()<.64)
        {
            // A stationary meniscus continues feeding the surrounding loops.
            D.ContactTime+=Interval;
            if(Transport && D.ContactTime>.08 && (TickCount+D.Id)%12==0)
                Paint[2*D.Leg].FeedStitches(D.UV,{S.Du.Size(),S.Dv.Size()},D.Type,D.Radius,D.ContactTime);
        }
        else D.ContactTime=0;
        D.ContactVelocity=SurfaceSpeed;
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
    Drops.Append(PinnedDrops);
    if(!Transport) return;
    if(TickCount%2==0) Merge();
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
        if(A.Air) continue;
        for(int J=Drops.Num()-1;J>I;J--)
        {
            const auto& B=Drops[J];
            if(A.Type!=B.Type || A.Leg!=B.Leg || A.Inner!=B.Inner || B.Air) continue;
            double U=FMath::Abs(A.UV.X-B.UV.X);
            if(FMath::Min(U,1-U)>.055 || FMath::Abs(A.UV.Y-B.UV.Y)>.045) continue;
            const double Contact=(A.Radius+B.Radius)*(.983+.092*(A.Elongation+B.Elongation));
            if(FVector::DistSquared(A.P,B.P)>FMath::Square(Contact)) continue;
            double V1=A.Radius*A.Radius*A.Radius,V2=B.Radius*B.Radius*B.Radius;
            A.Velocity=(A.Velocity*V1+B.Velocity*V2)/(V1+V2);
            FVector2D Delta=B.UV-A.UV;
            Delta.X-=FMath::RoundToDouble(Delta.X);
            A.UV+=Delta*(V2/(V1+V2)); A.UV.X=Wrap(A.UV.X);
            A.Radius=FMath::Pow(V1+V2,1./3.);
            A.RestTime=FMath::Min(A.RestTime,B.RestTime);
            if(A.Residual && !B.Residual) {A.Age=B.Age; A.UntilPin=B.UntilPin; A.Shed=B.Shed;}
            A.Residual&=B.Residual;
            auto Seat=Cloth[A.Leg].Sample(A.UV,A.Inner);
            A.P=Seat.P+Seat.N*(A.Radius*.44); A.Outward=Seat.N;
            A.ElongationRate-=8.*FMath::Min(V1,V2)/(V1+V2);
            if(Selected==B.Id) Selected=A.Id;
            Drops.RemoveAtSwap(J);
        }
    }
}
}
