#include "StockingStage.h"
#include "Camera/CameraComponent.h"
#include "GameFramework/PlayerController.h"
#include "ProceduralMeshComponent.h"

namespace
{
using namespace Knit;

struct FContactCap
{
    FVector Base,Across,Axis,Up;
    double A,B,C,Bias,Taper,Skew,Drop,BendX=0,BendY=0;
    int Sides,Rows;
    FColor Color;
    FVector2D U,V;
    // Relative repeat coordinates keep sub-stitch precision with FP16 UVs.
    FVector2D YarnOrigin=FVector2D::ZeroVector,YarnPatch=FVector2D::ZeroVector;
    double Eta=1.;
    FVector2D EncodeUp() const
    {
        // Octahedral encoding keeps the surface normal in one UV channel.
        const FVector N=Up/(FMath::Abs(Up.X)+FMath::Abs(Up.Y)+FMath::Abs(Up.Z));
        return N.Z>=0 ? FVector2D(N.X,N.Y) :
            FVector2D(FMath::CopySign(1.-FMath::Abs(N.Y),N.X),FMath::CopySign(1.-FMath::Abs(N.X),N.Y));
    }

    void Init(const FDrop& D,const FFabric& Fabric,FVector ToEye,double PixelRadius,bool Ivory)
    {
        const bool Gel=D.Type==ELiquid::Gel,Ink=D.Type==ELiquid::Ink;
        Color=Gel?FColor::Blue:(Ink?FColor::Green:FColor::Red);
        Sides=PixelRadius<4.5?16:(PixelRadius<9.?24:(PixelRadius<18.?36:
            (PixelRadius<29.?48:(PixelRadius<57.?64:(PixelRadius<119.?80:112)))));
        Rows=D.Air ? Sides/2 : FMath::Max(7,3*Sides/8);
        const FSample S=Fabric.Sample(D.UV,D.Inner);
        Base=D.Air?D.P:S.P;
        Up=D.Air?ToEye:S.N;
        const FVector Drive=D.Velocity.SizeSquared()>.2?D.Velocity:FVector::DownVector;
        Axis=FVector::VectorPlaneProject(Drive,Up).GetSafeNormal();
        if(Axis.IsNearlyZero()) Axis=FVector::VectorPlaneProject(FVector::DownVector,Up).GetSafeNormal();
        if(Axis.IsNearlyZero()) Axis=FVector::VectorPlaneProject(FVector::RightVector,Up).GetSafeNormal();
        Across=(Axis^Up).GetSafeNormal();
        const double Speed=FMath::Min(1.,D.Velocity.Size()/25.);
        // A loop opening leaves less contact area. A bead on that patch
        // rounds up as the stocking stretches, conserving the cap volume.
        const auto Strain=!D.Air && !D.Inner?Fabric.LocalExtension(D.UV):FVector2D::ZeroVector;
        const double Open=FMath::Clamp(1.-1./FMath::Max(1.,(1.+Strain.X)*(1.+Strain.Y)),0.,.72);
        Bias=D.Air?0.:(Gel?.06:(Ink?.19:.32))+Open*.27;
        const double Flatten=D.Air?1.:(Gel?.64:(Ink?.74:.86))+.16*Open;
        // The ellipsoidal cap integrates to a fraction of a full drop.
        // Scale the three axes inversely so elongation preserves its volume.
        const double Fraction=D.Air?1.:(2.+3.*Bias-Bias*Bias*Bias)*.25;
        const double BaseRadius=D.Radius*FMath::Pow(Fraction*Flatten,-1./3.);
        const double Aspect=FMath::Clamp(1.+D.Elongation,.80,2.55);
        const double Neck=1./FMath::Sqrt(Aspect);
        A=BaseRadius*Neck; B=BaseRadius*Aspect; C=BaseRadius*Neck*Flatten;
        Taper=D.Air?.026:(.083+.257*Speed+(Gel?.11*Speed:0.));
        Drop=D.Air?0.:.091+.17*Speed;
        Skew=(D.Air?.014:.036)*FMath::Sin(D.Id*1.739+D.Age*5.);
        if(!D.Air)
        {
            U=S.Resolve(Across*A); V=S.Resolve(Axis*B);
            if(!D.Inner && Fabric.Recover>0.)
            {
                YarnOrigin={FMath::FloorToDouble(D.UV.X*64.),FMath::FloorToDouble(D.UV.Y*128.)};
                // Separate the integer tile from two bounded fractions. X
                // carries lift, Y opening, and the sign selects the yarn color.
                const auto Back=Fabric.Sample(D.UV,true);
                const double Gap=(Base-Back.P-Back.N*.095).Size();
                const double Lift=FMath::SmoothStep(.04,.91,Gap);
                YarnPatch={(Ivory?-1.:1.)*(1.+YarnOrigin.X+.5*Lift),
                    YarnOrigin.Y+.25+.5*Open};
                Eta=1./(Gel?1.418:(Ink?1.370:1.333));
            }
            // Match the cap to the actual curved contact surface, even on a crease.
            auto Sag=[&](FVector2D Offset,double Radius)
            {
                FVector Left=Fabric.Sample(D.UV-Offset,D.Inner).P;
                FVector Right=Fabric.Sample(D.UV+Offset,D.Inner).P;
                return FMath::Clamp(((Left+Right)*.5-Base)|Up,-.34*Radius,.27*Radius);
            };
            BendX=Sag(U,A); BendY=Sag(V,B);
        }
    }
};

// All caps use one mesh. Old indices are reused as long as ring counts match.
struct FFluidBatch
{
    TArray<FVector> Positions,Normals;
    TArray<FVector2D> Heights,ContactNormals,YarnHits,YarnPatches;
    TArray<FColor> Colors;
    TArray<FIntPoint> Patches;

