#include "SalonStage.h"
#include "Animation/AnimInstanceProxy.h"
#include "Engine/SkeletalMesh.h"
#include "Components/SkeletalMeshComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Engine/StaticMesh.h"
#include "Camera/CameraComponent.h"
#include "Components/PostProcessComponent.h"
#include "Engine/World.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "NiagaraComponent.h"
#include "NiagaraSystem.h"
#include "SceneViewExtension.h"
#include "SceneView.h"
#include "TemporalUpscaler.h"

namespace Salon
{
#include "SalonData.inl"
}

// Execute after the primary upscaler is selected. UE clamps the stock secondary
// percentage cvar to 100%. Applying it to the view family here preserves DLSS's
// own input ratio and lets the final spatial pass downsample before drawing UI.
class FSalonResolution final : public FWorldSceneViewExtension
{
public:
    FSalonResolution(const FAutoRegister& R,UWorld* World):FWorldSceneViewExtension(R,World){}
    virtual int32 GetPriority() const override { return -1000; }
    virtual void SetupViewFamily(FSceneViewFamily& Family) override {}
    virtual void SetupView(FSceneViewFamily& Family,FSceneView& View) override {}
    virtual void BeginRenderViewFamily(FSceneViewFamily& Family) override
    {
        if (Family.Views.IsEmpty() || !Family.SupportsScreenPercentage() || Family.ViewMode!=VMI_Lit) return;
        const auto* View=Family.Views[0];
        if (View->bIsSceneCapture || !View->IsPerspectiveProjection() || !View->State || !Family.bRealtimeUpdate) return;
        Family.SecondaryViewFraction=2.f;
    }
    virtual void PreRenderView_RenderThread(FRDGBuilder& GraphBuilder,FSceneView& View) override
    {
        if(View.bIsSceneCapture || View.Family->SecondaryViewFraction!=2.f)return;
        const auto* Upscaler=View.Family->GetTemporalUpscalerInterface();
        const auto Size=View.UnscaledViewRect.Size();
        if(Previous!=Size || bUsingDLSS!=(Upscaler!=nullptr))
        {
            bUsingDLSS=Upscaler!=nullptr;
            Previous=Size;
            UE_LOG(LogTemp,Display,TEXT("Salon viewport %dx%d, reconstruction %dx%d -> 100%% UI, upscaler %s"),
                Size.X,Size.Y,2*Size.X,2*Size.Y,Upscaler?Upscaler->GetDebugName():TEXT("engine fallback"));
        }
    }
private:
    FIntPoint Previous=FIntPoint::ZeroValue;
    bool bUsingDLSS=false;
};

// Animation threads only access the snapshot in the proxy.
struct FSalonMotionProxy final : public FAnimInstanceProxy
{
    FQuat Joints[8];
    explicit FSalonMotionProxy(UAnimInstance* Instance):FAnimInstanceProxy(Instance)
    {
        for(auto& Q:Joints)Q=FQuat::Identity;
    }
    virtual void PreUpdate(UAnimInstance* Instance,float Dt) override
    {
        FAnimInstanceProxy::PreUpdate(Instance,Dt);
        auto* Motion=CastChecked<USalonMotion>(Instance);
        for(int32 I=0;I<8;I++)Joints[I]=Motion->Rotations[I];
    }
    virtual bool Evaluate(FPoseContext& Output) override
    {
        Output.ResetToRefPose();
        for(auto Id:Output.Pose.ForEachBoneIndex())
        {
            int32 Bone=Output.Pose.GetBoneContainer().MakeMeshPoseIndex(Id).GetInt();
            if(Bone>0 && Bone<=8) Output.Pose[Id].SetRotation(Joints[Bone-1]);
        }
        return true;
    }
};
USalonMotion::USalonMotion(){ for(auto& Q:Rotations) Q=FQuat::Identity; }
FAnimInstanceProxy* USalonMotion::CreateAnimInstanceProxy(){return new FSalonMotionProxy(this);}
void USalonMotion::DestroyAnimInstanceProxy(FAnimInstanceProxy* Proxy){delete static_cast<FSalonMotionProxy*>(Proxy);}

