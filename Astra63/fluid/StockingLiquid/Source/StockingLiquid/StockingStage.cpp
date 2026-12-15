#include "StockingStage.h"
#include "Camera/CameraComponent.h"
#include "GameFramework/PlayerController.h"
#include "Engine/World.h"
#include "EngineUtils.h"
#include "Engine/GameViewportClient.h"
#include "Engine/Engine.h"
#include "HAL/IConsoleManager.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "UnrealClient.h"
#include "Blueprint/UserWidget.h"
#include "Components/Button.h"
#include "Components/TextBlock.h"

AStockingMode::AStockingMode()
{
    DefaultPawnClass=nullptr;
}
void AStockingMode::StartPlay()
{
    Super::StartPlay();
    if(!TActorIterator<AStockingStage>(GetWorld())) GetWorld()->SpawnActor<AStockingStage>();
}
void AStockingStage::BeginPlay()
{
    Super::BeginPlay();
    Player=GetWorld()->GetFirstPlayerController();
    if(!Player) {SetActorTickEnabled(false);return;}
    Sim.Initialize();
    SetupView();
    Player->bAutoManageActiveCameraTarget=false;
    Player->SetViewTarget(this);
    Player->SetShowMouseCursor(true);
    FInputModeGameAndUI Mode;
    Mode.SetHideCursorDuringCapture(false).SetLockMouseToViewportBehavior(EMouseLockMode::DoNotLock);
    Player->SetInputMode(Mode);
    BuildPanel();
    bCheck=FParse::Param(FCommandLine::Get(),TEXT("StudioCheck"));
    Sim.Feed=bStartDripping;
    for(int I=0;I<7;I++)
    {
        Sim.Add({I%2,{.387+.034*I,.105+.044*(I%4)}},Knit::ELiquid::Water,I==3?.59:.32+.045*(I%5));
        Sim.Drops.Last().RestTime+=I*.19;
    }
    for(int I=0;I<11;I++)
    {
        Sim.Add({I%2,{Sim.Random.FRandRange(.365f,.635f),Sim.Random.FRandRange(.16f,.54f)}},Knit::ELiquid::Water,Sim.Random.FRandRange(.135f,.215f));
        Sim.Drops.Last().RestTime=.055;
    }
    UpdateCamera(1.f);Upload();UpdatePanel();
#if !UE_BUILD_SHIPPING
    BeginReview();
#endif
}
void AStockingStage::SetDetailQuality(int32 Percent)
{
    if(auto* Variable=IConsoleManager::Get().FindConsoleVariable(TEXT("r.ScreenPercentage")))
    {
        // A tagged override only while playing. No user settings are written.
        const FName Tag(TEXT("StockingLiquidDetail"));
        if(QualityOverride) Variable->Unset(ECVF_SetByCode,Tag);
        QualityOverride=Percent;
        if(Percent) Variable->Set(float(Percent),ECVF_SetByCode,Tag);
    }
}
void AStockingStage::EndPlay(const EEndPlayReason::Type Reason)
{
    if(QualityOverride) SetDetailQuality(0);
    Super::EndPlay(Reason);
}
void AStockingStage::Release()
{
    Sim.Release();
    bGaugePull=false;
    bPinned=false;bHolding=false;Press=Knit::FHit();Depth=0;
}
double AStockingStage::FocalPixels(int ViewportHeight) const
{
    // The camera maintains vertical FOV. A narrow PIE panel or ultrawide
    // viewport changes horizontal coverage, not the scale of the stitches.
    const double HalfX=FMath::DegreesToRadians(double(Lens->FieldOfView)*.5);
    return .5*FMath::Max(1,ViewportHeight)*Lens->AspectRatio/FMath::Tan(HalfX);
}
void AStockingStage::StartGaugePull()
{
    if(!DetailAnchor.Valid() || DetailAnchor.Inner || bHolding || Sim.Grip.Valid()) return;
    const auto& Fabric=Sim.Cloth[DetailAnchor.Leg];
    // Hold a nearby row so the chosen stitch stays in the camera centre.
    // Only the grip target is prescribed. The cloth, fluid and lens are live.
    const double Direction=DetailAnchor.UV.Y>.09?-1.:1.;
    FVector2D UV=DetailAnchor.UV+FVector2D(.006,Direction*.021);
    UV.X-=FMath::FloorToDouble(UV.X);
    if(Fabric.InOpening(UV)) return;
    const auto Base=Fabric.Sample(UV,true);
    const FVector Across=Base.Du.GetSafeNormal();
    const FVector Down=(Base.N^Across).GetSafeNormal();
    GaugeOffset=Base.N*11.08+Across*1.45+Down*(1.94*Direction);
    Sim.Grip={DetailAnchor.Leg,UV};
    GaugeTime=0.;
    bGaugePull=true;
    bFollowGauge=true;
}
void AStockingStage::ReadInput()
{
    using namespace Knit;
    float X=0,Y=0;
    bool HasMouse=Player->GetMousePosition(X,Y);
    if(bCheck)
    {
        X=TestCursor.X;
        Y=TestCursor.Y;
        HasMouse=true;
    }
    if(!HasMouse && !bCheck && !Player->IsInputKeyDown(EKeys::LeftMouseButton))
    {
        bHolding=false;
        if(!bPinned && !bGaugePull && Sim.Grip.Valid()) Release();
    }
    FVector2D Mouse(X,Y);
    auto Pressed=[&](FKey Key){return Player->WasInputKeyJustPressed(Key);};
    auto UnderMouse=[&]()
    {
        FVector Start,Ray;
        if(!HasMouse || !Player->DeprojectScreenPositionToWorld(X,Y,Start,Ray)) return FHit();
        auto T=GetActorTransform();
        return Sim.Hit(T.InverseTransformPosition(Start),T.InverseTransformVectorNoScale(Ray));
    };
    bool Left=Player->IsInputKeyDown(EKeys::LeftMouseButton);
    bool Right=Player->IsInputKeyDown(EKeys::RightMouseButton);
    if(Pressed(EKeys::Q)) SetDetailQuality(QualityOverride==0?160:(QualityOverride==160?100:0));
    if(Pressed(EKeys::H) && Controls)
    {
        bClean=!bClean;
        Controls->SetVisibility(bClean?ESlateVisibility::Collapsed:ESlateVisibility::Visible);
    }
    if(Pressed(EKeys::M) && !bHolding)
    {
        bFollowGauge=false;
        if(DetailAnchor.Valid()) DetailAnchor=FHit();
        else
        {
            DetailAnchor=UnderMouse();
            if(!DetailAnchor.Valid()) DetailAnchor=Sim.Grip.Valid()?Sim.Grip:FHit{1,{.542,.396}};
            const auto S=Sim.Cloth[DetailAnchor.Leg].Sample(DetailAnchor.UV,DetailAnchor.Inner);
            const FRotator Look=(-S.N).Rotation();
            DetailYaw=Look.Yaw;DetailPitch=FMath::Clamp(Look.Pitch,-56.,56.);
            DetailRange=14.; bManualDetailOrbit=false;
            bTracking=false;
        }
    }
    if(Pressed(EKeys::B) && !bHolding)
    {
        // A repeatable close-up. Only the starting positions and release
        // delay are prescribed. No scripted merge, motion or camera path.
        auto Hit=UnderMouse();
        if(!Hit.Valid() || Hit.Inner || Hit.UV.Y<.04 || Hit.UV.Y>.95) Hit={1,{.512,.266}};
        DetailAnchor=Hit; DetailRange=11.; bTracking=false;
        bManualDetailOrbit=false; bSlow=true;
        const auto Patch=Sim.Cloth[Hit.Leg].Sample(Hit.UV);
        const auto Axis=FVector::VectorPlaneProject(FVector::DownVector,Patch.N).GetSafeNormal();
        FHit Upper=Hit,Lower=Hit;
        Upper.UV+=Patch.Resolve(-Axis*1.40+Patch.Du.GetSafeNormal()*.09);
        Lower.UV+=Patch.Resolve(Axis*.55-Patch.Du.GetSafeNormal()*.09);
        Sim.Add(Upper,Sim.Kind,.465*DropScale);
        Sim.Drops.Last().RestTime=.14;
        Sim.Add(Lower,Sim.Kind,.34*DropScale);
        Sim.Drops.Last().RestTime=1.4;
    }
    if(Pressed(EKeys::G)) StartGaugePull();
    if(Pressed(EKeys::One))
    {
        if(bPinned) Release();
        else if(Sim.Grip.Valid()) {bPinned=true;bHolding=false;bGaugePull=false;Press=FHit();}
    }
    if(Pressed(EKeys::Two)) Sim.Repair();
    if(Pressed(EKeys::Three)) Follow();
    if(Pressed(EKeys::SpaceBar)) Slow();
    if(Pressed(EKeys::R)) Clear();
    if(Pressed(EKeys::V)) View();
    if(Pressed(EKeys::F)) Rain();
    if(bGaugePull && (!DetailAnchor.Valid() || !Player->IsInputKeyDown(EKeys::G))) Release();
    if(Pressed(EKeys::L))
    {
        if(bTracking && Sim.Drops.Num())
        {
            int I=Sim.Drops.IndexOfByPredicate([&](const FDrop& D){return D.Id==Sim.Selected;});
            Sim.Selected=Sim.Drops[(I+1)%Sim.Drops.Num()].Id;
        }
        else
        {
            FHit H0=UnderMouse();
            if(Sim.Grip.Valid()) {H0=Sim.Grip;H0.UV.Y=FMath::Max(.005,H0.UV.Y-.022);}
            if(!H0.Valid()) H0={1,{.54,.14}};
            Sim.Add(H0,Sim.Kind,.49*DropScale);
        }
    }
    if(!bGaugePull && Pressed(EKeys::LeftMouseButton))
    {
        bFollowGauge=false;
        Press=UnderMouse();Anchor=Mouse;
        bHolding=Press.Valid();
        if(bHolding) DragDistance=FMath::Max(1.,(Press.P-Lens->GetRelativeLocation())|Lens->GetForwardVector());
    }
    int Width=0,Height=0;
    Player->GetViewportSize(Width,Height);
    const double DepthCm=bHolding?DragDistance:Boom;
    const double Pixel=DepthCm/FocalPixels(Height);
    double Scroll=(Pressed(EKeys::MouseScrollUp)?1.:0.)-(Pressed(EKeys::MouseScrollDown)?1.:0.);
    if(bHolding && !bPinned && !Press.Inner && HasMouse && (Sim.Grip.Valid() || (Mouse-Anchor).Size()>FMath::Max(3.,Height/135.)))
    {
        Sim.Grip=Press;
        Depth=FMath::Clamp(Depth+Scroll*1.35,-6.,12.);
        FVector2D Motion=Mouse-Anchor;
        FVector Delta=Lens->GetRightVector()*Motion.X*Pixel-Lens->GetUpVector()*Motion.Y*Pixel;
        FVector N=Sim.Cloth[Press.Leg].Sample(Press.UV,true).N;
        double Amount=Delta.Size();
        Delta+=N*FMath::Max(0.,Amount*.36+Depth-FMath::Min(0.,Delta|N));
        Sim.Offset=Delta.GetClampedToMaxSize(25.);
    }
    else if(Scroll!=0)
    {
        const double Factor=FMath::Pow(.87,Scroll);
        if(bTracking) FollowRange=FMath::Clamp(FollowRange*Factor,7.,85.);
        else if(DetailAnchor.Valid()) DetailRange=FMath::Clamp(DetailRange*Factor,5.,70.);
        else Range=FMath::Clamp(Range*Factor,39.,270.);
    }
    if(DetailAnchor.Valid() && !bHolding && HasMouse && Player->IsInputKeyDown(EKeys::MiddleMouseButton))
    {
        auto S=Sim.Cloth[DetailAnchor.Leg].Sample(DetailAnchor.UV,DetailAnchor.Inner);
        FVector2D Movement=Mouse-LastMouse;
        FVector2D Delta=S.Resolve(Pixel*(Lens->GetUpVector()*Movement.Y-Lens->GetRightVector()*Movement.X));
        DetailAnchor.UV+=Delta;
        DetailAnchor.UV.X-=FMath::FloorToDouble(DetailAnchor.UV.X);
        DetailAnchor.UV.Y=FMath::Clamp(DetailAnchor.UV.Y,.003,.997);
    }
    if(bHolding && !Left)
    {
        if(!Sim.Grip.Valid() || bPinned)
        {
            if(HasMouse && (Anchor-Mouse).Size()<FMath::Max(4.,Height/130.)) Sim.Add(Press,Sim.Kind,Sim.Random.FRandRange(.36f,.57f)*DropScale);
            bHolding=false;Press=FHit();
        }
        else Release();
    }
    if(!bHolding && !bTracking && Right && bOrbit && HasMouse)
    {
        if(DetailAnchor.Valid() && !bManualDetailOrbit)
        {
            const FRotator Current=Lens->GetRelativeRotation();
            DetailYaw=Current.Yaw; DetailPitch=Current.Pitch; bManualDetailOrbit=true;
        }
        double& Yaw=DetailAnchor.Valid()?DetailYaw:Azimuth;
        double& Elevation=DetailAnchor.Valid()?DetailPitch:Pitch;
        Yaw=FMath::UnwindDegrees(Yaw-(Mouse.X-LastMouse.X)*.27);
        Elevation=FMath::Clamp(Elevation+(Mouse.Y-LastMouse.Y)*.20,DetailAnchor.Valid()?-75.:-22.,DetailAnchor.Valid()?75.:20.);
    }
    bOrbit=Right&&HasMouse;LastMouse=Mouse;
}
void AStockingStage::UpdateCamera(float Dt)
{
    auto* D=Sim.Find(Sim.Selected);
    if(!D || (D->Inner && !D->Air && !Sim.Cloth[D->Leg].InOpening(D->UV))) bTracking=false;
    if(bHolding && (bTracking || DetailAnchor.Valid()))
    {
        // Keep the drag plane fixed, even when the wheel pulls the patch
        // through the original lens position at the closest macro setting.
        if(Sim.Grip.Valid() && !bPinned)
        {
            const FVector NearPoint=Sim.Cloth[Sim.Grip.Leg].Sample(Sim.Grip.UV).P;
            const FVector Forward=Lens->GetForwardVector();
            const double Clearance=(NearPoint-Lens->GetRelativeLocation())|Forward;
            if(Clearance<3.25)
            {
                Boom+=3.25-Clearance;
                Lens->SetRelativeLocation(Focus-Forward*Boom);
            }
        }
        return;
    }
    FRotator Angle(Pitch,Azimuth,0);
    FVector Goal(-1,0,bLower?28.:59.);
    double Distance=Range;
    if(bTracking && D)
    {
        Goal=D->P+D->Velocity*(D->Air?.025:.068);
        Distance=FollowRange;
        if(!D->Air) Angle=FRotator(0,(-D->Outward).Rotation().Yaw,0);
        else Angle=Lens->GetRelativeRotation();
    }
    else if(DetailAnchor.Valid())
    {
        const auto S=Sim.Cloth[DetailAnchor.Leg].Sample(DetailAnchor.UV,DetailAnchor.Inner);
        Goal=S.P;
        Angle=bManualDetailOrbit?FRotator(DetailPitch,DetailYaw,0):FRotationMatrix::MakeFromXZ(-S.N,-S.Dv).Rotator();
        Distance=DetailRange;
    }
    // A constant stand-off prevents the moving surface from crossing the near
    // plane. Preserve smooth entry/exit, and follow the same yarn during recoil.
    if(bFollowGauge && DetailAnchor.Valid() && !bTracking)
    {
        Focus=Goal;
        Lens->SetRelativeRotation(Angle);
        Boom=FMath::FInterpTo(Boom,Distance,Dt,12.);
        Lens->SetRelativeLocation(Goal-Angle.Vector()*Boom);
        if(!Sim.Grip.Valid() && Sim.Cloth[DetailAnchor.Leg].Recover<=0) bFollowGauge=false;
        return;
    }
    Focus=FMath::VInterpTo(Focus,Goal,Dt,12);
    FRotator Orientation=FMath::RInterpTo(Lens->GetRelativeRotation(),Angle,Dt,14);
    Lens->SetRelativeRotation(Orientation);
    Boom=FMath::FInterpTo(Boom,Distance,Dt,12.);
    Lens->SetRelativeLocation(Focus-Orientation.Vector()*Boom);
}
void AStockingStage::Tick(float DeltaSeconds)
{
    Super::Tick(DeltaSeconds);
    if(!Player) return;
    float Dt=FMath::Min(.05f,DeltaSeconds);
#if !UE_BUILD_SHIPPING
    if(bReview)
    {
        Dt=1.f/60;
        if(bStress) StressFrame();
        else if(bBenchmark) BenchmarkFrame();
        else Review();
    }
    else
#endif
    if(bCheck) { Dt=1.f/60; CheckRun(); }
    else ReadInput();
#if !UE_BUILD_SHIPPING
    const double Start=bBenchmark?FPlatformTime::Seconds():0.;
#endif
    TimeBank+=Dt;
    while(TimeBank>=Knit::Step)
    {
        if(bGaugePull)
        {
            GaugeTime+=Knit::Step*(bSlow?.2:1.);
            Sim.Offset=GaugeOffset*FMath::SmoothStep(0.,1.12,GaugeTime);
        }
        Sim.Advance(bSlow);
        TimeBank-=Knit::Step;
    }
#if !UE_BUILD_SHIPPING
    if(bBenchmark) LastSolution=(FPlatformTime::Seconds()-Start)*1000.;
    if(bReview && !bBenchmark) UpdateReviewLens();
    else
#endif
    {
        UpdateCamera(Dt);
    }
    Upload();
#if !UE_BUILD_SHIPPING
    if(bBenchmark) LastTransfer=(FPlatformTime::Seconds()-Start)*1000.-LastSolution;
#endif
    Elapsed+=Dt;
    if(Elapsed-LastUI>.09) {UpdatePanel();LastUI=Elapsed;}
}
void AStockingStage::ConnectButton(FName Name,FName Callback)
{
    if(auto* Button=Cast<UButton>(Controls->GetWidgetFromName(Name)))
    {
        FScriptDelegate Delegate;Delegate.BindUFunction(this,Callback);
        Button->OnClicked.AddUnique(Delegate);
    }
}
void AStockingStage::BuildPanel()
{
    auto* Blueprint=LoadClass<UUserWidget>(nullptr,TEXT("/Game/UI/GPT6/WBP_SurfaceControls_GPT6.WBP_SurfaceControls_GPT6_C"));
    if(!Blueprint) return;
    Controls=CreateWidget<UUserWidget>(Player,Blueprint);
    Controls->AddToViewport(10);
    // Keep the existing Blueprint guides legible over both shades at full zoom.
    for(const FName Name:{FName("Eyebrow"),FName("Title"),FName("Status"),FName("MouseGuide"),
        FName("CameraGuide"),FName("KeyGuide")})
    {
        if(auto* Text=Cast<UTextBlock>(Controls->GetWidgetFromName(Name)))
        {
            auto Font=Text->GetFont();
            Font.OutlineSettings.OutlineSize=1;
            Font.OutlineSettings.OutlineColor=FLinearColor(.007f,.011f,.016f,.62f);
            Text->SetFont(Font);
            Text->SetShadowColorAndOpacity(FLinearColor(.004f,.008f,.015f,.69f));
            Text->SetShadowOffset(FVector2D(.75,1.0));
        }
    }
    for(FName Name:{FName("Water"),FName("Dye"),FName("Gel"),FName("Dark"),FName("Pale"),FName("Rain"),FName("Slow"),FName("Clear"),FName("View"),FName("Follow")})
        ConnectButton(Name,Name);
}
void AStockingStage::Water(){Sim.Kind=Knit::ELiquid::Water;}
void AStockingStage::Dye(){Sim.Kind=Knit::ELiquid::Ink;}
void AStockingStage::Gel(){Sim.Kind=Knit::ELiquid::Gel;}
void AStockingStage::Dark(){bIvory=false;}
void AStockingStage::Pale(){bIvory=true;}
void AStockingStage::Rain(){Sim.Feed=!Sim.Feed;}
void AStockingStage::Slow(){bSlow=!bSlow;}
void AStockingStage::Clear(){Sim.Clear();bTracking=false;}
void AStockingStage::View()
{
    bTracking=false; DetailAnchor=Knit::FHit(); bLower=!bLower;Range=bLower?151:159;Azimuth=Pitch=0;
}
void AStockingStage::Follow()
{
    if(bTracking){bTracking=false;return;}
    DetailAnchor=Knit::FHit();
    if(!Sim.Drops.Num()) Sim.Add({1,{.51,.15}},Sim.Kind,.48*DropScale);
    float X=0,Y=0;
    Player->GetMousePosition(X,Y);
    double Best=1.e12;
    Sim.Selected=Sim.Drops.Last().Id;
    for(const auto& D:Sim.Drops)
    {
        FVector2D Pos;
        if(!Player->ProjectWorldLocationToScreen(GetActorTransform().TransformPosition(D.P),Pos)) continue;
        double Delta=(Pos-FVector2D(X,Y)).SizeSquared();
        if(Delta<Best) {Best=Delta;Sim.Selected=D.Id;}
    }
    bTracking=true;
}
void AStockingStage::UpdatePanel()
{
    for(auto& M:SurfaceMats) if(M) M->SetVectorParameterValue(TEXT("Options"),FLinearColor(bIvory?1:0,1,0));
    for(auto& M:SpanMats) if(M) M->SetVectorParameterValue(TEXT("Options"),FLinearColor(bIvory?1:0,1,0));
    if(!Controls) return;
    auto Mark=[&](FName Name,bool Active,const TCHAR* Color)
    {
        if(auto* B=Cast<UButton>(Controls->GetWidgetFromName(Name)))
            B->SetBackgroundColor(FLinearColor::FromSRGBColor(FColor::FromHex(Active?Color:TEXT("213443"))));
    };
    auto Label=[&](FName Name,FString Value)
    {
        if(auto* T=Cast<UTextBlock>(Controls->GetWidgetFromName(Name))) T->SetText(FText::FromString(Value));
    };
    const TCHAR* Teal=TEXT("147886");
    Mark(TEXT("Water"),Sim.Kind==Knit::ELiquid::Water,Teal);
    Mark(TEXT("Dye"),Sim.Kind==Knit::ELiquid::Ink,TEXT("A73551"));
    Mark(TEXT("Gel"),Sim.Kind==Knit::ELiquid::Gel,TEXT("67659B"));
    Mark(TEXT("Dark"),!bIvory,Teal);Mark(TEXT("Pale"),bIvory,Teal);
    Mark(TEXT("Rain"),Sim.Feed,Teal);Mark(TEXT("Slow"),bSlow,Teal);Mark(TEXT("Follow"),bTracking,Teal);
    Label(TEXT("MouseGuide"),DetailAnchor.Valid() && !DetailAnchor.Inner?
        TEXT("Hold G to stretch     /     1 to pin"):TEXT("Click to drop     /     Drag to stretch"));
    Label(TEXT("CameraGuide"),DetailAnchor.Valid()?TEXT("M   Return      Middle drag   Pan      Wheel   Zoom      H   Hide"):
        TEXT("Right drag   Orbit     Wheel   Zoom / pull     M   Macro     H   Hide"));
    Label(TEXT("KeyGuide"),TEXT("1  Pin    2  Repair    3  Follow    L  Drop    B  Pair    Q  Detail"));
    Label(TEXT("ViewLabel"),bLower?TEXT("Upper view"):TEXT("Lower view"));
    Label(TEXT("FollowLabel"),bTracking?TEXT("Return"):TEXT("Follow"));
    Label(TEXT("SlowLabel"),bSlow?TEXT("Slow motion   0.2x"):TEXT("Slow motion"));
    FString Mode=bPinned?TEXT("Pinned    /    1 to release"):(Sim.Grip.Valid()?TEXT("Pulling    /    1 to pin"):(bTracking?TEXT("Following    /    L to cycle"):(DetailAnchor.Valid()?TEXT("Knit detail"):TEXT("Free view"))));
    if(DetailAnchor.Valid() && !DetailAnchor.Inner)
    {
        const auto Strain=Sim.Cloth[DetailAnchor.Leg].LocalExtension(DetailAnchor.UV);
        Mode=FString::Printf(TEXT("%s    W %.2fx    H %.2fx"),
            bPinned?TEXT("Pinned"):(bGaugePull?TEXT("Pulling"):TEXT("Knit detail")),1.+Strain.X,1.+Strain.Y);
    }
    if(QualityOverride) Mode+=FString::Printf(TEXT("    %d%%"),QualityOverride);
    int ParcelCount=0;
    for(const auto& Drop:Sim.Drops) ParcelCount+=Drop.Fluid.Num();
    Label(TEXT("Status"),FString::Printf(TEXT("%s   ·   %d %s   ·   %d particles"),*Mode,Sim.Drops.Num(),Sim.Drops.Num()==1?TEXT("drop"):TEXT("drops"),ParcelCount));
}
void AStockingStage::CheckRun()
{
    // Automated reference sequence. Never runs in a normal session.
    using namespace Knit;
    CheckFrame++;
    if((CheckFrame>=3 && CheckFrame<90) || (CheckFrame>=700 && CheckFrame<1045)) VerifyInteraction();
    auto Capture=[&](const TCHAR* Name)
    {
        FScreenshotRequest::RequestScreenshot(FPaths::ProjectSavedDir()/TEXT("Checks")/(FString(Name)+TEXT(".png")),true,false);
    };
    switch(CheckFrame)
    {
    case 1: IFileManager::Get().MakeDirectory(*(FPaths::ProjectSavedDir()/TEXT("Checks")),true);break;
    case 91: VerifyTextile();break;
    case 95: Clear();Water();Release();Sim.Repair();Sim.Feed=true; break;
    case 205: Capture(TEXT("Water"));break;
    case 215: Clear();Gel();Sim.Grip={1,{.623,.306}};bPinned=true;Sim.Offset=FVector(-7,12,1);break;
    case 242:
        for(int I=0;I<6;I++) Sim.Add({1,{.52+I*.021,.14+.014*(I%3)}},Sim.Kind,.51);
        break;
    case 271: Sim.Add(Sim.Grip,Sim.Kind,.63); Capture(TEXT("Pulled")); break;
    case 274: Release();bSlow=true;break;
    case 300: CheckFilamentMesh();Capture(TEXT("Thread"));break;
    case 355: bSlow=false;Sim.Grip={1,{.588,.32}};Sim.Offset=FVector(-13,17,0);bPinned=true; break;
    case 428: Expect(Sim.Cloth[1].Size>1,TEXT("Opening under sustained stretch"));Release(); Dye();Sim.Feed=true;break;
    case 495: Capture(TEXT("Ink"));break;
    case 500: Sim.Repair(); Expect(Sim.Cloth[1].Size==0,TEXT("Repair"));Pale();View();break;
    case 569: Capture(TEXT("Ivory")); break;
    case 575: Follow();break;
    case 640: Capture(TEXT("Macro"));break;
    case 665:
        Clear();Release();Dark();Sim.Repair();bSlow=false;if(bLower) View();
        break;
    case 812: Capture(TEXT("PinnedDetail"));break;
    case 967: Capture(TEXT("KnitDetail"));break;
    case 968:
        Sim.Add(DetailAnchor,ELiquid::Water,.32);
        Sim.Drops.Last().RestTime=3.;
        break;
    case 971: CheckLensMesh();break;
    case 1047:
        UE_LOG(LogTemp,Display,TEXT("Studio check UI=%d detached=%d threads=%d broken=%d"),Controls?1:0,Sim.DetachCount,Sim.ThreadCount,Sim.BreakCount);
        Expect(Sim.ThreadCount>0 && Sim.BreakCount>0,TEXT("Filament breakup"));
        UE_LOG(LogTemp,Display,TEXT("Studio verification failures=%d"),CheckFailures);
        FPlatformMisc::RequestExitWithStatus(false,CheckFailures?1:0);break;
    default:break;
    }
}
