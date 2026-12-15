#include "StockingStage.h"

#if !UE_BUILD_SHIPPING
#include "Blueprint/UserWidget.h"
#if WITH_EDITOR
#include "AssetCompilingManager.h"
#endif
#include "Camera/CameraComponent.h"
#include "DynamicRHI.h"
#include "Engine/GameViewportClient.h"
#include "GameFramework/PlayerController.h"
#include "RenderTimer.h"
#include "UnrealClient.h"

void AStockingStage::BeginReview()
{
    bReview=FParse::Param(FCommandLine::Get(),TEXT("TextileReview"));
    bStress=FParse::Param(FCommandLine::Get(),TEXT("TextileStress"));
    bBenchmark=bStress || FParse::Param(FCommandLine::Get(),TEXT("TextileBenchmark"));
    bRecord=FParse::Param(FCommandLine::Get(),TEXT("TextileSequence"));
    bWetSequence=FParse::Param(FCommandLine::Get(),TEXT("WetSequence"));
    bGaugeSequence=bWetSequence || FParse::Param(FCommandLine::Get(),TEXT("YarnSequence"));
    bPeelSequence=FParse::Param(FCommandLine::Get(),TEXT("PeelSequence"));
    bFluidSequence=FParse::Param(FCommandLine::Get(),TEXT("FluidSequence"));
    bReview=bReview || bFluidSequence || bBenchmark || bRecord || bGaugeSequence || bPeelSequence;
    if(!bReview) return;
#if WITH_EDITOR
    FAssetCompilingManager::Get().FinishAllCompilation();
#endif
    if(Controls && !bBenchmark) Controls->SetVisibility(ESlateVisibility::Collapsed);
    Player->SetShowMouseCursor(false);
    IFileManager::Get().MakeDirectory(*(FPaths::ProjectSavedDir()/TEXT("TextileReview")),true);
    Clear();
    Sim.Random.Initialize(7529);
}
// Match a material point, not a world coordinate, so the two frames are at
// equal magnification even as the stocking rises off the backing.
void AStockingStage::UpdateReviewLens()
{
    if(!bGaugeSequence && (bBenchmark || bRecord || bPeelSequence || ReviewFrame<986)) return;
    const auto S=Sim.Cloth[1].Sample({.584,.389});
    const FRotator Aim=FRotationMatrix::MakeFromXZ(-S.N,-S.Dv).Rotator();
    Lens->SetRelativeRotation(Aim);
    Lens->SetRelativeLocation(S.P+S.N*9.75);
}
void AStockingStage::Review()
{
    using namespace Knit;
    const int32 Frame=++ReviewFrame;
    auto Camera=[&](FVector Target,double Distance,double Yaw,double Tilt)
    {
        const FRotator Aim(Tilt,Yaw,0);
        Lens->SetRelativeRotation(Aim);
        Lens->SetRelativeLocation(Target-Aim.Vector()*Distance);
    };
    auto Shoot=[&](const TCHAR* File)
    {
        const FString Path=FPaths::ProjectSavedDir()/TEXT("TextileReview")/(FString(File)+TEXT(".png"));
        FScreenshotRequest::RequestScreenshot(Path,false,false);
    };
    auto Point=[&](double U,double V)
    {
        return Sim.Cloth[1].Sample({U,V},true).P;
    };
    auto Place=[&](ELiquid Type,double U,double V,double Radius,double Wait)
    {
        Sim.Add({1,{U,V}},Type,Radius);
        Sim.Drops.Last().RestTime=Wait;
    };
    if(bFluidSequence)
    {
        if(Frame==1)
        {
            Clear(); Dark(); bSlow=true;
            Place(ELiquid::Water,.510,.251,.465,.068);
            Place(ELiquid::Water,.514,.271,.34,12.);
        }
        if(Frame==151)
        {
            Clear();
            Place(ELiquid::Ink,.530,.328,.48,.048);
            Place(ELiquid::Ink,.536,.349,.36,12.);
        }
        if(Frame<=300)
        {
            const bool Ink=Frame>150;
            const int Local=Ink?Frame-150:Frame;
            const FVector2D UV(Ink?.533:.512,(Ink?.343:.265)+.0025*FMath::SmoothStep(12.,60.,double(Local))+
                (Ink?.041:.059)*FMath::Pow(FMath::Clamp((Local-62.)/88.,0.,1.),1.32));
            const auto S=Sim.Cloth[1].Sample(UV);
            const FRotator Aim=FRotationMatrix::MakeFromXZ(-S.N,-S.Dv).Rotator();
            Lens->SetRelativeRotation(Aim);
            Lens->SetRelativeLocation(S.P+S.N*10.4);
            if(Local%10==0 && Sim.Drops.Num())
            {
                const auto& D=Sim.Drops[0];
                UE_LOG(LogTemp,Display,TEXT("FlowFrame %d groups=%d n=%d pins=%d released=%d r=%.3f reach=%.3f uv=%.5f"),
                    Frame,Sim.Drops.Num(),D.Fluid.Num(),D.Pinned,D.Released,D.Radius,D.Reach,D.UV.Y);
            }
            Shoot(*FString::Printf(TEXT("Fluid_%04d"),Frame-1));
        }
        if(Frame==308) FPlatformMisc::RequestExit(false);
        return;
    }
    if(bGaugeSequence || bPeelSequence)
    {
        if(Frame==1)
        {
            Clear(); Sim.Repair(); Dark(); bPinned=true;
            if(bPeelSequence) Sim.Grip={1,{.623,.306}};
            if(bWetSequence)
            {
                // Resting menisci follow material points until the grip releases.
                Place(ELiquid::Water,.584,.389,.325,30.);
                Place(ELiquid::Water,.567,.394,.143,30.);
                Place(ELiquid::Ink,.606,.387,.196,30.);
                Place(ELiquid::Water,.595,.383,.072,30.);
                Place(ELiquid::Water,.604,.395,.083,30.);
            }
            if(bPeelSequence)
                Camera(FVector(-10,20,65),67.,-11.,-3.);
        }
        if(Frame==45 && bGaugeSequence) Sim.Grip={1,{.59,.368}};
        if(Frame<167)
        {
            const double T=FMath::SmoothStep(44.,125.,double(Frame));
            Sim.Offset=T*(bPeelSequence?FVector(-7.,12.,1.):FVector(-8.,7.2,1.7));
        }
        if(Frame==72 && bPeelSequence)
            for(int I=0;I<4;I++)
                Place(ELiquid::Gel,.544+I*.019,.185+.017*(I%3),.37+.053*I,.046+.033*I);
        if(Frame==134 && bPeelSequence) Place(ELiquid::Gel,.623,.306,.54,35.);
        if(Frame==167) {Release();bSlow=true;}
        if(Frame==253) bSlow=false;
        if(Frame>=24 && Frame<264)
            Shoot(*FString::Printf(TEXT("%s_%04d"),bPeelSequence?TEXT("Pull"):(bWetSequence?TEXT("Wet"):TEXT("Stitch")),Frame-24));
        if(Frame>=272) FPlatformMisc::RequestExit(false);
        return;
    }
    if(Frame==1)
    {
        Camera(Point(.502,.443),67,0,0);
        // A controlled ink release along the knee, with a few beads pinned to dry yarns.
        constexpr double Drops[][4]={{.434,.194,.43,.19},{.477,.23,.354,.24},{.551,.17,.325,.34},
            {.566,.211,.49,.095},{.51,.233,.286,.46},{.46,.26,.37,.54},{.53,.241,.34,.63},{.589,.345,.41,35.},
            {.493,.405,.33,35.},{.451,.426,.30,35.},{.556,.505,.44,35.}};
        for(const auto& D:Drops) Place(ELiquid::Ink,D[0],D[1],D[2],D[3]);
    }
    if(bRecord)
    {
        if(Frame>=48 && Frame<168) Shoot(*FString::Printf(TEXT("Motion_%04d"),Frame-48));
        if(Frame==180) FPlatformMisc::RequestExit(false);
        return;
    }
    switch(Frame)
    {
    case 80: Shoot(TEXT("RubyKnee"));break;
    case 85: Camera(Point(.502,.465),36,-4.,0.);break;
    case 97: Shoot(TEXT("RubyMacro"));break;
    case 98: Clear();Camera(Point(.53,.309),47,-13,3);break;
    case 112: Shoot(TEXT("DryKnit"));break;
    case 113:
        Place(ELiquid::Water,.474,.158,.43,.06);
        Place(ELiquid::Water,.517,.160,.59,.22);
        Place(ELiquid::Water,.554,.197,.39,.12);
        Place(ELiquid::Water,.586,.22,.26,.3);
        Place(ELiquid::Water,.48,.32,.19,35.);
        Place(ELiquid::Water,.492,.25,.16,35.);
        break;
    case 166: Shoot(TEXT("ClearWater"));break;
    case 167: Camera(Point(.535,.31),27,-6,3);break;
    case 184: Shoot(TEXT("ClearMacro"));break;
    case 185:
        Clear(); Camera(FVector(-7,0,60),145,0,0);
        Water(); Sim.Feed=true;break;
    case 290: Shoot(TEXT("Onyx"));break;
    case 291:
        Clear(); Gel(); Sim.Grip={1,{.623,.306}};bPinned=true;
        Camera(FVector(-10,20,65),83,-11.,-3.);Sim.Offset=FVector(-7,12,1);
        break;
    case 309: Shoot(TEXT("SheerFront"));break;
    case 310: Camera(FVector(-10,20,65),83,-51.,-3.);break;
    case 314: Shoot(TEXT("SheerSide"));break;
    case 315:
        Camera(FVector(-10,20,65),83,-11.,-3.);
        for(int I=0;I<6;I++) Place(ELiquid::Gel,.51+I*.021,.17+.022*(I%3),.50,.02+.016*I);
        break;
    case 351: Place(ELiquid::Gel,.623,.306,.62,35.);break;
    case 355: Shoot(TEXT("Stretched"));break;
    case 358: Release();bSlow=true;break;
    case 381: Shoot(TEXT("Filaments"));break;
    case 419: Shoot(TEXT("Released"));break;
    case 422:
        Clear();bSlow=false; Sim.Grip={1,{.559,.339}};
        Sim.Offset=FVector(-14,17,0);bPinned=true;
        Camera(Point(.541,.364),53,-8,1);break;
    case 486: Shoot(TEXT("SheerTorn"));break;
    case 491: Release();Dye();break;
    case 516:
        Place(ELiquid::Ink,.56,.19,.47,.03);
        Place(ELiquid::Ink,.598,.167,.44,.12);break;
    case 576: Shoot(TEXT("Ladder"));break;
    case 578:
        Clear();Sim.Repair();Pale();
        Camera(Point(.52,.458),61,-4,0);
        for(int I=0;I<5;I++) Place(ELiquid::Ink,.41+I*.043,.16+.012*(I%2),.29+.047*I,.02+.11*I);
        break;
    case 681: Shoot(TEXT("IvoryInk"));break;
    case 682: Camera(FVector(-2,0,28),155,-3,-5);Clear();break;
    case 697: Shoot(TEXT("IvoryLower"));break;
    case 701: Dark();Camera(FVector(-1,0,48),270,20,-11);break;
    case 730: Shoot(TEXT("Full"));break;
    case 732:
        Clear(); Sim.Repair(); bSlow=false; Dark();
        Camera(Point(.584,.389),13.,-29.,0);break;
    case 750: Shoot(TEXT("LoopRest"));break;
    case 751:
        Sim.Grip={1,{.590,.368}}; bPinned=true;
        Sim.Offset=FVector(-8.,7.2,1.7);break;
    case 772: Camera(Sim.Cloth[1].Sample({.584,.389}).P,13.,-29.,0.);break;
    case 787:
        for(int I=0;I<6;I++)
        {
            const FVector2D UV(.584,.368+I*.021);
            const auto Stretch=Sim.Cloth[1].LocalExtension(UV);
            UE_LOG(LogTemp,Display,TEXT("KnitReview strain UV=%.3f,%.3f waleSpan=%.3f courseSpan=%.3f"),
                UV.X,UV.Y,1.+Stretch.X,1.+Stretch.Y);
        }
        Shoot(TEXT("LoopDraw"));break;
    case 788: Camera(Sim.Cloth[1].Sample({.584,.389}).P,35.,-29.,0.);break;
    case 804: Shoot(TEXT("LoopSpan"));break;
    case 805: Release();Camera(Point(.584,.389),13.,-29.,0.);break;
    case 859: Shoot(TEXT("LoopReturn"));break;
    case 860: Camera(Point(.539,.34),7.,-15.,0.);break;
    case 883: Shoot(TEXT("LoopStudy"));break;
    case 885:
        Clear();Camera(Point(.5,.438),12.6,0.,0.);
        Place(ELiquid::Water,.497,.437,.423,35.);
        Place(ELiquid::Water,.516,.428,.124,35.);
        Place(ELiquid::Water,.539,.452,.206,35.);
        Place(ELiquid::Water,.468,.444,.102,35.);
        Place(ELiquid::Water,.481,.423,.091,35.);
        break;
    case 910: Shoot(TEXT("WaterLens"));break;
    case 911:
        Clear();Place(ELiquid::Ink,.50,.393,.39,.02);
        Place(ELiquid::Ink,.527,.442,.27,35.);
        Place(ELiquid::Ink,.482,.433,.121,35.);break;
    case 934: Shoot(TEXT("InkLens"));break;
    case 981: Shoot(TEXT("InkSoak"));break;
    case 986: Clear(); Sim.Repair(); break;
    case 1012: Shoot(TEXT("MatchedRest"));break;
    case 1013: Sim.Grip={1,{.59,.368}}; bPinned=true; Sim.Offset=FVector(-8.,7.2,1.7);break;
    case 1048: Shoot(TEXT("MatchedStretch"));break;
    case 1049: Release();break;
    case 1102: Shoot(TEXT("MatchedReturn"));break;
    case 1103:
        Place(ELiquid::Water,.584,.389,.325,30.);
        Place(ELiquid::Water,.567,.394,.143,30.);
        Place(ELiquid::Ink,.606,.387,.196,30.);
        Place(ELiquid::Water,.595,.383,.072,30.);
        break;
    case 1120: Shoot(TEXT("WetRest"));break;
    case 1121: Sim.Grip={1,{.59,.368}};bPinned=true;Sim.Offset=FVector(-8.,7.2,1.7);break;
    case 1160: Shoot(TEXT("WetDraw"));break;
    case 1168: Pale();break;
    case 1185: Shoot(TEXT("WetIvory"));break;
    case 1196: FPlatformMisc::RequestExit(false);break;
    default:break;
    }
}
void AStockingStage::BenchmarkReport(const TCHAR* Scenario)
{
    auto Quantile=[](TArray<double>& Values,double Q)
    {
        Values.Sort();
        const int Index=FMath::Clamp(FMath::FloorToInt(Values.Num()*Q),0,Values.Num()-1);
        return Values.Num()?Values[Index]:0.;
    };
    const int N=FrameTimes.Num();
    UE_LOG(LogTemp,Display,TEXT("KnitPerf %s n=%d frame_p50_ms=%.3f frame_p95_ms=%.3f frame_p99_ms=%.3f gpu_p95_ms=%.3f render_p95_ms=%.3f solver_p95_ms=%.3f upload_p95_ms=%.3f"),
        Scenario,N,Quantile(FrameTimes,.5),Quantile(FrameTimes,.95),Quantile(FrameTimes,.99),
        Quantile(GpuTimes,.95),Quantile(RenderTimes,.95),Quantile(SolutionTimes,.95),Quantile(TransferTimes,.95));
    FrameTimes.Reset(); RenderTimes.Reset(); GpuTimes.Reset(); SolutionTimes.Reset(); TransferTimes.Reset();
}
void AStockingStage::BenchmarkFrame()
{
    using namespace Knit;
    constexpr int Warmup=180, Measure=600, Count=Warmup+Measure;
    int32 Scene=ReviewFrame/Count, T=ReviewFrame%Count;
    ++ReviewFrame;
    double Now=FPlatformTime::Seconds();
    if(T==0)
    {
        Clear();Release();Sim.Repair();
        Sim.Random.Initialize(91019);
        if(Scene>2) { FPlatformMisc::RequestExit(false);return; }
    }
    int Number=Scene==2?128:32;
    if(Scene==1)
    {
        Sim.Grip={1,{.619,.334}};bPinned=true;
        double Time=T/60.;
        Sim.Offset=FVector(-5.6,7.+5.*FMath::Sin(Time*4.27),3*FMath::Cos(Time*3.7));
    }
    // Do not let tiny stationary satellites displace the moving benchmark
    // load. Report the cost of the requested primary droplet count.
    Sim.Drops.RemoveAllSwap([](const FDrop& D){return D.Residual;},EAllowShrinking::No);
    while(Sim.Drops.Num()<Number)
    {
        int Id=Sim.LastId;
        Sim.Add({Id%2,{Sim.Random.FRandRange(.345f,.655f),Sim.Random.FRandRange(.092f,.68f)}},
            ELiquid(Id%3),Sim.Random.FRandRange(.26f,.52f));
    }
    if(T>=Warmup)
    {
        FrameTimes.Add((Now-PrevFrameStart)*1000.);
        RenderTimes.Add(FPlatformTime::ToMilliseconds(GRenderThreadTime));
        GpuTimes.Add(FPlatformTime::ToMilliseconds(RHIGetGPUFrameCycles()));
        SolutionTimes.Add(LastSolution);
        TransferTimes.Add(LastTransfer);
    }
    PrevFrameStart=Now;
    if(T==Count-1) BenchmarkReport(Scene==0?TEXT("Flow32"):(Scene==1?TEXT("Pull32"):TEXT("Flow128")));
}
#endif