namespace
{
    enum EPart { Body, Face, Eyes, Brows, Lips, Legs, Decals, Dresses=Decals+5 };
}

ASalonStage::ASalonStage()
{
    PrimaryActorTick.bCanEverTick=true;
    RootComponent=CreateDefaultSubobject<USceneComponent>(TEXT("Parlor"));
    Pivot=CreateDefaultSubobject<USceneComponent>(TEXT("Turntable"));
    Pivot->SetupAttachment(RootComponent);
    Camera=CreateDefaultSubobject<UCameraComponent>(TEXT("PortraitCamera"));
    Camera->SetupAttachment(RootComponent);
    Camera->SetRelativeLocation(FVector(-172,0,105.5));
    Camera->SetFieldOfView(65.85f);
    Camera->bConstrainAspectRatio=false;
    auto& PP=Camera->PostProcessSettings;
    PP.bOverride_AutoExposureMethod=true;
    PP.AutoExposureMethod=AEM_Manual;
    PP.bOverride_AutoExposureApplyPhysicalCameraExposure=true;
    PP.AutoExposureApplyPhysicalCameraExposure=false;
    PP.bOverride_AutoExposureBias=true;
    PP.AutoExposureBias=0;
    PP.bOverride_ToneCurveAmount=true;
    PP.ToneCurveAmount=0;
    PP.bOverride_ExpandGamut=true;
    PP.ExpandGamut=0;
    PP.bOverride_VignetteIntensity=true;
    PP.VignetteIntensity=0;
    PP.bOverride_BloomIntensity=true;
    PP.BloomIntensity=0;
    PP.bOverride_MotionBlurAmount=true;
    PP.MotionBlurAmount=0;
#if WITH_EDITORONLY_DATA
    // Match the fixed, painted color pipeline when inspecting the level without PIE.
    auto* PreviewColor=CreateEditorOnlyDefaultSubobject<UPostProcessComponent>(TEXT("ViewportColor"));
    if(PreviewColor)
    {
        PreviewColor->SetupAttachment(RootComponent);
        PreviewColor->bUnbound=true;
        PreviewColor->Settings=PP;
    }
#endif

    auto AddPiece=[&](FString Key,bool Visible)
    {
        auto* Mesh=CreateDefaultSubobject<USkeletalMeshComponent>(*Key);
        Mesh->SetupAttachment(Pivot);
        Mesh->SetCastShadow(false);
        Mesh->SetCollisionEnabled(ECollisionEnabled::NoCollision);
        Mesh->SetGenerateOverlapEvents(false);
        Mesh->SetVisibility(Visible);
        Mesh->VisibilityBasedAnimTickOption=EVisibilityBasedAnimTickOption::OnlyTickPoseWhenRendered;
        ConstructorHelpers::FObjectFinder<USkeletalMesh> Asset(*(TEXT("/Game/Salon/Character/SK_")+Key));
        Mesh->SetSkeletalMesh(Asset.Object);
        Mesh->SetAnimInstanceClass(USalonMotion::StaticClass());
        Pieces.Add(Mesh);
    };
    for(auto Key:{TEXT("Elise"),TEXT("Face"),TEXT("Eyes"),TEXT("Brows"),TEXT("Lips"),TEXT("SummerLegs")})AddPiece(Key,true);
    for(int32 I=1;I<=5;I++)AddPiece(FString::Printf(TEXT("Smile%d"),I),false);
    for(int32 I=0;I<12;I++)AddPiece(Salon::Garments[I],I==0);
    FString RunNameForImport;
    const bool Authoring=IsRunningCommandlet()&&FParse::Value(FCommandLine::Get(),TEXT("run="),RunNameForImport);
    const bool Rebuild=Authoring&&RunNameForImport.Equals(TEXT("SalonImport"),ESearchCase::IgnoreCase);
    auto Layer=[&](FString Key,bool Visible)
    {
        auto* Mesh=CreateDefaultSubobject<UStaticMeshComponent>(*Key);
        Mesh->SetupAttachment(RootComponent);
        Mesh->SetCastShadow(false);
        Mesh->SetCollisionEnabled(ECollisionEnabled::NoCollision);
        Mesh->SetGenerateOverlapEvents(false);
        Mesh->SetVisibility(Visible);
        if(!Rebuild)
        {
            ConstructorHelpers::FObjectFinder<UStaticMesh> Asset(*(TEXT("/Game/Salon/Scenery/SM_")+Key));
            Mesh->SetStaticMesh(Asset.Object);
        }
        return Mesh;
    };
    for(int I=0;I<6;I++)
        Room.Add(Layer(I==0?TEXT("Architecture"):I==1?TEXT("Furniture"):Salon::Gardens[I-2],I<2||I==3));
    Details.Add(Layer(TEXT("ShutterOpen"),true));
    Details.Add(Layer(TEXT("ShutterClosed"),false));
    Details.Add(Layer(TEXT("Clock"),true));
    Details.Add(Layer(TEXT("Hearthlight"),true));
    Details.Add(Layer(TEXT("Sunbeams"),true));
    for(auto Name:{TEXT("DressingSpring"),TEXT("DressingSummer"),TEXT("DressingAutumn"),TEXT("DressingWinter")})
        Details.Add(Layer(Name,Details.Num()==6));
    Details[2]->SetRelativeLocation(FVector(253.2308,257.4318,169.30));
    Details[3]->SetTranslucentSortPriority(2);
    Details[4]->SetTranslucentSortPriority(3);
    Weather=CreateDefaultSubobject<UNiagaraComponent>(TEXT("Falling petals"));
    Weather->SetupAttachment(RootComponent);
    Weather->SetAutoActivate(false);
}

