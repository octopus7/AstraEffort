#include "StockingStage.h"
#include "Engine/Texture2D.h"
#include "HAL/IConsoleManager.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Materials/Material.h"
#include "ProceduralMeshComponent.h"

void AStockingStage::VerifyTextile()
{
    using namespace Knit;
    const auto* Skin=Surface->GetProcMeshSection(0);
    Expect(Skin && Skin->ProcVertexBuffer.Num()==(Around+1)*(Down+1) &&
        Skin->ProcIndexBuffer.Num()==6*Around*Down,TEXT("High resolution shell topology"));
    auto* Detail=LoadObject<UTexture2D>(nullptr,TEXT("/Game/Materials/T_PlainKnit.T_PlainKnit"));
    Expect(Detail && Detail->GetSizeX()>=1024 && !Detail->SRGB && Detail->GetNumMips()>1,
        TEXT("Linear filament atlas has filtered mip levels"));
    Expect(Masks.Num()==4 && Masks[0] && Masks[0]->GetSizeX()==2048 && Masks[0]->GetSizeY()==4096 &&
        SoakMaps.Num()==2 && SoakMaps[0]->GetSizeX()==Wales && SoakMaps[0]->GetSizeY()==Courses,
        TEXT("Film and individual stitch textures are distinct"));
    Expect(SpanMats.Num()==2 && SpanMats[0] && SpanMats[1],TEXT("Translucent lifted fabric available"));

    bool Nylon=SurfaceMats.Num()==4 && SpanMats.Num()==2;
    for(auto* Mesh:{Surface.Get(),Liquid.Get()})
    {
        const int Count=Mesh==Surface.Get()?5:1;
        for(int Slot=0;Slot<Count;Slot++)
        {
            const auto* Material=Mesh->GetMaterial(Slot);
            Nylon&=Material && Material->GetMaterial() && Material->GetMaterial()->GetPathName().StartsWith(TEXT("/Game/Materials/Nylon/M_"));
        }
    }
    Expect(Nylon,TEXT("All active surfaces use the dedicated nylon materials"));
    FFabric F;
    F.Init(1);
    const FVector2D Pin(.590,.368),Probe(.584,.389);
    const FVector Offset(-8.,7.2,1.7);
    FSample Before=F.Sample(Probe);
    for(int I=0;I<64;++I) F.Solve(true,Pin,Offset);
    const FSample Stretched=F.Sample(Probe);
    const FVector2D Strain=F.LocalExtension(Probe);
    const int Central=FFabric::Index(FMath::RoundToInt(Around*Probe.X),FMath::RoundToInt(Down*Probe.Y));
    const double Area=F.RelativeArea[Central];
    Expect(Strain.Y>.25 && Strain.Y>Strain.X+.16 && Area>1.1 &&
        Stretched.Dv.Size()>Before.Dv.Size()*1.23,TEXT("Directional stitch spacing increases at the marked patch"));
    Expect(F.Size==0 && (Stretched.P-Before.P).Size()>4. &&
        F.Sample(Probe,true).P.Equals(Before.P-Before.N*.095,.002),TEXT("Backing stays behind the lifted shell"));
    const auto Far=F.Sample({.091,.368});
    Expect((Far.P-F.Sample({.091,.368},true).P).Size()<.10,TEXT("Grip does not move the opposite side"));
    Expect(F.Sample({0.,.398}).P.Equals(F.Sample({1.,.398}).P,1.e-8),TEXT("Periodic shell remains closed"));
    bool Stable=true;
    for(int I=0;I<F.Nodes.Num();++I)
    {
        Stable &= !F.Nodes[I].ContainsNaN() && !F.Normal[I].ContainsNaN() && FMath::IsFinite(F.RelativeArea[I]);
        Stable &= ((F.Nodes[I]-F.Rest[I])|F.RestNormal[I])>=-.0001;
    }
    Expect(Stable,TEXT("No inverted penetration through local backing planes"));
    F.Solve(false,Pin,FVector::ZeroVector);
    for(int I=0;I<30;++I) F.Solve(true,Pin,Offset);
    Expect(F.LocalExtension(Probe).Y>.25,TEXT("Re-grip during recoil restores load"));
    for(int I=0;I<64;++I) F.Solve(false,Pin,FVector::ZeroVector);
    Expect(F.Sample(Probe).P.Equals(Before.P,.00001) && F.RelativeArea[Central]==1.f &&
        F.LocalExtension(Probe).IsNearlyZero(),TEXT("Release restores the original spacing and position"));

    FPaint Layer;
    Layer.Stroke({.31,.19},{.33,.256},ELiquid::Ink,.48,FVector2D(47.,97.),21.);
    int Holes=0;
    for(int I=0;I<=180;I++)
    {
        const double T=I/180.;
        Holes+=Layer.Moisture({.31+.02*T,.19+.066*T},ELiquid::Ink)<.70;
    }
    Expect(!Holes,TEXT("Swept film covers every point of a rapid oblique path"));
    Expect(Layer.Changed.Num()>0 && Layer.Changed.Num()<Layer.Pending.Num()/64,
        TEXT("Small stroke requests only local texture tiles"));
    Layer.Submitted();
    Layer.Clear();
    Expect(Layer.Changed.Num()>0 && Layer.Live.CountSetBits()==0 &&
        Layer.Soak.Live.CountSetBits()==0 && !Layer.Moisture({.32,.223},ELiquid::Ink),
        TEXT("Reset retires both wet layers and requests a GPU clear"));

    // Seed one stitch on the periodic edge, then measure diffusion in both axes.
    constexpr int X=0,Y=Tile*5+8;
    auto& Soak=Layer.Soak;
    Soak.Pixels[Y*Wales+X].R=255;
    Soak.Deposit(X,Y);
    Layer.Wick(Y/Tile,F);
    uint32 Total=0;
    for(const FColor& C:Soak.Pixels) Total+=C.R;
    Expect(Total<=255 && Total>195 && Soak.Pixels[Y*Wales+Wales-1].R>0 &&
        Soak.Pixels[(Y+1)*Wales].R>Soak.Pixels[Y*Wales+Wales-1].R,
        TEXT("Capillary transfer is anisotropic and conservative across the seam"));
    for(int I=0;I<24*55;++I) Layer.Wick(I,F);
    Expect(Soak.Live.CountSetBits()==0,TEXT("Absorbed water dries and retired tiles stop updating"));
    // Two deposits in one upload tile. Change only the strain at the first.
    FPaint Pair;
    Pair.Soak.Allocate(Wales,Courses);
    auto SeedPair=[&]()
    {
        for(int U:{4,27})
        {
            Pair.Soak.Pixels[Y*Wales+U].R=255;
            Pair.Soak.Deposit(U,Y);
        }
        Pair.Wick(Y/Tile,F);
        return FIntPoint(Pair.Soak.Pixels[(Y+1)*Wales+4].R,Pair.Soak.Pixels[(Y+1)*Wales+27].R);
    };
    const FIntPoint Compact=SeedPair();
    Pair.Clear();
    F.Recover=.5;
    for(int Row=Y/6;Row<=Y/6+1;Row++)
        for(int U=1;U<=2;U++) F.Extension[FFabric::Index(U,Row)].Y=1.f;
    const FIntPoint Drawn=SeedPair();
    Expect(Drawn.X<Compact.X && Drawn.Y==Compact.Y,
        TEXT("Individual wet stitches respond to local extension inside one texture tile"));
    Layer.Stroke({.567,.33},{.567,.331},ELiquid::Water,.33);
    Layer.Stroke({.567,.33},{.567,.331},ELiquid::Ink,.33);
    for(int I=0;I<30*34;++I) Layer.Dry(I);
    Expect(Layer.Moisture({.567,.33},ELiquid::Water)==0. && Layer.Moisture({.567,.33},ELiquid::Ink)>.35,
        TEXT("Water evaporates faster than pigment"));

    FStudy Study;
    Study.Initialize();
    const int32 Stationary=Study.Add({1,{.555,.395}},ELiquid::Ink,.42);
    Study.Find(Stationary)->RestTime=5.;
    for(int I=0;I<60;I++) Study.Advance();
    Expect(Study.Paint[2].Soak.Live.CountSetBits()>0 && Study.Paint[2].Live.CountSetBits()==0 &&
        Study.Find(Stationary) && Study.Find(Stationary)->UV.Equals({.555,.395},1.e-8),
        TEXT("A stationary bead wets yarn without drawing a moving trail"));
    Study.Clear();
    Study.Add({1,{.995,.36}},ELiquid::Ink,.41);
    Study.Selected=Study.Add({1,{.005,.36}},ELiquid::Ink,.41);
    Study.Merge();
    Expect(Study.Drops.Num()==1 && Study.Find(Study.Selected) &&
        FMath::Min(Study.Drops[0].UV.X,1.-Study.Drops[0].UV.X)<.0002,
        TEXT("Coalescence across UV zero uses the shortest arc"));

    Study.Clear();
    Study.Grip={1,Pin};Study.Offset=Offset;
    for(int I=0;I<41;I++) Study.Advance();
    const auto Lifted=Study.Cloth[1].Sample(Pin);
    const FHit Pick=Study.Hit(Lifted.P+Lifted.N*2.,-Lifted.N,4.);
    Expect(Pick.Leg==1 && FVector::Distance(Pick.P,Lifted.P)<.10,
        TEXT("Picking updates collision bounds after deformation"));
    Study.Release();
    for(int I=0;I<64;I++) Study.Advance();
    const auto Unloaded=Study.Cloth[1].Sample(Pin);
    const auto Recovered=Study.Hit(Unloaded.P+Unloaded.N*2.,-Unloaded.N,4.);
    Expect(Recovered.Leg==1 && Recovered.UV.Equals(Pin,.003),TEXT("Picking follows recoil"));
    const int32 Flow=Study.Add({0,{.47,.15}},ELiquid::Water,.47);
    Study.Find(Flow)->RestTime=0.;
    for(int I=0;I<102;I++) Study.Advance();
    double Volume=0.;
    for(const auto& Drop:Study.Drops) Volume+=FMath::Pow(Drop.Radius,3.);
    Expect(Study.Find(Flow) && Study.Find(Flow)->UV.Y>.235 && Volume<FMath::Pow(.47,3.) &&
        Study.Paint[0].Live.CountSetBits()>0,TEXT("Flow deposits volume into its trail"));
    Expect(Study.Drops.ContainsByPredicate([](const FDrop& D){return D.Residual && D.Radius<.1;}),
        TEXT("Fine pinned beads separate from a moving meniscus"));
    Study.Clear();
    Study.Cloth[0].Opening={.999,.38}; Study.Cloth[0].Size=1.;
    Expect(Study.Cloth[0].InOpening({.001,.38}) && !Study.Cloth[0].InOpening({.50,.38}),
        TEXT("Unravelled edge crosses the periodic seam"));

    Study.Clear(); Study.Repair();
    const int Id=Study.Add({1,{.5,.27}},ELiquid::Water,.44);
    Study.Find(Id)->RestTime=0.;
    const int Tick0=Study.TickCount;
    double Y0=.27;
    bool EveryStep=true;
    for(int I=0;I<20;++I)
    {
        Study.Advance(true);
        auto* Drop=Study.Find(Id);
        EveryStep&=Drop && Drop->UV.Y>Y0;
        if(Drop) Y0=Drop->UV.Y;
    }
    Expect(EveryStep && Study.TickCount-Tick0==4,TEXT("Slow replay resolves five motion samples per transport tick"));

    Study.Clear();
    Study.Grip={1,Pin}; Study.Offset=Offset;
    for(int I=0;I<40;++I) Study.Advance();
    const int GelId=Study.Add(Study.Grip,ELiquid::Gel,.43);
    Study.Release();
    bool Neck=false,Recoiled=false,Separated=false;
    for(int I=0;I<166;++I)
    {
        Study.Advance(true);
        if(const auto* D=Study.Find(GelId))
        {
            Neck|=D->Thread;
            Recoiled|=D->Recoiling() && !D->BreakPoint.ContainsNaN();
            Separated|=D->Air && !D->Thread && !D->Recoiling() && D->SnapAt>0.;
        }
    }
    Expect(Neck && Recoiled && Separated,TEXT("Bridge thins, pinches and retracts before free flight"));

    VerifyFluid(Study);
    const auto* Scale=IConsoleManager::Get().FindConsoleVariable(TEXT("r.ScreenPercentage"));
    const float Original=Scale?Scale->GetFloat():0.f;
    SetDetailQuality(160);
    bool High=Scale && FMath::IsNearlyEqual(Scale->GetFloat(),160.f);
    SetDetailQuality(100);
    bool Native=Scale && FMath::IsNearlyEqual(Scale->GetFloat(),100.f);
    SetDetailQuality(0);
    Expect(High && Native && FMath::IsNearlyEqual(Scale->GetFloat(),Original),
        TEXT("Detail modes restore the project screen percentage"));
}

