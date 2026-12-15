#include "StockingStage.h"
#include "Async/ParallelFor.h"
#include "FluidHull.h"
#include "Camera/CameraComponent.h"
#include "GameFramework/PlayerController.h"
#include "ProceduralMeshComponent.h"

namespace
{
using namespace Knit;

struct FOptics
{
    FSample Bed;
    FVector Up;
    FColor Color;
    FVector2D YarnOrigin=FVector2D::ZeroVector,YarnPatch=FVector2D::ZeroVector;
    double Eta=1.;
    FVector2D EncodeUp() const
    {
        // Octahedral encoding keeps the surface normal in one UV channel.
        const FVector N=Up/(FMath::Abs(Up.X)+FMath::Abs(Up.Y)+FMath::Abs(Up.Z));
        return N.Z>=0 ? FVector2D(N.X,N.Y) :
            FVector2D(FMath::CopySign(1.-FMath::Abs(N.Y),N.X),FMath::CopySign(1.-FMath::Abs(N.X),N.Y));
    }

    void Init(const FDrop& D,const FFabric& Fabric,bool Ivory)
    {
        const bool Gel=D.Type==ELiquid::Gel,Ink=D.Type==ELiquid::Ink;
        Color=Gel?FColor::Blue:(Ink?FColor::Green:FColor::Red);
        Bed=Fabric.Sample(D.UV,D.Inner);
        Up=D.Air?FVector::UpVector:Bed.N;
        if(!D.Air && !D.Inner)
        {
            const auto Strain=Fabric.LocalExtension(D.UV);
            const double Open=FMath::Clamp(1.-1./FMath::Max(1.,(1.+Strain.X)*(1.+Strain.Y)),0.,.72);
            YarnOrigin={FMath::FloorToDouble(D.UV.X*64.),FMath::FloorToDouble(D.UV.Y*128.)};
            const auto Back=Fabric.Sample(D.UV,true);
            const double Gap=(Bed.P-Back.P-Back.N*.095).Size();
            const double Lift=FMath::SmoothStep(.04,.91,Gap);
            YarnPatch={(Ivory?-1.:1.)*(1.+YarnOrigin.X+.5*Lift),YarnOrigin.Y+.25+.5*Open};
            Eta=1./(Gel?1.418:(Ink?1.370:1.333));
        }
    }
};

struct FFluidBatch
{
    TArray<FVector> Positions,Normals;
    TArray<FVector2D> Heights,ContactNormals,YarnHits,YarnPatches;
    TArray<FColor> Colors;
    TArray<int32> Indices;

    bool bUploadRays=false;
    void Reserve(int N,bool UploadRays)
    {
        bUploadRays=UploadRays;
        Indices.Reserve(6*N); Positions.Reserve(N); Normals.Reserve(N); Heights.Reserve(N);
        ContactNormals.Reserve(N); Colors.Reserve(N);
        if(bUploadRays) { YarnHits.Reserve(N); YarnPatches.Reserve(N); }
    }
    void Add(FVector Point,FVector Normal,FColor Color,FVector2D UV,FVector2D Aux,
        FVector2D YarnHit=FVector2D::ZeroVector,FVector2D YarnPatch=FVector2D::ZeroVector)
    {
        Positions.Add(Point); Normals.Add(Normal); Colors.Add(Color);
        Heights.Add(UV); ContactNormals.Add(Aux);
        if(bUploadRays) { YarnHits.Add(YarnHit); YarnPatches.Add(YarnPatch); }
    }
    void Grid(int Width,int Height)
    {
        const int Base=Positions.Num(),Stride=Width+1;
        for(int J=0;J<Height;J++) for(int I=0;I<Width;I++)
        {
            const int K=Base+J*Stride+I;
            Indices.Append({K,K+Stride,K+1,K+1,K+Stride,K+Stride+1});
        }
    }
    void Submit(UProceduralMeshComponent* Mesh,TArray<int32>& Previous)
    {
        if(Positions.IsEmpty())
        {
            if(Previous.Num()) {Mesh->ClearMeshSection(0); Previous.Reset();}
            return;
        }
        const TArray<FProcMeshTangent> Tangents;
        const auto* Section=Mesh->GetProcMeshSection(0);
        if(Previous==Indices && Section && Section->ProcVertexBuffer.Num()==Positions.Num())
            Mesh->UpdateMeshSection(0,Positions,Normals,Heights,ContactNormals,YarnHits,YarnPatches,Colors,Tangents);
        else
        {
            Mesh->CreateMeshSection(0,Positions,Indices,Normals,Heights,ContactNormals,YarnHits,YarnPatches,Colors,Tangents,false);
            Previous=MoveTemp(Indices);
        }
    }

