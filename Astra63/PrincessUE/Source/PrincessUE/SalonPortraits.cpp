#include "SalonController.h"
#include "Components/Image.h"
#include "Components/SceneCaptureComponent2D.h"
#include "Engine/TextureRenderTarget2D.h"
#include "Engine/Texture2D.h"
#include "Engine/World.h"
#include "TextureResource.h"

// Default cards are baked from the original GLBs. When a face override is
// selected, render the six cards once using a capture-only copy of the rig.
void ASalonController::UpdatePortraits()
{
    if(Menu!=EMenu::Poses || !(Preview.Mouth||Preview.Brow||Preview.Eye))
    {
        if(Studio){Studio->Destroy(); Studio=nullptr; Capture=nullptr;}
        CardStep=0;
        return;
    }
    const FString Key=FString::Printf(TEXT("%d_%d_%d_%d_%d"),Preview.Suit,Preview.Pose/6,Preview.Eye,Preview.Mouth,Preview.Brow);
    if(Key!=PortraitKey)
    {
        PortraitKey=Key;
        Cards.Reset();
        CardStep=0;
    }
    for(int I=0;I<Cards.Num();I++)
        CastChecked<UImage>(Find(FString::Printf(TEXT("Portrait%d"),I)))->SetBrushFromTexture(Cards[I]);
    if(Cards.Num()==6 || Studio)return;
    FActorSpawnParameters Params;
    Params.ObjectFlags|=RF_Transient;
    Params.SpawnCollisionHandlingOverride=ESpawnActorCollisionHandlingMethod::AlwaysSpawn;
    Studio=GetWorld()->SpawnActor<ASalonStage>(ASalonStage::StaticClass(),FVector(0,0,-2000),FRotator::ZeroRotator,Params);
    Studio->PreparePortraitStudio();
    Capture=NewObject<USceneCaptureComponent2D>(Studio);
    Capture->bCaptureEveryFrame=false;
    Capture->bCaptureOnMovement=false;
    Capture->PrimitiveRenderMode=ESceneCapturePrimitiveRenderMode::PRM_UseShowOnlyList;
    Capture->ShowOnlyActorComponents(Studio);
    Capture->CaptureSource=SCS_SceneColorHDR;
    Capture->ShowFlags.SetLighting(false);
    Capture->ShowFlags.SetAtmosphere(false);
    Capture->ShowFlags.SetFog(false);
    auto* RT=NewObject<UTextureRenderTarget2D>(Capture);
    RT->ClearColor=FLinearColor(0,0,0,1);
    RT->InitCustomFormat(232,232,PF_FloatRGBA,true);
    RT->UpdateResourceImmediate();
    Capture->TextureTarget=RT;
    Capture->RegisterComponent();
}

void ASalonController::TickPortraits()
{
    if(!Studio||Menu!=EMenu::Poses||Cards.Num()==6)return;
    int I=Cards.Num();
    if(CardStep==0)
    {
        FLook Look=Preview;
        Look.Pose=Preview.Pose/6*6+I;
        bool OnlyActor[]={true,false,false,false};
        Studio->Display(Look,1,OnlyActor,true);
        Capture->SetWorldLocation(Studio->GetActorLocation()+FVector(-172,0,Look.Pose==11?121:115));
        double Focal=Look.Pose==4?1.32:Look.Pose==11?1.68:1.76;
        Capture->FOVAngle=FMath::RadiansToDegrees(2*FMath::Atan(.5/Focal));
    }
    // Let bone transforms and material updates reach the render thread.
    if(++CardStep<3)return;
    CardStep=0;
    Capture->CaptureScene();
    TArray<FColor> Pixels;
    FReadSurfaceDataFlags Read(RCM_UNorm);
    Read.SetLinearToGamma(true);
    if(Capture->TextureTarget->GameThread_GetRenderTargetResource()->ReadPixels(Pixels,Read)&&Pixels.Num()==232*232)
    {
        for(auto& P:Pixels) P.A=255-P.A;
        auto* Card=UTexture2D::CreateTransient(232,232,PF_B8G8R8A8,NAME_None,
            TArrayView64<const uint8>(reinterpret_cast<const uint8*>(Pixels.GetData()),Pixels.Num()*sizeof(FColor)));
        Card->SRGB=true;
        Card->UpdateResource();
        Cards.Add(Card);
        CastChecked<UImage>(Find(FString::Printf(TEXT("Portrait%d"),I)))->SetBrushFromTexture(Card);
    }
    else Cards.Add(Art(FString::Printf(TEXT("Pose%d_%d"),Preview.Suit,Preview.Pose/6*6+I)));
    if(Cards.Num()==6){Studio->Destroy();Studio=nullptr;Capture=nullptr;}
}
