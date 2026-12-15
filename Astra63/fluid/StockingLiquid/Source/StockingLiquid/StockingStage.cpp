#include "StockingStage.h"
#include "Camera/CameraComponent.h"
#include "GameFramework/PlayerController.h"
#include "Engine/World.h"
#include "EngineUtils.h"
#include "Engine/GameViewportClient.h"
#include "Engine/Engine.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "UnrealClient.h"
#include "Blueprint/UserWidget.h"
#include "Components/Button.h"
#include "Components/TextBlock.h"

AStockingMode::AStockingMode()
{
    DefaultPawnClass=nullptr;HUDClass=nullptr;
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
}
void AStockingStage::Release()
{
    Sim.Release();
    bPinned=false;bHolding=false;Press=Knit::FHit();Depth=0;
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
        if(!bPinned && Sim.Grip.Valid()) Release();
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
    if(Pressed(EKeys::One))
    {
        if(bPinned) Release();
        else if(Sim.Grip.Valid()) {bPinned=true;bHolding=false;Press=FHit();}
    }
    if(Pressed(EKeys::Two)) Sim.Repair();
    if(Pressed(EKeys::Three)) Follow();
    if(Pressed(EKeys::SpaceBar)) Slow();
    if(Pressed(EKeys::R)) Clear();
    if(Pressed(EKeys::V)) View();
    if(Pressed(EKeys::F)) Rain();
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
    if(Pressed(EKeys::LeftMouseButton))
    {
        Press=UnderMouse();Anchor=Mouse;
        bHolding=Press.Valid();
    }
    int Width=0,Height=0;
    Player->GetViewportSize(Width,Height);
    const double Pixel=Range*.4095/FMath::Max(Height,1);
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
    else if(Scroll!=0) Range=FMath::Clamp(Range*FMath::Pow(.89,Scroll),39.,270.);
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
        Azimuth=FMath::UnwindDegrees(Azimuth-(Mouse.X-LastMouse.X)*.27);
        Pitch=FMath::Clamp(Pitch+(Mouse.Y-LastMouse.Y)*.20,-22.,20.);
    }
    bOrbit=Right&&HasMouse;LastMouse=Mouse;
}
void AStockingStage::UpdateCamera(float Dt)
{
    auto* D=Sim.Find(Sim.Selected);
    if(!D || (D->Inner && !D->Air && !Sim.Cloth[D->Leg].InOpening(D->UV))) bTracking=false;
    if(bHolding && bTracking) return;
    FRotator Angle(Pitch,Azimuth,0);
    FVector Goal(-1,0,bLower?28.:59.);
    double Distance=Range;
    if(bTracking && D)
    {
        Goal=D->P+D->Velocity*(D->Air?.025:.068);
        Distance=40;
        if(!D->Air) Angle=FRotator(0,(-D->Outward).Rotation().Yaw,0);
        else Angle=Lens->GetRelativeRotation();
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
    if(bCheck) { Dt=1.f/60; CheckRun(); }
    else ReadInput();
    TimeBank+=Dt*(bSlow?.2:1.);
    while(TimeBank>=Knit::Step) { Sim.Advance(); TimeBank-=Knit::Step; }
    UpdateCamera(Dt);
    Upload();Elapsed+=Dt;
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
    for(FName Id:{FName("KeyGuide"),FName("CameraGuide"),FName("MouseGuide"),FName("Title"),FName("Status"),FName("Eyebrow")})
    {
        if(auto* Label=Cast<UTextBlock>(Controls->GetWidgetFromName(Id)))
        {
            Label->SetShadowColorAndOpacity(FLinearColor(.004f,.008f,.015f,.69f));
            Label->SetShadowOffset(FVector2D(.75,1.0));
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
    bTracking=false;bLower=!bLower;Range=bLower?151:159;Azimuth=Pitch=0;
}
void AStockingStage::Follow()
{
    if(bTracking){bTracking=false;return;}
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
    Label(TEXT("ViewLabel"),bLower?TEXT("Upper view"):TEXT("Lower view"));
    Label(TEXT("FollowLabel"),bTracking?TEXT("Return"):TEXT("Follow"));
    Label(TEXT("SlowLabel"),bSlow?TEXT("Slow motion   0.2x"):TEXT("Slow motion"));
    FString Mode=bPinned?TEXT("Pinned    /    1 to release"):(Sim.Grip.Valid()?TEXT("Pulling    /    1 to pin"):(bTracking?TEXT("Following    /    L to cycle"):TEXT("Free view")));
    Label(TEXT("Status"),FString::Printf(TEXT("%s     ·     %d %s"),*Mode,Sim.Drops.Num(),Sim.Drops.Num()==1?TEXT("drop"):TEXT("drops")));
}
void AStockingStage::CheckRun()
{
    // Automated reference sequence. Never runs in a normal session.
    using namespace Knit;
    CheckFrame++;
    if(CheckFrame>=3 && CheckFrame<90) VerifyInteraction();
    auto Capture=[&](const TCHAR* Name)
    {
        FScreenshotRequest::RequestScreenshot(FPaths::ProjectSavedDir()/TEXT("Checks")/(FString(Name)+TEXT(".png")),true,false);
    };
    switch(CheckFrame)
    {
    case 1: IFileManager::Get().MakeDirectory(*(FPaths::ProjectSavedDir()/TEXT("Checks")),true);break;
    case 95: Clear();Water();Release();Sim.Repair();Sim.Feed=true; break;
    case 205: Capture(TEXT("Water"));break;
    case 215: Clear();Gel();Sim.Grip={1,{.623,.306}};bPinned=true;Sim.Offset=FVector(-7,12,1);break;
    case 242:
        for(int I=0;I<6;I++) Sim.Add({1,{.52+I*.021,.14+.014*(I%3)}},Sim.Kind,.51);
        break;
    case 271: Sim.Add(Sim.Grip,Sim.Kind,.63); Capture(TEXT("Pulled")); break;
    case 274: Release();bSlow=true;break;
    case 300: Capture(TEXT("Thread"));break;
    case 355: bSlow=false;Sim.Grip={1,{.588,.32}};Sim.Offset=FVector(-13,17,0);bPinned=true; break;
    case 428: Expect(Sim.Cloth[1].Size>1,TEXT("Opening under sustained stretch"));Release(); Dye();Sim.Feed=true;break;
    case 495: Capture(TEXT("Ink"));break;
    case 500: Sim.Repair(); Expect(Sim.Cloth[1].Size==0,TEXT("Repair"));Pale();View();break;
    case 569: Capture(TEXT("Ivory")); break;
    case 575: Follow();break;
    case 640: Capture(TEXT("Macro"));break;
    case 665:
        UE_LOG(LogTemp,Display,TEXT("Studio check UI=%d detached=%d threads=%d broken=%d"),Controls?1:0,Sim.DetachCount,Sim.ThreadCount,Sim.BreakCount);
        Expect(Sim.ThreadCount>0 && Sim.BreakCount>0,TEXT("Filament breakup"));
        UE_LOG(LogTemp,Display,TEXT("Studio verification failures=%d"),CheckFailures);
        FPlatformMisc::RequestExitWithStatus(false,CheckFailures?1:0);break;
    default:break;
    }
}