    void Contact(const FFluidHull& Hull)
    {
        Grid(Hull.Columns,Hull.Rows);
        for(const auto& V:Hull.Shadow)
            Add(V.Position,V.Normal,FColor(0,255,255),V.Tex,FVector2D::ZeroVector);
    }

    void Surface(const FFluidHull& Hull,const FOptics& G,const FDrop& D,const FVector& Eye,const FPaint& Film)
    {
        const int Base=Positions.Num();
        for(int Index:Hull.Indices) Indices.Add(Base+Index);
        const FVector2D Packed=G.EncodeUp();
        for(int I=0;I<Hull.Points.Num();I++)
        {
            const FVector Point=Hull.Points[I],Normal=Hull.Normals[I];
            const double Height=D.Air?D.Radius*2.*FMath::Abs(Normal|G.Up):FMath::Max(.001,(Point-G.Bed.P)|G.Up);
            FColor Color=G.Color;
            FVector2D YarnHit=FVector2D::ZeroVector;
            if(G.YarnPatch.X!=0.)
            {
                const FVector Incident=(Point-Eye).GetSafeNormal();
                const double Cos=FMath::Clamp(-(Incident|Normal),0.,1.);
                const double Ct=FMath::Sqrt(1.-G.Eta*G.Eta*(1.-Cos*Cos));
                const FVector Ray=Incident*G.Eta+Normal*(G.Eta*Cos-Ct);
                const double Path=FMath::Min(Height/FMath::Max(.19,-(Ray|G.Up)),D.Radius*2.35);
                const FVector2D Hit=D.UV+G.Bed.Resolve(Point+Ray*Path-G.Bed.P);
                YarnHit=Hit*FVector2D(64.,128.)-G.YarnOrigin;
                // The front face of a drop sees the saturated part of a
                // loop. Carry its remaining light through vertex alpha.
                if(!Film.Soak.Pixels.IsEmpty())
                {
                    const int Xs=FMath::FloorToInt(Hit.X*Wales)&(Wales-1);
                    const int Ys=FMath::Clamp(FMath::FloorToInt(Hit.Y*Courses),0,Courses-1);
                    const auto& Wet=Film.Soak.Pixels[Ys*Wales+Xs];
                    const double Soaked=FMath::Max3(Wet.R,Wet.G,Wet.B)*(1./255.);
                    const double Top=Film.Moisture(Hit,D.Type);
                    Color.A=uint8(FMath::RoundToInt(255.*(1.-.34*Soaked)*(1.-.49*Top)));
                }
            }
            Add(Point,Normal,Color,FVector2D(Height,D.Radius),Packed,YarnHit,G.YarnPatch);
        }
    }

