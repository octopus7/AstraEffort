#include "SurfaceModel.h"
#include "YarnCurve.h"

namespace Knit
{
namespace
{
constexpr double SphereVolume=4.*UE_DOUBLE_PI/3.;
void WrapPoint(FVector2D& UV)
{
    UV.X-=FMath::FloorToDouble(UV.X);
    UV.Y=FMath::Clamp(UV.Y,.0001,.9999);
}

// Rasterize the actual 8 x 12 yarn path once into a closest-thread lookup.
// Each entry points back to a material coordinate, so an attachment follows
// its own loop under stretch, including at the periodic seam.
struct FLoopTable
{
    static constexpr int Rate=16, Width=Rate*8, Height=Rate*12;
    struct FOffset
    {
        float X=0, Y=0, Distance=1, Height=0;
    };
    FOffset Entries[Height][Width];

    FLoopTable()
    {
        for(int J=0;J<12;J++) for(int I=0;I<96*8;I++)
        {
            const FVector Q=Yarn::Loop(I/96.,J)*Rate;
            const int A=FMath::FloorToInt(Q.X),B=FMath::FloorToInt(Q.Y);
            for(int Y=B-5;Y<=B+5;Y++) for(int X=A-4;X<=A+4;X++)
            {
                auto& E=Entries[(Y+Height)%Height][(X+Width)%Width];
                const float U=float((Q.X-X-.5)/Rate),V=float((Q.Y-Y-.5)/Rate);
                const float D=U*U+.48f*V*V;
                if(D<E.Distance) E={U,V,D,float(Q.Z/Rate)};
            }
        }
    }
};

void CatchLoop(FParcel& A,const FSample& Bed,float Spacing,float Wet,float Receding)
{
    static const FLoopTable Loops;
    constexpr int GridX=Wales*FLoopTable::Rate, GridY=Courses*FLoopTable::Rate;
    const int X=FMath::FloorToInt(A.UV.X*GridX),Y=FMath::FloorToInt(A.UV.Y*GridY);
    const auto& E=Loops.Entries[Y%FLoopTable::Height][X%FLoopTable::Width];
    if(E.Distance>.059f) return;
    const FVector2D Target((X+.5+E.X*FLoopTable::Rate)/GridX,(Y+.5+E.Y*FLoopTable::Rate)/GridY);
    // In a stretched patch the bundle keeps its physical diameter while the
    // spaces open. Reject pins in a gap in world units, not atlas pixels.
    const FVector2D Delta=Target-A.UV;
    const double Gap=(Bed.Du*Delta.X+Bed.Dv*Delta.Y).Size();
    const double Reach=.009+.113*Spacing;
    if(Gap>Reach) return;
    const double Tie=.5+.5*Yarn::Noise(X/FLoopTable::Rate,Y/FLoopTable::Rate,19);
    const double Grip=(1.-.72*Wet)*(.37+.63*Tie)*(1.+E.Height*1.6)*(1.-.5*Gap/Reach);
    if(Grip<.87-.13*Receding) return;
    A.Anchor=Target;
    WrapPoint(A.Anchor);
    A.Pin=float(Grip);
}

struct FNode
{
    FVector3f X,Old,Move,Normal,Gradient,Delta;
    float Plane,Weight,Density,Squares,Lambda;
    int Parent,Next,Bin;
};
struct FPair
{
    int I,J;
    FVector3f Gradient;
};
int Root(FNode* Node,int Id)
{
    while(Node[Id].Parent!=Id)
    {
        Node[Id].Parent=Node[Node[Id].Parent].Parent;
        Id=Node[Id].Parent;
    }
    return Id;
}
}

void FDrop::Seed(const FFabric& Fabric)
{
    const FSample Bed=Fabric.Sample(UV,Inner);
    const double Spacing=FMath::Clamp(.112,Radius/5.5,Radius/2.15);
    const double Cut=Type==ELiquid::Water?.29:(Type==ELiquid::Ink?.20:.09);
    const double R=Radius*FMath::Pow(4./(2.+3.*Cut-Cut*Cut*Cut),1./3.);
    const int Extent=FMath::CeilToInt(R/Spacing);
    const FVector Axis=Bed.Du.GetSafeNormal();
    const double Theta=Id*2.399963;
    const FVector Right=Axis*FMath::Cos(Theta)+(Bed.N^Axis)*FMath::Sin(Theta);
    const FVector DownAxis=Bed.N^Right;
    Fluid.Reserve(FMath::CeilToInt(SphereVolume*FMath::Cube(Radius/Spacing))+20);
    for(int Z=0;Z<=Extent*2;++Z)
    {
        const double Height=(Z+.44)*Spacing;
        for(int Y=-Extent;Y<=Extent;++Y) for(int X=-Extent;X<=Extent;++X)
        {
            const double U=X*Spacing,V=Y*Spacing;
            if(U*U+V*V+FMath::Square(Height-Cut*R)>R*R) continue;
            FParcel& A=Fluid.AddDefaulted_GetRef();
            A.Source=Id;
            A.UV=UV+Bed.Resolve(Right*U+DownAxis*V);
            WrapPoint(A.UV);
            const auto Foot=Fabric.Sample(A.UV,Inner);
            A.Bed=Foot.P;
            A.P=A.Bed+Foot.N*Height;
            A.Anchor=A.UV;
        }
    }
    SetRadius(Radius);
    P=Bed.P+Bed.N*(.52*Radius);
    Outward=Bed.N;
    Reach=R*1.8;
}

void FDrop::SetRadius(double NewRadius)
{
    const double Ratio=FMath::Cube(NewRadius/Radius);
    Radius=NewRadius;
    const double Average=SphereVolume*FMath::Cube(Radius)/Fluid.Num();
    Pitch=FMath::Pow(Average,1./3.);
    for(auto& A:Fluid) A.Volume=A.Volume>0 ? float(A.Volume*Ratio) : float(Average);
}

void FDrop::Summarize()
{
    FVector Center=FVector::ZeroVector,Speed=FVector::ZeroVector;
    FVector2D Shift=FVector2D::ZeroVector;
    double Volume=0;
    Pinned=0;
    for(const FParcel& A:Fluid)
    {
        Volume+=A.Volume;
        Center+=A.P*A.Volume;
        Speed+=FVector(A.V)*A.Volume;
        FVector2D Delta=A.UV-UV;
        Delta.X-=FMath::RoundToDouble(Delta.X);
        Shift+=Delta*A.Volume;
        Pinned+=A.Pin>0;
    }
    P=Center/Volume;
    Velocity=Speed/Volume;
    if(!Air) { UV+=Shift/Volume; WrapPoint(UV); }
    Radius=FMath::Pow(Volume/SphereVolume,1./3.);
    Pitch=FMath::Pow(Volume/Fluid.Num(),1./3.);
    double MaxD=0;
    for(const auto& A:Fluid) MaxD=FMath::Max(MaxD,FVector::DistSquared(A.P,P));
    Reach=FMath::Sqrt(MaxD)+Pitch;
}

void FDrop::MoveTo(const FFabric& Fabric)
{
    // Change of contact layer or landing. Keep every relative position.
    const FSample S=Fabric.Sample(UV,Inner);
    const FVector Shift=S.P+S.N*(.55*Radius)-P;
    for(auto& A:Fluid)
    {
        A.P+=Shift;
        A.UV=UV+S.Resolve(A.P-S.P);
        WrapPoint(A.UV);
        auto Bed=Fabric.Sample(A.UV,Inner);
        A.Bed=Bed.P;
        A.P+=Bed.N*FMath::Max(0.,.42*Pitch-((A.P-Bed.P)|Bed.N));
        A.V=FVector3f(Velocity);
        A.Pin=0;
    }
    Outward=S.N;
    Summarize();
}

bool FDrop::Touches(const FDrop& Other) const
{
    if(FVector::DistSquared(P,Other.P)>FMath::Square(Reach+Other.Reach)) return false;
    const double Support=.84*(Pitch+Other.Pitch);
    const double Limit=FMath::Square(Other.Reach+Support);
    for(const auto& A:Fluid)
    {
        if(FVector::DistSquared(A.P,Other.P)>Limit) continue;
        for(const auto& B:Other.Fluid)
            if(FVector::DistSquared(A.P,B.P)<Support*Support) return true;
    }
    return false;
}

void FDrop::SolveFluid(const FFabric& Fabric,const FPaint& Film,double Dt)
{
    const int Count=Fluid.Num();
    const float Spacing=float(Pitch),Time=float(Dt),StepFactor=float(Dt/Step);
    const float Gravity=Type==ELiquid::Water?168.f:(Type==ELiquid::Ink?152.f:127.f);
    const float Drag=Type==ELiquid::Water?5.2f:(Type==ELiquid::Ink?7.1f:11.6f);
    const float Nu=Type==ELiquid::Water?.073f:(Type==ELiquid::Ink?.085f:.102f);
    const bool Settling=Residual && Count>1 && Age<.155;
    const bool Held=!Air && (Age<RestTime || (Radius<.225 && Joined>.24 && !Settling));
    const FVector2D Start=UV;
    const auto Center=Fabric.Sample(UV,Inner);
    const FVector Origin=Air?P:Center.P;
    const FVector Downhill=FVector::VectorPlaneProject(FVector::DownVector,Center.N).GetSafeNormal();
    const float Sliding=FMath::SmoothStep(1.5f,11.f,float(Velocity|Downhill));
    const float Wet=Air?0:float(Film.Moisture(UV,Type));
    // The UV is a material coordinate. Move the wall first, then integrate
    // the relative fluid velocity and project against each local triangle.
    TArray<FNode> Nodes;
    Nodes.SetNumUninitialized(Count);
    FNode* Node=Nodes.GetData();
    for(int I=0;I<Count;++I)
    {
        auto& A=Fluid[I];
        auto& B=Node[I];
        B.Parent=I;
        B.Weight=FMath::Clamp(A.Volume/(Spacing*Spacing*Spacing),.12f,3.f);
        if(Air)
        {
            A.Pin=0;
            A.V.Z-=981.f*Time;
            B.Normal=FVector3f::ZeroVector;
            B.Plane=0;
        }
        else
        {
            const auto S=Fabric.Sample(A.UV,Inner);
            A.P+=S.P-A.Bed;
            A.Bed=S.P;
            B.Normal=FVector3f(S.N);
            B.Plane=float(((S.P-Origin)|S.N)/Spacing)+.41f;
            const float Lift=float(((A.P-S.P)|S.N)/Spacing);
            // Receding contact lines resist peeling from the yarn. The
            // advancing face can roll clear of the wall under gravity.
            const float Behind=float(((P-A.P)|Downhill)/Radius);
            const float Rear=FMath::SmoothStep(.04f,.86f,Behind)*Sliding;
            const float Traction=Rear*(Inner?.24f:1.f)*FMath::Clamp((2.45f-Lift)*.67f,0.f,1.f);
            A.Cooldown-=Time;
            if(A.Pin>0 && Lift>1.06f) {A.Pin=0; A.Cooldown=.037f; ++Released;}
            if(!Inner && !Held && !A.Pin && Lift<.67f && A.Cooldown<=0 && !Fabric.InOpening(A.UV))
                CatchLoop(A,S,Spacing,float(Film.Moisture(A.UV,Type)),Rear);
            if(Held)
            {
                A.V=FVector3f::ZeroVector;
                continue;
            }
            const float Contact=FMath::Clamp(1.55f-Lift,0.f,1.f);
            // Freshly separated satellites relax on a dry loop before
            // sleeping. Old, thin tails should not freeze in mid-stretch.
            const FVector3f G(0,0,Settling?0.f:-Gravity);
            const float Resistance=Settling?57.f:Drag*(1.f-.27f*Wet+Contact*.55f)+Traction*12.5f;
            const float Adhesion=25.f+22.f*Contact+Traction*96.f;
            const FVector3f Pull=G-B.Normal*((G|B.Normal)+Adhesion)-FVector3f(Downhill)*(Traction*74.f);
            A.V=(A.V+Time*Pull)/(1.f+Resistance*Time);
            if(A.Pin>0)
            {
                const auto Anchor=Fabric.Sample(A.Anchor);
                const FVector3f Error(A.P-Anchor.P);
                const FVector3f Shear=Error-B.Normal*(Error|B.Normal);
                const float Stretch=Shear.Size();
                // Finite contact-angle hysteresis. Wet, open loops release
                // before a high dry crossover. Only this parcel loses its pin.
                if(Stretch>Spacing*(.36f+(.96f+.43f*Rear)*A.Pin) || Lift>.97f)
                {
                    A.Pin=0;
                    A.Cooldown=.032f;
                    ++Released;
                }
                else
                {
                    const float K=A.Pin*(Joined<.18?.26f:1.f);
                    A.V=(A.V-Shear*(Time*7400.f*K))/(1.f+Time*75.f*K);
                }
            }
        }
        B.Old=FVector3f((A.P-Origin)/Spacing);
        B.X=B.Old+A.V*(Time/Spacing);
        B.Move=FVector3f::ZeroVector;
    }
    if(Held)
    {
        Summarize();
        UV=Start;
        Outward=Center.N;
        return;
    }

    // Compact-support SPH pairs in units of mean rest spacing. The strides
    // give distinct hashes for all 27 neighbouring cells. Each pair is
    // visited once and changes both parcels with opposite impulses.
    const int Slots=FMath::RoundUpToPowerOfTwo(FMath::Max(256,Count*2));
    TArray<int> Cells;
    Cells.Init(-1,Slots);
    TArray<FPair> Pairs;
    Pairs.Reserve(Count*15);
    const float Capillary=(Type==ELiquid::Water?545.f:(Type==ELiquid::Ink?506.f:430.f))
        *FMath::Min(1.f,Spacing/.085f)*Time*Time/Spacing;
    for(int I=0;I<Count;++I)
    {
        FNode& A=Node[I];
        const int Key=FMath::FloorToInt(.47f*A.X.X)+11*FMath::FloorToInt(.47f*A.X.Y)
            +103*FMath::FloorToInt(.47f*A.X.Z);
        for(int Z=-103;Z<=103;Z+=103) for(int Y=-11;Y<=11;Y+=11) for(int X=-1;X<=1;X++)
        {
            for(int J=Cells[(Key+X+Y+Z)&(Slots-1)];J>=0;J=Node[J].Next)
            {
                FNode& B=Node[J];
                FVector3f Delta=B.X-A.X;
                const float R2=Delta.SquaredLength();
                if(R2>=4.5f) continue;
                const int L=Root(Node,I),R=Root(Node,J);
                if(L!=R) Node[L].Parent=R;
                if(R2>=4.f) continue;
                const float Distance=FMath::Sqrt(FMath::Max(1.e-8f,R2));
                const float Q=1.f-.25f*R2;
                const float Attraction=Capillary*FMath::Max(0.f,Distance-.87f)*FMath::Square(2.f-Distance);
                const float Core=.25f*StepFactor*FMath::Min(0.f,Distance-.92f);
                const FVector3f Viscous=(Fluid[J].V-Fluid[I].V)*(Nu*StepFactor*Q*Q*Time/Spacing);
                const FVector3f Impulse=Delta*((Attraction+Core)/Distance)+Viscous;
                A.Move+=Impulse*B.Weight;
                B.Move-=Impulse*A.Weight;
                Pairs.Add({I,J,FVector3f::ZeroVector});
            }
        }
        A.Next=Cells[Key&(Slots-1)];
        Cells[Key&(Slots-1)]=I;
    }

    // Coarse quadrature of the wider cohesive kernel. Accumulate fluid
    // mass per occupied bin so the far part of the pair potential does
    // not need a second, much larger neighbour list for every sample.
    struct FBin
    {
        FVector3f Center=FVector3f::ZeroVector,Force=FVector3f::ZeroVector;
        float Mass=0;
    };
    TArray<FBin> Bins;
    TMap<FIntVector,int> Address;
    for(auto& A:Nodes)
    {
        const FVector3f L=A.X*.35f;
        const FIntVector Cell(FMath::FloorToInt(L.X),FMath::FloorToInt(L.Y),FMath::FloorToInt(L.Z));
        const int Index=Address.FindOrAdd(Cell,Bins.Num());
        if(Index==Bins.Num()) Bins.AddDefaulted();
        Bins[Index].Center+=A.X*A.Weight;
        Bins[Index].Mass+=A.Weight;
        A.Bin=Index;
    }
    for(auto& Bin:Bins) Bin.Center/=Bin.Mass;
    const float Tension=(Type==ELiquid::Water?2.47f:(Type==ELiquid::Ink?2.21f:1.88f))
        *Time*Time/FMath::Max(.09f,Spacing);
    for(int I=0;I<Bins.Num();++I) for(int J=0;J<I;++J)
    {
        auto& A=Bins[I]; auto& B=Bins[J];
        const FVector3f Delta=B.Center-A.Center;
        const float R2=Delta.SquaredLength();
        if(R2>=100.f) continue;
        const FVector3f Cohesion=Delta*(Tension*.25f*FMath::Square(1.f-.01f*R2));
        A.Force+=Cohesion*B.Mass;
        B.Force-=Cohesion*A.Mass;
    }
    for(auto& A:Nodes) A.Move+=Bins[A.Bin].Force;
    Pieces=0;
    for(int I=0;I<Count;I++)
    {
        Fluid[I].Component=Root(Node,I);
        Pieces+=Fluid[I].Component==I;
        Node[I].X+=Node[I].Move.GetClampedToMaxSize(.57f*StepFactor);
    }

    // Position-based incompressibility. Poly6 in spacing units integrates
    // to 5.15625 at a uniform cubic packing for support 2. Only compression
    // is constrained at a free surface. Cohesion above supplies tension.
    constexpr float Rho0=5.15625f;
    for(int Iter=0;Iter<3;Iter++)
    {
        for(auto& A:Nodes)
        {
            A.X+=A.Normal*FMath::Max(0.f,A.Plane-(A.Normal|A.X));
            A.Density=A.Weight;
            A.Squares=0;
            A.Gradient=A.Delta=FVector3f::ZeroVector;
        }
        for(auto& Pair:Pairs)
        {
            auto& A=Node[Pair.I]; auto& B=Node[Pair.J];
            const FVector3f D=B.X-A.X;
            const float Q=FMath::Max(0.f,1.f-.25f*D.SquaredLength());
            const float Kernel=Q*Q*Q;
            A.Density+=Kernel*B.Weight;
            B.Density+=Kernel*A.Weight;
            Pair.Gradient=D*(1.5f*Q*Q);
            A.Gradient+=Pair.Gradient*B.Weight;
            B.Gradient-=Pair.Gradient*A.Weight;
            const float Sq=Pair.Gradient.SquaredLength();
            A.Squares+=Sq*B.Weight;
            B.Squares+=Sq*A.Weight;
        }
        for(auto& A:Nodes)
            A.Lambda=FMath::Max(0.f,A.Density-Rho0)/(A.Gradient.SquaredLength()+A.Squares+1.25f);
        for(const auto& Pair:Pairs)
        {
            auto& A=Node[Pair.I]; auto& B=Node[Pair.J];
            const FVector3f C=Pair.Gradient*(A.Lambda+B.Lambda);
            A.Delta-=C*B.Weight;
            B.Delta+=C*A.Weight;
        }
        for(auto& A:Nodes) A.X+=A.Delta.GetClampedToMaxSize(.31f*StepFactor)*.59f;
    }
    for(int I=0;I<Count;I++)
    {
        FParcel& A=Fluid[I];
        auto& B=Node[I];
        B.X+=B.Normal*FMath::Max(0.f,B.Plane-(B.Normal|B.X));
        A.V=(B.X-B.Old)*(Spacing/Time);
        if(!Air) A.V=A.V.GetClampedToMaxSize(55.f);
        A.P=Origin+FVector(B.X)*Spacing;
        if(!Air)
        {
            const auto Wall=Fabric.Sample(A.UV,Inner);
            A.UV+=Wall.Resolve(A.P-A.Bed-Wall.N*((A.P-A.Bed)|Wall.N));
            WrapPoint(A.UV);
            const auto Next=Fabric.Sample(A.UV,Inner);
            A.Bed=Next.P;
            A.P+=Next.N*FMath::Max(0.,.40*Spacing-((A.P-A.Bed)|Next.N));
        }
    }
    Summarize();
    if(!Air) Outward=Fabric.Sample(UV,Inner).N;
    Joined+=Dt;
}
}