void ASalonStage::PostRegisterAllComponents()
{
    Super::PostRegisterAllComponents();
#if WITH_EDITORONLY_DATA
    // Index 3 is LVT_Perspective. Leave saved user camera positions alone.
    constexpr int Perspective=3;
    if(UWorld* World=GetWorld(); World && World->WorldType==EWorldType::Editor &&
        World->EditorViews.IsValidIndex(Perspective)&&World->EditorViews[Perspective].CamPosition.IsZero())
    {
        auto& FirstView=World->EditorViews[Perspective];
        FirstView.CamPosition=FVector(-144,0,101);
        FirstView.CamRotation=FRotator::ZeroRotator;
    }
#endif
    if(GetWorld()&&!IsRunningCommandlet()&&!Resolution)
        Resolution=FSceneViewExtensions::NewExtension<FSalonResolution>(GetWorld());
}

void ASalonStage::OnConstruction(const FTransform& Transform)
{
    Super::OnConstruction(Transform);
#if WITH_EDITOR
    if(GetWorld()&&GetWorld()->WorldType==EWorldType::Editor&&!IsRunningCommandlet())
    {
        const bool All[]={true,true,true,true};
        LastLight=FIntVector(-1);
        DressRoom(FMath::Clamp(PreviewSeason,0,3),All);
    }
#endif
}

void ASalonStage::SetHand()
{
    // Use signed minutes around the top of the dial, avoiding a full
    // rotation when moving from e.g. nine minutes past to nine minutes to.
    const double Minutes=-9.+FVector::DotProduct(LightMix,FVector(18.,-8.,29.));
    const double Degrees=6.*Minutes+HandSeconds*.1;
    Details[2]->SetRelativeRotation(FQuat(FVector(-.74317,-.6691,0).GetSafeNormal(),FMath::DegreesToRadians(Degrees)));
}

void ASalonStage::BlendLight(float DeltaSeconds)
{
    constexpr float Duration=.78f;
    BlendProgress=FMath::Min(1.f,BlendProgress+DeltaSeconds/Duration);
    const double Alpha=FMath::SmoothStep(0.,1.,double(BlendProgress));
    const FVector Target(Hour==0?1.:0.,Hour==1?1.:0.,Hour==2?1.:0.);
    LightMix=FMath::Lerp(BlendOrigin,Target,Alpha);
    static const FName BlendName(TEXT("DayMix"));
    ApplyLightParameter(BlendName,LightMix);
}