    void Filament(FVector From,FVector To,double Age,double Radius,bool Recoiling=false)
    {
        const double Span=FVector::Distance(From,To);
        if(Span<.02) return;
        const FVector E=(To-From)/Span;
        FVector Side,Up;
        E.FindBestAxisVectors(Side,Up);
        const int Sides=16, Rows=FMath::Clamp(FMath::CeilToInt(Span*3.6),12,72);
        Grid(Sides,Rows);
        const double Sag=BridgeSag(Span)*(Recoiling?.39:1.);
        const double AgeRatio=FMath::Clamp(Age/.17,0.,1.);
        const double Width=FMath::Clamp(.31*Radius*FMath::Sqrt(3.5/FMath::Max(3.5,Span)),.04,.15)
            *(Recoiling?.72:1.-.23*AgeRatio);
        FVector2D Circle[17];
        for(int I=0;I<=Sides;I++)
        {
            const double Angle=2.*UE_DOUBLE_PI*I/Sides;
            Circle[I]={FMath::Cos(Angle),FMath::Sin(Angle)};
        }
        auto Thickness=[&](double T)
        {
            const double Bulb=Recoiling?1.+1.86*FMath::Pow(1.-T,6.)-.42*T*T:
                1.+2.1*FMath::Pow(FMath::Abs(2.*T-1.),6.);
            double Cut=FMath::Exp(-FMath::Square((T-PinchAt)/.088));
            const double Pinch=Recoiling?1.:(1.-.93*Cut*AgeRatio*AgeRatio*AgeRatio);
            double Lobe=Recoiling?.24*FMath::Exp(-FMath::Square((T-.975)/.052)):
                .27*FMath::Exp(-FMath::Square((T-PinchAt-.126)/.034));
            return Width*(Bulb*Pinch+Lobe);
        };
        for(int J=0;J<=Rows;J++)
        {
            const double T=double(J)/Rows;
            const FVector Mid=FMath::Lerp(From,To,T)+FVector(0,0,-4.*Sag*T*(1.-T));
            const FVector Derivative=To-From+FVector(0,0,-4.*Sag*(1.-2.*T));
            const FVector Axis=Derivative.GetSafeNormal();
            const FVector A=FVector::VectorPlaneProject(Side,Axis).GetSafeNormal();
            // Clockwise triangles in the procedural mesh must face outward.
            const FVector B=Axis^A;
            const double Slope=(Thickness(T+.002)-Thickness(T-.002))/(.004*Derivative.Size());
            const double R=Thickness(T);
            for(int I=0;I<=Sides;I++)
            {
                const FVector Radial=A*Circle[I].X+B*Circle[I].Y;
                Add(Mid+Radial*R,(Radial-Axis*Slope).GetSafeNormal(),FColor::White,
                    FVector2D(R,R),FVector2D::ZeroVector);
            }
        }
    }

    void RecoilTip(FVector P,double Radius,FVector Eye)
    {
        const FVector Up=(Eye-P).GetSafeNormal();
        FVector Side,Right;
        Up.FindBestAxisVectors(Side,Right);
        Right=Up^Side;
        constexpr int Sides=16,Rows=10;
        Grid(Sides,Rows);
        for(int J=0;J<=Rows;++J)
        {
            const double A=UE_DOUBLE_PI*J/Rows;
            for(int I=0;I<=Sides;++I)
            {
                const double B=-2.*UE_DOUBLE_PI*I/Sides;
                const FVector Normal=Up*FMath::Cos(A)+(Side*FMath::Cos(B)+Right*FMath::Sin(B))*FMath::Sin(A);
                Add(P+Normal*Radius,Normal,FColor::White,FVector2D(Radius,Radius),FVector2D::ZeroVector);
            }
        }
    }

    void Grip(FVector Origin,const UCameraComponent* Lens,double Pixel)
    {
        // A constant screen-space ring leaves the area being stretched visible.
        constexpr int Sides=64;
        Grid(Sides,1);
        const FVector Eye=-Lens->GetForwardVector();
        for(int J=0;J<2;J++) for(int I=0;I<=Sides;I++)
        {
            const double Angle=-I*2.*UE_DOUBLE_PI/Sides;
            const FVector Dir=Lens->GetRightVector()*FMath::Cos(Angle)+Lens->GetUpVector()*FMath::Sin(Angle);
            Add(Origin+Eye*(19.*Pixel+.071)+Dir*(Pixel*(J?15.7:13.9)),Eye,FColor::Yellow,
                FVector2D(double(I)/Sides,J),FVector2D::ZeroVector);
        }
    }
};
}