void AStockingStage::CheckLensMesh()
{
    const auto* Section=Liquid->GetProcMeshSection(0);
    int Rays=0;
    double Closest=1.,Farthest=0.;
    bool Finite=true;
    if(Section)
    {
        for(const auto& Vertex:Section->ProcVertexBuffer)
        {
            const FVector2D Patch=Vertex.UV3;
            if(FMath::Abs(Patch.X)<.5) continue;
            FVector2D Hit=Vertex.UV2+FVector2D(FMath::FloorToDouble(FMath::Abs(Patch.X)-.875),FMath::FloorToDouble(Patch.Y));
            Hit/=FVector2D(64.,128.);
            const double Error=FVector2D::Distance(Hit,DetailAnchor.UV);
            Finite&=FMath::IsFinite(Error);
            Closest=FMath::Min(Closest,Error); Farthest=FMath::Max(Farthest,Error);
            ++Rays;
        }
    }
    Expect(Finite && Rays>256 && Closest<.0004 && Farthest>.002 && Farthest<.035,
        TEXT("Refracted water rays span the lifted stitches under the bead"));
}

void AStockingStage::CheckFilamentMesh()
{
    // Detect an inside-out ribbon even if the simulation's thread flag is set.
    // UE's clockwise front faces have a negative cross product along the normal.
    const auto* Section=Liquid->GetProcMeshSection(0);
    int Triangles=0,Outward=0;
    if(Section)
    {
        const auto& Vertices=Section->ProcVertexBuffer;
        const auto& Indices=Section->ProcIndexBuffer;
        for(int I=0;I+2<Indices.Num();I+=3)
        {
            const auto& A=Vertices[Indices[I]];
            if(A.Color!=FColor::White) continue;
            const auto& B=Vertices[Indices[I+1]];
            const auto& C=Vertices[Indices[I+2]];
            const FVector Cross=(B.Position-A.Position)^(C.Position-A.Position);
            if(Cross.SquaredLength()<1.e-14) continue;
            ++Triangles;
            Outward+=(Cross|(A.Normal+B.Normal+C.Normal))<0.;
        }
    }
    Expect(Triangles>32 && Outward>.96*Triangles,TEXT("Gel thread triangles face the visible side of the material"));
}