    bool bUploadRays=false;
    void Reserve(int N,bool UploadRays)
    {
        bUploadRays=UploadRays;
        Positions.Reserve(N); Normals.Reserve(N); Heights.Reserve(N);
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
    void Submit(UProceduralMeshComponent* Mesh,TArray<FIntPoint>& Previous)
    {
        if(Positions.IsEmpty())
        {
            if(Previous.Num()) {Mesh->ClearMeshSection(0); Previous.Reset();}
            return;
        }
        const TArray<FProcMeshTangent> Tangents;
        if(Previous==Patches && Mesh->GetProcMeshSection(0))
        {
            Mesh->UpdateMeshSection(0,Positions,Normals,Heights,ContactNormals,YarnHits,YarnPatches,Colors,Tangents);
            return;
        }
        TArray<int32> Indices;
        Indices.Reserve(6*Positions.Num());
        int Base=0;
        for(const FIntPoint Shape:Patches)
        {
            const int Stride=Shape.X+1;
            for(int J=0;J<Shape.Y;J++) for(int I=0;I<Shape.X;I++)
            {
                const int K=Base+J*Stride+I;
                Indices.Append({K,K+Stride,K+1,K+1,K+Stride,K+Stride+1});
            }
            Base+=Stride*(Shape.Y+1);
        }
        check(Base==Positions.Num());
        Mesh->CreateMeshSection(0,Positions,Indices,Normals,Heights,ContactNormals,YarnHits,YarnPatches,Colors,Tangents,false);
        Previous=MoveTemp(Patches);
    }

    void Contact(const FContactCap& Cap,const FFabric& Fabric,const FDrop& D)
    {
        // An analytical soft contact shadow and caustic footprint. The vertices
        // sample the same deformed triangles as the cap rather than a flat decal.
        const int M=Cap.Sides>=64?8:4;
        Patches.Emplace(M,M);
        const FVector Key=FVector(-.69,-.63,.54).GetSafeNormal();
        const FVector2D Shade(-(Key|Cap.Across),-(Key|Cap.Axis));
        for(int J=0;J<=M;J++) for(int I=0;I<=M;I++)
        {
            const double X=1.84*(2.*I/M-1.),Y=1.84*(1.-2.*J/M);
            FSample S=Fabric.Sample(D.UV+X*Cap.U+Y*Cap.V,D.Inner);
            Add(S.P+S.N*.009,S.N,FColor(0,255,255),FVector2D(X,Y),Shade);
        }
    }

    void Cap(const FContactCap& G,const FDrop& D,const FVector& Eye,const FPaint& Film)
    {
        // Local coordinates (x,y,h) lie on the unit sphere. The inverse
        // transpose of the deformation gives continuous meniscus normals.
        Patches.Emplace(G.Sides,G.Rows);
        FVector2D Circle[113];
        for(int I=0;I<=G.Sides;I++)
        {
            const double Phi=-I*2.*UE_DOUBLE_PI/G.Sides;
            const double Seed=1.61803*D.Id;
            const double Edge=D.Air?1.:1.+.020*FMath::Sin(3.*Phi+Seed)
                +.012*FMath::Sin(5.*Phi-.73*Seed)+.008*FMath::Sin(8.*Phi+Seed*.39);
            Circle[I]=FVector2D(FMath::Cos(Phi),FMath::Sin(Phi))*Edge;
        }
        const FVector2D Packed=G.EncodeUp();
        const double End=D.Air?UE_DOUBLE_PI:FMath::Acos(-G.Bias);
        for(int J=0;J<=G.Rows;++J)
        {
            const double Theta=End*J/G.Rows,H0=FMath::Cos(Theta),R=FMath::Sin(Theta);
            for(int I=0;I<=G.Sides;++I)
            {
                const double X=R*Circle[I].X,Y=R*Circle[I].Y;
                const double Wx=1.+Y*G.Taper, Wh=1.+Y*G.Drop;
                const double Cross=G.A*(X*Wx+G.Skew*Y*Y);
                const double Long=G.B*Y;
                const double Height=G.C*(H0+G.Bias)*Wh;
                const double Sag=G.BendX*X*X+G.BendY*Y*Y;
                const double Nz=H0/(G.C*Wh);
                const double Nx=(X-Nz*2.*G.BendX*X)/(G.A*Wx);
                const double Ny=(Y-Nx*G.A*(X*G.Taper+2.*G.Skew*Y)
                    -Nz*(G.C*(H0+G.Bias)*G.Drop+2.*G.BendY*Y))/G.B;
                const FVector Normal=(G.Across*Nx+G.Axis*Ny+G.Up*Nz).GetSafeNormal();
                const FVector Point=G.Base+G.Across*Cross+G.Axis*Long+G.Up*(Height+Sag-(D.Air?0.:.004));
                FColor Color=G.Color;
                FVector2D YarnHit=FVector2D::ZeroVector;
                if(G.YarnPatch.X!=0.)
                {
                    // Trace the transmitted ray to the moving contact plane.
                    const FVector Incident=(Point-Eye).GetSafeNormal();
                    const double Cos=FMath::Clamp(-(Incident|Normal),0.,1.);
                    const double Ct=FMath::Sqrt(1.-G.Eta*G.Eta*(1.-Cos*Cos));
                    const FVector Ray=Incident*G.Eta+Normal*(G.Eta*Cos-Ct);
                    const double Path=FMath::Min(Height/FMath::Max(.19,-(Ray|G.Up)),D.Radius*2.35);
                    const double HitX=Cross+Path*(Ray|G.Across);
                    const double HitY=Long+Path*(Ray|G.Axis);
                    const FVector2D Hit=D.UV+G.U*(HitX/G.A)+G.V*(HitY/G.B);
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
                Add(Point,Normal,Color,FVector2D(D.Air?Height+G.C:Height,D.Radius),Packed,
                    YarnHit,G.YarnPatch);
            }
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
        Patches.Emplace(Sides,Rows);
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
        Patches.Emplace(Sides,Rows);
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
        Patches.Emplace(Sides,1);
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
    TArray<FContactCap,TInlineAllocator<128>> Caps;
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
        const double Pad=D.Radius*4.;
        if(!D.Thread && !D.Recoiling() && (View.X<-Pad || FMath::Abs(View.Y)>View.X*Width*.5/Focal+Pad ||
            FMath::Abs(View.Z)>View.X*Height*.5/Focal+Pad)) continue;
        const double Projected=D.Radius*Focal/FMath::Max(View.X,1.);
        Visible.Add(I);
        auto& Cap=Caps.AddDefaulted_GetRef();
        Cap.Init(D,Sim.Cloth[D.Leg],(Eye-D.P).GetSafeNormal(),Projected,bIvory);
        Needed+=(Cap.Sides+1)*(Cap.Rows+1)+(D.Air?0:81)+(D.Thread?1241:(D.Recoiling()?2860:0));
    }
    // UpdateMeshSection keeps channels that were omitted. Flush zero UVs
    // once after a pull, then avoid two full vertex streams for resting cloth.
    const bool HasRays=Caps.ContainsByPredicate([](const FContactCap& Cap){return Cap.YarnPatch.X!=0.;});
    Batch.Reserve(Needed+130,HasRays || bHadRayCoordinates);
    bHadRayCoordinates=HasRays;
    for(int I=0;I<Caps.Num();++I)
    {
        auto& D=Sim.Drops[Visible[I]];
        if(!D.Air) Batch.Contact(Caps[I],Sim.Cloth[D.Leg],D);
    }
    for(int I=0;I<Caps.Num();++I)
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
        Batch.Cap(Caps[I],D,Eye,Sim.Paint[D.Leg*2+(D.Inner?1:0)]);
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
    Batch.Submit(Liquid,LiquidLayout);
}