void AStockingStage::DrawDrops()
{
    using namespace Knit;
    FFluidBatch Batch;
    TArray<FOptics,TInlineAllocator<128>> Optics;
    TArray<double,TInlineAllocator<128>> Sizes;
    TArray<int32,TInlineAllocator<128>> Visible;
    int Width=1920,Height=1080;
    if(Player) Player->GetViewportSize(Width,Height);
    const double Focal=FocalPixels(Height);
    const FVector Eye=Lens->GetRelativeLocation();
    const FVector Direction=Lens->GetRelativeRotation().Vector();
    const FQuat Orientation=Lens->GetRelativeRotation().Quaternion();
    int Needed=0;
    for(int I=0;I<Sim.Drops.Num();++I)
    {
        const FDrop& D=Sim.Drops[I];
        if(D.Inner && !D.Air && !Sim.Cloth[D.Leg].InOpening(D.UV)) continue;
        const FVector View=Orientation.UnrotateVector(D.P-Eye);
        const double Pad=FMath::Max(D.Radius*4.,D.Reach);
        if(!D.Thread && !D.Recoiling() && (View.X<-Pad || FMath::Abs(View.Y)>View.X*Width*.5/Focal+Pad ||
            FMath::Abs(View.Z)>View.X*Height*.5/Focal+Pad)) continue;
        const double Projected=D.Radius*Focal/FMath::Max(View.X,1.);
        Visible.Add(I);
        Sizes.Add(Projected);
        auto& OpticalFrame=Optics.AddDefaulted_GetRef();
        OpticalFrame.Init(D,Sim.Cloth[D.Leg],bIvory);
        if(D.Air) OpticalFrame.Up=(Eye-D.P).GetSafeNormal();
    }
    TArray<FFluidHull> Hulls;
    Hulls.SetNum(Visible.Num());
    auto Build=[&](int32 I)
    {
        const auto& D=Sim.Drops[Visible[I]];
        Hulls[I].Extract(D,Sim.Cloth[D.Leg],Sizes[I]);
    };
    if(Visible.Num()>=3) ParallelFor(Visible.Num(),Build);
    else for(int I=0;I<Visible.Num();I++) Build(I);
    for(const auto& Hull:Hulls) Needed+=Hull.Points.Num()+Hull.Shadow.Num();
    const bool HasRays=Optics.ContainsByPredicate([](const FOptics& G){return G.YarnPatch.X!=0.;});
    Batch.Reserve(Needed+130,HasRays || bHadRayCoordinates);
    bHadRayCoordinates=HasRays;
    for(const auto& Hull:Hulls) Batch.Contact(Hull);
    for(int I=0;I<Hulls.Num();++I)
    {
        auto& D=Sim.Drops[Visible[I]];
        if(D.Thread)
            Batch.Filament(Sim.Cloth[D.Leg].Sample(D.UV).P,D.P,D.AirTime,D.Radius);
        else if(D.Recoiling())
        {
            const double T=FMath::Clamp((D.AirTime-D.SnapAt)/RecoilDuration,0.,1.);
            const FVector Base=Sim.Cloth[D.Leg].Sample(D.UV).P;
            for(const FVector& End:{Base,D.P})
            {
                const FVector Tip=FMath::Lerp(D.BreakPoint,End,T*(2.-T));
                const double Radius=D.Radius*(.119+.13*T);
                if((End-Tip).SizeSquared()<Radius*Radius) continue;
                Batch.Filament(End,Tip,0.,D.Radius,true);
                Batch.RecoilTip(Tip,Radius,Eye);
            }
        }
        Batch.Surface(Hulls[I],Optics[I],D,Eye,Sim.Paint[D.Leg*2+(D.Inner?1:0)]);
    }
    bool DrawGrip=Sim.Grip.Valid() && !bClean;
#if !UE_BUILD_SHIPPING
    DrawGrip&=(!bReview || bBenchmark);
#endif
    if(DrawGrip)
    {
        const FVector P=Sim.Cloth[Sim.Grip.Leg].Sample(Sim.Grip.UV).P;
        Batch.Grip(P,Lens,FMath::Max(1.,(P-Eye)|Direction)/Focal);
    }
    Batch.Submit(Liquid,LiquidTriangles);
}