void ASalonStage::ApplyLightParameter(FName Parameter,const FVector& Value)
{
    for(auto& C:Room)C->SetVectorParameterValueOnMaterials(Parameter,Value);
    for(auto& C:Details)C->SetVectorParameterValueOnMaterials(Parameter,Value);
    for(auto& C:Pieces)C->SetVectorParameterValueOnMaterials(Parameter,Value);
    if(SeasonParticles)SeasonParticles->SetVectorParameterValue(Parameter,Value);
}

void ASalonStage::BlendWeather(float DeltaSeconds)
{
    constexpr float Duration=.92f;
    WeatherProgress=FMath::Min(1.f,WeatherProgress+DeltaSeconds/Duration);
    WeatherMix=FMath::Lerp(WeatherOrigin,WeatherTarget,FMath::SmoothStep(0.,1.,double(WeatherProgress)));
    static const FName Param(TEXT("Weather"));
    ApplyLightParameter(Param,WeatherMix);
    UpdatePrecipitation();
    const bool Closed=LastLight.X==3||WeatherMix.Y+WeatherMix.Z>=.5;
    Details[0]->SetVisibility(ShowRoom&&!Closed);
    Details[1]->SetVisibility(ShowRoom&&Closed);
}

void ASalonStage::UpdatePrecipitation()
{
    if(!Weather||!Weather->GetAsset())return;
    // Rain is rendered by the two garden sheets. No Niagara sprites are
    // visible then, nor in a winter garden after the snow has stopped.
    const bool Visible=WeatherMix.Z>.0001||(LastLight.X!=3&&WeatherMix.Y<.9999);
    const bool Active=ShowGarden&&!Still&&Visible;
    if(Active&&!Weather->IsActive())Weather->Activate(true);
    else if(!Active&&Weather->IsActive())Weather->DeactivateImmediate();
    Weather->SetVisibility(Active);
}

