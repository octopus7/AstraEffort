#include "SalonGameMode.h"
#include "SalonStage.h"
#include "SalonController.h"
#include "EngineUtils.h"
#include "Engine/World.h"
#include "Engine/GameViewportClient.h"
#include "TimerManager.h"

ASalonGameMode::ASalonGameMode()
{
    DefaultPawnClass=nullptr;
    PlayerControllerClass=ASalonController::StaticClass();
    bStartPlayersAsSpectators=true;
}
void ASalonGameMode::StartPlay()
{
    Super::StartPlay();
    for(TActorIterator<ASalonStage> It(GetWorld());It;++It)
    {
        auto* Stage=*It;
        auto* PC=GetWorld()->GetFirstPlayerController();
        PC->bAutoManageActiveCameraTarget=false;
        PC->SetViewTarget(Stage);
        if(FParse::Param(FCommandLine::Get(),TEXT("SalonPreview")))
        {
            Stage->Still=true;
            const bool All[]={true,true,true,true};
            Stage->Display(FLook{},1,All,false);
            FTimerHandle H;
            GetWorldTimerManager().SetTimer(H,[]{
                FScreenshotRequest::RequestScreenshot(FPaths::ProjectSavedDir()/TEXT("Parlor.png"),false,false);
            },10.f,false);
            FTimerHandle ExitHandle;
            GetWorldTimerManager().SetTimer(ExitHandle,[]{ FPlatformMisc::RequestExit(false); },12.f,false);
        }
        else CastChecked<ASalonController>(PC)->OpenParlor(Stage);
        break;
    }
}