void ASalonStage::DressRoom(int32 SeasonIndex,const bool* Shown)
{
    if(Details.Num()!=9||Room.Num()!=6)return;
    for(int I=0;I<6;I++)Room[I]->SetVisibility(I<2?Shown[I+1]:Shown[3]&&I==SeasonIndex+2);
    ShowRoom=Shown[1];
    ShowGarden=Shown[3];
    const bool Closed=SeasonIndex==3||WeatherMix.Y+WeatherMix.Z>=.5;
    Details[0]->SetVisibility(ShowRoom&&!Closed);
    Details[1]->SetVisibility(ShowRoom&&Closed);
    Details[2]->SetVisibility(Shown[2]);
    Details[3]->SetVisibility(Shown[2]);
    Details[4]->SetVisibility(Shown[1]);
    for(int I=0;I<4;I++)Details[5+I]->SetVisibility(Shown[2]&&SeasonIndex==I);
    if(IsPortrait)return;
    // Loading a cooked stateless system during native CDO registration is too
    // early for Niagara's module templates. Resolve it on the world instance.
    if(Weather&&!Weather->GetAsset()&&!IsRunningCommandlet())
    {
        if(auto* FX=LoadObject<UNiagaraSystem>(nullptr,TEXT("/Game/Salon/Scenery/NS_Weather.NS_Weather")))
            Weather->SetAsset(FX);
    }
    if(Weather&&Weather->GetAsset())
    {
        if(!SeasonParticles)
        {
            if(auto* Material=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Salon/Materials/M_Petals.M_Petals")))
            {
                SeasonParticles=UMaterialInstanceDynamic::Create(Material,this);
                Weather->SetVariableMaterial(TEXT("User.PetalMaterial"),SeasonParticles);
            }
        }
    }
    // Keep layer visibility in the same state as the light it contributes.
    const bool Initial=LastLight.X<0;
    const FIntVector State(SeasonIndex,Hour+(Shown[2]?0:4),(Still?1:0)+(ShowActor?2:0));
    if(LastLight==State&&LastSky==Sky)
    {
        UpdatePrecipitation();
        return;
    }
    const bool Snap=Initial||Still||!GetWorld()->IsGameWorld();
    FVector NextSky=FVector::ZeroVector;
    switch(Sky)
    {
        case ESalonSky::Seasonal: if(SeasonIndex==3)NextSky=FVector(.08,0,1);break;
        case ESalonSky::Clear: break;
        case ESalonSky::Cloudy: NextSky=FVector(1,0,0);break;
        case ESalonSky::Rain: NextSky=FVector(1,1,0);break;
        case ESalonSky::Snow: NextSky=FVector(.7,0,1);break;
    }
    if(Snap||WeatherTarget!=NextSky)
    {
        WeatherOrigin=WeatherMix;
        WeatherTarget=NextSky;
        WeatherProgress=Snap?1.f:0.f;
    }
    LastSky=Sky;
    if(Snap || LastLight.Y%4!=Hour)
    {
        // Re-targeting uses the displayed mixture, even on rapid clicks.
        BlendOrigin=LightMix;
        BlendProgress=Snap?1.f:0.f;
    }
    LastLight=State;
    const FVector Values(State);
    for(auto& C:Room)C->SetVectorParameterValueOnMaterials(TEXT("SeasonClock"),Values);
    for(auto& C:Details)C->SetVectorParameterValueOnMaterials(TEXT("SeasonClock"),Values);
    for(auto& C:Pieces)C->SetVectorParameterValueOnMaterials(TEXT("StageLight"),FVector(SeasonIndex,Shown[2]?1.:0.,1.));
    if(SeasonParticles)SeasonParticles->SetVectorParameterValue(TEXT("SeasonClock"),Values);
    BlendLight(0);
    BlendWeather(0);
    SetHand();
}

void ASalonStage::BeginPlay()
{
    Super::BeginPlay();
    LastLight=FIntVector(-1);
    From=Current=Salon::Poses[0];
    Skin=Pieces[Face]->CreateDynamicMaterialInstance(0);
    for(int I=Decals;I<Dresses;I++)
    {
        Pieces[I]->CreateDynamicMaterialInstance(0);
        Pieces[I]->VisibilityBasedAnimTickOption=EVisibilityBasedAnimTickOption::AlwaysTickPoseAndRefreshBones;
    }
    for(int I=0;I<2;I++)Irises.Add(Pieces[Eyes]->CreateDynamicMaterialInstance(I));
    for(auto* C:{Pieces[Body].Get(),Pieces[Eyes].Get(),Pieces[Brows].Get(),Pieces[Lips].Get()})
        C->VisibilityBasedAnimTickOption=EVisibilityBasedAnimTickOption::AlwaysTickPoseAndRefreshBones;
}

void ASalonStage::Display(const FLook& Next,int32 SeasonIndex,const bool* Shown,bool ForceActor)
{
    if(Next.Pose!=Look.Pose)
    {
        From=Current;
        Elapsed=0;
    }
    Look=Next;
    ShowActor=Shown[0]||ForceActor;
    DressRoom(SeasonIndex,Shown);
    for(int32 I=0;I<Pieces.Num();I++)
    {
        // Animate owns decal visibility. Recreating a skinned proxy twice within
        // a single frame can invalidate its previous morph buffer on D3D12.
        if(I>=Decals && I<Dresses) continue;
        bool Visible=I<Decals || I==Dresses+Next.Suit;
        if(I==Legs && Next.Suit>=4)Visible=false;
        if(I==Eyes && Next.Eye>=2)Visible=false;
        Pieces[I]->SetVisibility(ShowActor&&Visible);
    }
    Pieces[Body]->SetVectorParameterValueOnMaterials(TEXT("Dye"),FVector(Salon::Ribbon[Look.Suit]));
    Pieces[Brows]->SetVectorParameterValueOnMaterials(TEXT("LightTint"),FVector(Look.Brow?.72:1.0));
    for(int I=1;I<=8;I++)
        Pieces[Brows]->SetMorphTarget(*FString::Printf(TEXT("Brow%d"),I),Look.Brow==I?1:0);
    Animate(0);
}

void ASalonStage::PreparePortraitStudio()
{
    IsPortrait=true;
    Resolution.Reset();
    SetActorTickEnabled(false);
    Still=true;
    for(auto& C:Pieces)
    {
        C->SetVisibleInSceneCaptureOnly(true);
        C->VisibilityBasedAnimTickOption=EVisibilityBasedAnimTickOption::AlwaysTickPoseAndRefreshBones;
    }
}

void ASalonStage::Animate(double Seconds)
{
    using namespace Salon;
    const FPreset& Target=Poses[Look.Pose];
    Elapsed+=Seconds;
    bool Moving=Elapsed<.35&&!Still;
    double T=Moving?FMath::SmoothStep(0.,.35,Elapsed):1.;
    auto Mix=[&](auto A,auto B){return A+(B-A)*T;};
    for(int32 I=0;I<8;I++)Current.Joints[I]=FQuat::FastLerp(From.Joints[I],Target.Joints[I],T).GetNormalized();
    Current.Spread=Mix(From.Spread,Target.Spread);
    Current.Fist=Mix(From.Fist,Target.Fist);
    Current.Brows=Mix(From.Brows,Target.Brows);
    Current.Gaze=Mix(From.Gaze,Target.Gaze);
    Current.Lids=Mix(From.Lids,Target.Lids);
    Current.Blush=Mix(From.Blush,Target.Blush);
    Current.Smile=T<.5?From.Smile:Target.Smile;
    const FSmile& Shape=Look.Mouth?Smiles[Look.Mouth]:Current.Smile;
    auto W=Shape.Weights;
    if(W.X+W.Y+W.Z==0 && !Look.Mouth)W.W=Mix(From.Smile.Weights.W,Target.Smile.Weights.W);
    Pieces[Lips]->SetMorphTarget(TEXT("HideLip"),W.X+W.Y+W.Z);
    Pieces[Lips]->SetMorphTarget(TEXT("Pout"),W.W);
    for(int I=0;I<5;I++)
    {
        auto* D=Pieces[Decals+I].Get();
        bool On=ShowActor&&I+1==Shape.Decal&&W.X+W.Y+W.Z>0;
        if(On!=D->IsVisible())D->SetVisibility(On);
        if(!On)continue;
        D->SetMorphTarget(TEXT("Smile0"),W.X);
        D->SetMorphTarget(TEXT("Smile1"),W.Y);
        D->SetMorphTarget(TEXT("Smile2"),W.Z);
        D->SetVectorParameterValueOnMaterials(TEXT("Ink"),FVector(Shape.Ink));
    }
    for(auto& C:Pieces)
        if(C->IsVisible())
            if(auto* Motion=Cast<USalonMotion>(C->GetAnimInstance()))
                for(int I=0;I<8;I++)Motion->Rotations[I]=Current.Joints[I];
    for(auto* C:{Pieces[Body].Get(),Pieces[Dresses+Look.Suit].Get()})
    {
        const bool Mittens=Look.Suit==8;
        C->SetMorphTarget(TEXT("OpenL"),Mittens?0:Current.Spread.X);
        C->SetMorphTarget(TEXT("OpenR"),Mittens?0:Current.Spread.Y);
        C->SetMorphTarget(TEXT("Fist"),Mittens?0:Current.Fist);
    }
    BlinkIn-=Seconds;
    if(BlinkIn<-.25)
    {
        DoubleBlink=!DoubleBlink&&FMath::FRand()<.12;
        BlinkIn=DoubleBlink?.16:FMath::FRandRange(2.15,5.05);
    }
    const double Blink=Still||Look.Eye>=2?0:FMath::SmoothStep(0.,1.,FMath::Min(-BlinkIn/.082,(.25+BlinkIn)/.137));
    FVector4 L=Current.Lids;
    if(Look.Eye==1)L*=FMath::Clamp((1-FMath::Min(L.X+L.Z,L.Y+L.W))/.75,0.,1.);
    L.X+=(1-L.X-L.Z)*Blink;
    L.Y+=(1-L.Y-L.W)*Blink;
    for(int I:{Eyes,Brows})
    {
        const bool Manual=I==Brows&&Look.Brow;
        Pieces[I]->SetMorphTarget(TEXT("BlinkL"),Manual?0:L.X);
        Pieces[I]->SetMorphTarget(TEXT("BlinkR"),Manual?0:L.Y);
        Pieces[I]->SetMorphTarget(TEXT("JoyL"),Manual?0:L.Z);
        Pieces[I]->SetMorphTarget(TEXT("JoyR"),Manual?0:L.W);
    }
    Pieces[Brows]->SetMorphTarget(TEXT("Lift"),Look.Brow?0:Current.Brows.X*100);
    Pieces[Brows]->SetMorphTarget(TEXT("Tilt"),Look.Brow?0:Current.Brows.Y*100);
    if(!Still)Spin=FMath::Fmod(Spin+Seconds*2*UE_DOUBLE_PI/1.8,2*UE_DOUBLE_PI);
    const FLinearColor Style(Look.Eye,Still?0:Spin,Current.Blush);
    if(Skin)Skin->SetVectorParameterValue(TEXT("Style"),Style);
    for(int32 I=0;I<Irises.Num();I++)
    {
        if(auto* Mat=Irises[I].Get())
        {
            Mat->SetVectorParameterValue(TEXT("Style"),Style);
            Mat->SetVectorParameterValue(TEXT("Lids"),FLinearColor(L[I],L[I+2],0));
            Mat->SetVectorParameterValue(TEXT("Gaze"),FLinearColor((I?1:-1)*Current.Gaze.X,Current.Gaze.Y,0));
        }
    }
}

void ASalonStage::Tick(float Seconds)
{
    Super::Tick(Seconds);
    Pivot->SetRelativeRotation(FRotator(0,Angle,0));
    if(BlendProgress<1.f)BlendLight(Seconds);
    if(WeatherProgress<1.f)BlendWeather(Seconds);
    if(!Still && Details.Num()==9 && Details[2]->IsVisible())
    {
        HandSeconds=FMath::Fmod(HandSeconds+Seconds,3600.f);
        SetHand();
    }
    if(ShowActor) Animate(Seconds);
}

void ASalonStage::CalcCamera(float Seconds,FMinimalViewInfo& Out)
{
    Camera->GetCameraView(Seconds,Out);
    int32 W=1280,H=720;
    if(auto* PC=GetWorld()->GetFirstPlayerController())PC->GetViewportSize(W,H);
    const double Aspect=H&&W?double(W)/H:16./9;
    double Distance=Full?260:172, Height=Full?86:105.5;
    const bool Wide=Look.Pose==4||Look.Pose==11;
    double F=FMath::Min(1./765,Aspect/(Wide?(Full?450.:780.):430.))*(Full?823:1050)*Zoom;
    FVector2D Offset=Pan;
    if(Frame!=EFrame::Main)
    {
        const bool Fit=Frame==EFrame::Fitting;
        const double Panel=(Fit?438.:364.)*FMath::Min(1./750,Aspect/1040.);
        Offset.X=-Panel/Aspect;
        Distance=Fit?255:172;
        Height=Fit?74.5:Frame==EFrame::Mouth?132.6:Frame==EFrame::Brows?134.9:107;
        F=Fit?1.32:Frame==EFrame::Poses?1.39:FMath::Min((Aspect-Panel-.024)/.32,Frame==EFrame::Mouth?3.68:4.25);
    }
    Out.Location=GetActorTransform().TransformPosition(FVector(-Distance,0,Height));
    Out.FOV=FMath::RadiansToDegrees(2*FMath::Atan(.5*Aspect/F));
    Out.AspectRatioAxisConstraint=AspectRatio_MaintainXFOV;
    Out.OffCenterProjectionOffset=-Offset;
}
