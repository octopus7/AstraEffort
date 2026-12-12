#include "SalonController.h"

#if !UE_BUILD_SHIPPING
#include "Blueprint/UserWidget.h"
#include "Components/Button.h"
#include "Components/SkeletalMeshComponent.h"
#include "NiagaraComponent.h"
#include "NiagaraSystem.h"
#include "NiagaraSystemInstanceController.h"
#include "NiagaraEmitterInstance.h"
#include "Engine/GameViewportClient.h"
#include "Kismet/GameplayStatics.h"
#include "DynamicRHI.h"
#include "TimerManager.h"

// Isolated, deterministic acceptance run. Exercise the actual saved button
// bindings and game code without ever touching the normal player's save slot.
void ASalonController::RunReview(float Dt)
{
    if(FParse::Param(FCommandLine::Get(),TEXT("SalonWeather"))){RunWeatherReview(Dt);return;}
    if(FParse::Param(FCommandLine::Get(),TEXT("SalonLight"))){RunLightReview(Dt);return;}
    if(FParse::Param(FCommandLine::Get(),TEXT("SalonMatrix"))){RunMatrix();return;}
    if(ReviewStep>=2&&ReviewStep<=23)
    {
        const uint32 Cycles=RHIGetGPUFrameCycles();
        if(Cycles){GpuMilliseconds+=FPlatformTime::ToMilliseconds64(Cycles);++GpuSamples;}
    }
    ReviewTime+=Dt;
    if(ReviewTime<(ReviewStep==0?5.f:.8f))return;
    ReviewTime=0;
    auto Press=[this](FString Action)
    {
        auto* Button=CastChecked<UButton>(Find(TEXT("Act_")+Action));
        Button->OnClicked.Broadcast();
    };
    auto Shot=[this](FString Id,bool UI=true)
    {
        FTimerHandle Handle;
        GetWorldTimerManager().SetTimer(Handle,[Id,UI](){
            FScreenshotRequest::RequestScreenshot(FPaths::ConvertRelativePathToFull(FPaths::ProjectSavedDir())/TEXT("Review")/(Id+TEXT(".png")),UI,false);
        },.44f,false);
    };
    auto Verify=[](bool OK,const TCHAR* What)
    {
        if(!OK)UE_LOG(LogTemp,Fatal,TEXT("Salon test failed: %s"),What);
    };
    int N=ReviewStep++;
    if(N==0)Shot(TEXT("Welcome"));
    if(N==1){Press(TEXT("Start"));Shot(TEXT("Home"));}
    if(N==2){Shot(TEXT("Summer"),false);}
    if(N==3){Press(TEXT("Wardrobe"));Press(TEXT("Rack1"));}
    if(N==4){Shot(TEXT("Wardrobe"));}
    if(N==5){Press(TEXT("Close"));Verify(Preview.Suit==0,TEXT("cancel wardrobe"));Press(TEXT("Wardrobe"));Press(TEXT("Rack1"));Press(TEXT("Apply"));Press(TEXT("Calendar"));Shot(TEXT("Calendar")); }
    if(N==6){Press(TEXT("Season3"));Press(TEXT("Poses"));Press(TEXT("Choice1"));}
    if(N==7){Shot(TEXT("Poses")); }
    if(N==8){Press(TEXT("Apply")); }
    if(N==9){Shot(TEXT("Wave"),false);}
    if(N==10){Press(TEXT("Poses"));Press(TEXT("Tab2"));Press(TEXT("Choice0"));Press(TEXT("Eye2"));}
    if(N==11){Shot(TEXT("Mouth"));}
    if(N==12){Press(TEXT("Tab3"));Press(TEXT("Choice4"));Press(TEXT("Eye3"));}
    if(N==13){Shot(TEXT("Brows"));}
    if(N==14){Press(TEXT("Apply"));Press(TEXT("Chat"));Press(TEXT("Close"));Press(TEXT("Chat"));Verify(Data->Hearts==2,TEXT("daily heart"));Shot(TEXT("Chat"));}
    if(N==15){Press(TEXT("Close"));Press(TEXT("Tomorrow"));Press(TEXT("Advance"));Press(TEXT("Journal"));Shot(TEXT("Diary"));}
    if(N==16)
    {
        Verify(Data->Diary.Num()==1&&Data->Diary[0].Suit==4&&Data->Diary[0].Season==3&&Data->Diary[0].Talked&&Data->Day==2,TEXT("diary"));
        Press(TEXT("Close"));Press(TEXT("Settings"));Press(TEXT("Language"));Shot(TEXT("Settings"));
        TArray<uint8> Bytes;
        Verify(UGameplayStatics::SaveGameToMemory(Data,Bytes),TEXT("serialize"));
        auto* Copy=Cast<USalonSave>(UGameplayStatics::LoadGameFromMemory(Bytes));
        Verify(Copy&&Copy->IsValidSave()&&Copy->Look.Brow==5&&Copy->Look.Mouth==13&&Copy->Look.Eye==3&&Copy->Look.Pose==1&&
            Copy->Look.Suit==4&&Copy->English&&Copy->Diary.Num()==1&&Copy->Day==2,TEXT("restore"));
    }
    if(N==17){Press(TEXT("Close"));Press(TEXT("Poses"));Press(TEXT("Eye4"));Press(TEXT("Tab1"));Press(TEXT("Close"));Verify(Preview.Pose==1&&Preview.Eye==3,TEXT("cancel pose"));Press(TEXT("Photo"));}
    if(N==18){Verify(!Page,TEXT("photo"));Choose(TEXT("Close"));Press(TEXT("Poses"));Press(TEXT("Tab2"));Press(TEXT("Auto"));Press(TEXT("Tab3"));Press(TEXT("Auto"));Press(TEXT("Eye0"));Press(TEXT("Apply"));Press(TEXT("Wardrobe"));Press(TEXT("Rack2"));Press(TEXT("Dress3"));Press(TEXT("Apply"));Press(TEXT("Poses"));Press(TEXT("Tab1"));Press(TEXT("Choice5"));Press(TEXT("Apply"));}
    if(N==19){Shot(TEXT("Hooray"),false);}
    if(N==20){Press(TEXT("Settings"));Press(TEXT("Part4"));Press(TEXT("View1"));Press(TEXT("Close"));Press(TEXT("Calendar"));Press(TEXT("Season0"));Press(TEXT("Poses"));Press(TEXT("Tab0"));Press(TEXT("Choice2"));Press(TEXT("Eye1"));Press(TEXT("Apply"));}
    if(N==21){Shot(TEXT("Spring")); }
    if(N==22){Press(TEXT("Calendar"));Press(TEXT("Season2"));Press(TEXT("Poses"));Press(TEXT("Eye4"));Press(TEXT("Apply"));}
    if(N==23){Shot(TEXT("Autumn")); }
    if(N>=24&&N<36)
    {
        int I=N-24;
        Press(TEXT("Wardrobe"));Press(FString::Printf(TEXT("Rack%d"),I/4));Press(FString::Printf(TEXT("Dress%d"),I%4));Press(TEXT("Apply"));
        Press(TEXT("Poses"));Press(FString::Printf(TEXT("Tab%d"),I/6));Press(FString::Printf(TEXT("Choice%d"),I%6));Press(TEXT("Eye0"));Press(TEXT("Apply"));
        Verify(Data->Look.Suit==I&&Data->Look.Pose==I,TEXT("selection"));
    }
    if(N==36)
    {
        Press(TEXT("Sound"));
        Press(TEXT("Poses"));
        Press(TEXT("Eye1"));
        Press(TEXT("Tab2"));
        Press(TEXT("Choice2"));
        Press(TEXT("Tab0"));
    }
    if(N==37)Shot(TEXT("Custom"));
    if(N==38)
    {
        Verify(Cards.Num()==6,TEXT("dynamic portrait generation"));
        Press(TEXT("Close"));
        Press(TEXT("Sound"));
    }
    if(N>=39 && N<44)
    {
        Press(TEXT("Poses"));
        Press(TEXT("Tab0"));
        Press(TEXT("Choice1"));
        Press(TEXT("Apply"));
        Press(TEXT("Poses"));
        Press(TEXT("Close"));
        Stage->Display(Data->Look,Data->Season,Shown,false);
    }
    if(N==44)
    {
        if(GpuSamples)UE_LOG(LogTemp,Display,TEXT("SALON_GPU_MS mean %.3f over %d samples including menu captures"),GpuMilliseconds/GpuSamples,GpuSamples);
        UE_LOG(LogTemp,Display,TEXT("SALON_REVIEW_OK 12 suits, 12 poses, 4 seasons, expressions, cancel, journal, hearts, localization, photo, save round-trip"));
        FPlatformMisc::RequestExit(false);
    }
}

// Cycle through every light preset using the same saved calendar controls as players.
void ASalonController::RunLightReview(float Dt)
{
    ReviewTime+=Dt;
    const float Interval=ReviewStep==0?4.f:ReviewStep==27?.31f:ReviewStep>=21?1.12f:.72f;
    if(ReviewTime<Interval)return;
    ReviewTime=0;
    const int Step=ReviewStep++;
    auto Press=[this](FString Id){ CastChecked<UButton>(Find(TEXT("Act_")+Id))->OnClicked.Broadcast(); };
    if(!Step){Press(TEXT("Start"));Data->Full=true;return;}
    if(Step>=29)
    {
        UE_LOG(LogTemp,Display,TEXT("LIGHT_REVIEW_OK four seasons x four times, calendar, movement, save, transition, interruption, reduced motion"));
        FPlatformMisc::RequestExit(false);
        return;
    }
    static const TCHAR* Season[]={TEXT("Spring"),TEXT("Summer"),TEXT("Autumn"),TEXT("Winter")};
    static const TCHAR* Time[]={TEXT("Morning"),TEXT("Day"),TEXT("Sunset"),TEXT("Night")};
    const bool WithUI=Step==17;
    FString Name;
    if(Step<=16)
    {
        int S=(Step-1)/4,H=(Step-1)%4;
        Press(TEXT("Calendar"));
        Press(FString::Printf(TEXT("Hour%d"),H));
        Press(FString::Printf(TEXT("Season%d"),S));
        if(Data->Season!=S||Data->Hour!=H||Stage->Hour!=H||Stage->Details.Num()!=9||
           !Stage->Details[5+S]->IsVisible()||Stage->Details[0]->IsVisible()==(S==3)||
           Stage->Details[1]->IsVisible()!=(S==3))
            UE_LOG(LogTemp,Fatal,TEXT("Calendar or season mismatch"));
        Name=FString(Season[S])+Time[H];
    }
    if(Step==17)
    {
        Press(TEXT("Calendar")); Name=TEXT("Calendar");
        TArray<uint8> Bytes;
        UGameplayStatics::SaveGameToMemory(Data,Bytes);
        auto* Copy=Cast<USalonSave>(UGameplayStatics::LoadGameFromMemory(Bytes));
        if(!Copy||Copy->Hour!=3||Copy->Season!=3)UE_LOG(LogTemp,Fatal,TEXT("Time persistence failed"));
    }
    if(Step==18){Press(TEXT("Close"));Press(TEXT("Settings"));Press(TEXT("Part4"));Press(TEXT("Close"));}
    if(Step==18||Step==19)Name=Step==18?TEXT("Fire1"):TEXT("Fire2");
    if(Step==20){Press(TEXT("Calendar"));Press(TEXT("Hour0"));Press(TEXT("Season0"));}
    if(Step==20||Step==21)Name=Step==20?TEXT("Petals1"):TEXT("Petals2");
    if(Step==21)
    {
        auto* Weather=Stage->Weather.Get();
        auto Ctrl=Weather->GetSystemInstanceController();
        int Count=0;
        if(Ctrl&&Ctrl->IsValid())
        {
            Ctrl->WaitForConcurrentTickAndFinalize();
            auto* Instance=Ctrl->GetSystemInstance_Unsafe();
            if(Instance&&Instance->GetEmitters().Num())Count=Instance->GetEmitters()[0]->GetNumParticles();
        }
        UE_LOG(LogTemp,Display,TEXT("SALON_WEATHER active=%d particles=%d"),int32(Weather->IsActive()),Count);
        if(!Weather->IsActive()||!Weather->GetAsset()||!Weather->GetAsset()->IsValid()||Count<=0)
            UE_LOG(LogTemp,Fatal,TEXT("Expected active garden particles"));
    }
    if(Step==22){Data->Full=false;Press(TEXT("Calendar"));Press(TEXT("Hour1"));Press(TEXT("Season1"));Name=TEXT("Classic");}
    // Capture a single winter view before, halfway through and after a change.
    if(Step==23)
    {
        Data->Full=true;
        Press(TEXT("Calendar"));Press(TEXT("Season3"));
        if(!Stage->GetLightMix().Equals(FVector(0,1,0)))UE_LOG(LogTemp,Fatal,TEXT("Expected daylight"));
        Name=TEXT("Day");
    }
    if(Step==24)
    {
        Press(TEXT("Calendar"));Press(TEXT("Hour3"));Press(TEXT("Close"));
        if(!Stage->GetLightMix().Equals(FVector(0,1,0)))UE_LOG(LogTemp,Fatal,TEXT("Light changed before first frame"));
        Name=TEXT("Mid");
    }
    if(Step==25)
    {
        if(!Stage->GetLightMix().IsNearlyZero())UE_LOG(LogTemp,Fatal,TEXT("Night blend incomplete"));
        Name=TEXT("Night");
    }
    if(Step==26){Press(TEXT("Calendar"));Press(TEXT("Hour0"));return;}
    if(Step==27)
    {
        const FVector Mix=Stage->GetLightMix();
        Press(TEXT("Hour2"));Press(TEXT("Close"));
        if(Mix.X<=0.||Mix.X>=1.||!Stage->GetLightMix().Equals(Mix))
            UE_LOG(LogTemp,Fatal,TEXT("Changing the target interrupted an active transition"));
        UE_LOG(LogTemp,Display,TEXT("SALON_BLEND retarget at %.3f"),Mix.X);
        Press(TEXT("Settings"));Press(TEXT("Part2"));Press(TEXT("Close"));
        Name=TEXT("Empty");
    }
    if(Step==28)
    {
        if(!Stage->GetLightMix().Equals(FVector(0,0,1))||Stage->Room[1]->IsVisible()||Stage->Details[3]->IsVisible())
            UE_LOG(LogTemp,Fatal,TEXT("Furniture visibility or sunset blend failed"));
        Press(TEXT("Settings"));Press(TEXT("Part2"));Press(TEXT("Part4"));Press(TEXT("Close"));
        Press(TEXT("Calendar"));Press(TEXT("Hour3"));Press(TEXT("Close"));
        if(!Stage->GetLightMix().IsNearlyZero()||Stage->Weather->IsActive()||!Data->Still)
            UE_LOG(LogTemp,Fatal,TEXT("Reduced motion must snap light and stop particles"));
        Name=TEXT("Still");
    }
    const FString Folder=Step>=23?TEXT("Transitions"):TEXT("Seasons");
    const float Delay=Step==24?.38f:(Step==20||Step==22||Step==23||Step==27)?.98f:.47f;
    FTimerHandle Timer;
    GetWorldTimerManager().SetTimer(Timer,[Folder,Name,WithUI]{
        FScreenshotRequest::RequestScreenshot(FPaths::ConvertRelativePathToFull(FPaths::ProjectSavedDir())/Folder/(Name+TEXT(".png")),WithUI,false);
    },Delay,false);
}

// Exercise the saved calendar in both languages. Hold still for all 64
// combinations, then enable motion for precipitation, transitions and steam.
void ASalonController::RunWeatherReview(float Dt)
{
    auto Press=[this](FString Id){CastChecked<UButton>(Find(TEXT("Act_")+Id))->OnClicked.Broadcast();};
    auto Shot=[](FString Id,bool UI=false)
    {
        FScreenshotRequest::RequestScreenshot(FPaths::ConvertRelativePathToFull(FPaths::ProjectSavedDir())/
            TEXT("Weather")/(Id+TEXT(".png")),UI,false);
    };
    auto SelectSky=[&](int Index){Press(FString::Printf(TEXT("Sky%d"),Index));};
    auto Check=[](bool OK,const TCHAR* Label){if(!OK)UE_LOG(LogTemp,Fatal,TEXT("Weather test failed: %s"),Label);};
    // Do not measure or capture the startup fade, even at high frame rates.
    if(GetWorld()->GetTimeSeconds()<4.f)return;
    if(++MatrixFrame<20)return;
    const int Case=(MatrixFrame-20)/10;
    if(Case<64)
    {
        const int S=Case/16,W=(Case/4)%4,H=Case%4;
        if(MatrixFrame%10==0)
        {
            if(!Case){Check(Data->Sky==ESalonSky::Seasonal,TEXT("default sky"));Press(TEXT("Start"));Data->Full=true;}
            Press(TEXT("Calendar"));
            Press(FString::Printf(TEXT("Hour%d"),H));
            SelectSky(W+1);
            Press(FString::Printf(TEXT("Season%d"),S));
            const bool Closed=S==3||W>=2;
            const FVector Mixes[]={FVector::ZeroVector,FVector(1,0,0),FVector(1,1,0),FVector(.7,0,1)};
            Check(Data->Season==S&&Data->Hour==H&&int(Data->Sky)==W+1&&Stage->Sky==Data->Sky&&
                Stage->GetWeatherMix().Equals(Mixes[W])&&Stage->Details[1]->IsVisible()==Closed&&
                Stage->Details[0]->IsVisible()!=Closed&&!Stage->Weather->IsActive(),TEXT("calendar, window or still mode"));
        }
        // Exclude capture and the first frames after switching presets.
        if(MatrixFrame%10>=5&&MatrixFrame%10<=8)
        {
            const uint32 Cycles=RHIGetGPUFrameCycles();
            if(Cycles){SkyMilliseconds[W]+=FPlatformTime::ToMilliseconds64(Cycles);++SkySamples[W];}
        }
        if(MatrixFrame%10==9)
        {
            const TCHAR* Seasons[]={TEXT("Spring"),TEXT("Summer"),TEXT("Autumn"),TEXT("Winter")};
            const TCHAR* SkyNames[]={TEXT("Clear"),TEXT("Cloudy"),TEXT("Rain"),TEXT("Snow")};
            const TCHAR* Times[]={TEXT("Morning"),TEXT("Day"),TEXT("Sunset"),TEXT("Night")};
            Shot(FString(Seasons[S])+SkyNames[W]+Times[H]);
        }
        return;
    }
    ReviewTime+=Dt;
    if(ReviewTime<(ReviewStep==9?.34f:1.10f))return;
    ReviewTime=0;
    switch(ReviewStep++)
    {
        case 0:
            Press(TEXT("Calendar"));Press(TEXT("Hour1"));SelectSky(3);Press(TEXT("Season1"));
            Press(TEXT("Calendar"));
            break;
        case 1:
            Shot(TEXT("CalendarKO"),true);
            break;
        case 2:
            Press(TEXT("Close"));Press(TEXT("Settings"));Press(TEXT("Language"));Press(TEXT("Close"));
            Press(TEXT("Calendar"));
            break;
        case 3:
            Shot(TEXT("CalendarEN"),true);
            break;
        case 4:
        {
            TArray<uint8> Bytes;
            Check(UGameplayStatics::SaveGameToMemory(Data,Bytes),TEXT("serialize"));
            auto* Copy=Cast<USalonSave>(UGameplayStatics::LoadGameFromMemory(Bytes));
            Check(Copy&&Copy->IsValidSave()&&Copy->Sky==ESalonSky::Rain&&Copy->Hour==1&&Copy->Season==1,TEXT("restore"));
            Copy->Sky=ESalonSky(10);
            Check(!Copy->IsValidSave(),TEXT("invalid weather"));
            Press(TEXT("Close"));Press(TEXT("Settings"));Press(TEXT("Part4"));Press(TEXT("Language"));Press(TEXT("Close"));
            break;
        }
        case 5:
            Check(!Stage->Weather->IsActive()&&!Data->Still,TEXT("rain should not simulate invisible petals"));
            Shot(TEXT("Rain1"));break;
        case 6: Shot(TEXT("Rain2"));break;
        case 7: Shot(TEXT("RainHome"),true);break;
        case 8: Press(TEXT("Calendar"));SelectSky(1);break;
        case 9:
        {
            const FVector Before=Stage->GetWeatherMix();
            SelectSky(4);Press(TEXT("Close"));
            Check(Before.Y>0.&&Before.Y<1.&&Stage->GetWeatherMix().Equals(Before),TEXT("interrupted weather"));
            Shot(TEXT("Clearing"));
            break;
        }
        case 10:
            Check(Stage->GetWeatherMix().Equals(FVector(.7,0,1))&&Stage->Weather->IsActive(),TEXT("active snow"));
            Shot(TEXT("Snow1"));break;
        case 11: Shot(TEXT("Snow2"));break;
        case 12:
            Press(TEXT("Calendar"));SelectSky(0);Press(TEXT("Hour3"));Press(TEXT("Season0"));break;
        case 13:
            Check(Stage->GetWeatherMix().IsNearlyZero()&&Stage->Details[0]->IsVisible(),TEXT("seasonal sky"));
            Shot(TEXT("GardenLights"));break;
        case 14:
            Press(TEXT("Settings"));Press(TEXT("View0"));Press(TEXT("Close"));Press(TEXT("Calendar"));
            SelectSky(3);Press(TEXT("Hour1"));Press(TEXT("Season2"));break;
        case 15: Shot(TEXT("RainPortrait"));break;
        default:
            for(int W=0;W<4;W++)if(SkySamples[W])
                UE_LOG(LogTemp,Display,TEXT("SALON_SKY_GPU sky=%d mean %.3fms across %d samples"),
                    W+1,SkyMilliseconds[W]/SkySamples[W],SkySamples[W]);
            UE_LOG(LogTemp,Display,TEXT("SALON_WEATHER_OK 64 combinations, shutters, Korean/English, save, still mode, precipitation and retarget"));
            FPlatformMisc::RequestExit(false);
    }
}

// Give each actual combination several rendered frames before reading back.
// Verify that all eight garment bones follow their counterparts in the body.
void ASalonController::RunMatrix()
{
    constexpr int32 Frames=10;
    if(++MatrixFrame<120)return;
    int Step=(MatrixFrame-120)/Frames;
    int Frame=(MatrixFrame-120)%Frames;
    if(Step==144)
    {
        UE_LOG(LogTemp,Display,TEXT("SALON_MATRIX_OK 144 renders, 1152 matching garment bone transforms"));
        FPlatformMisc::RequestExit(false);
        return;
    }
    const int Suit=Step/12, Pose=Step%12;
    if(Frame==0)
    {
        if(Step==0){Choose(TEXT("Start"));Choose(TEXT("Photo"));Stage->Full=true;}
        Preview.Suit=Suit;
        Preview.Pose=Pose;
        Stage->Display(Preview,1,Shown,false);
    }
    if(Frame!=Frames-1)return;
    auto* Body=Stage->Pieces[0].Get();
    auto* Dress=Stage->Pieces[Stage->Pieces.Num()-12+Suit].Get();
    for(int I=1;I<=8;I++)
        if(!Dress->IsVisible()||!Body->GetBoneTransform(I).Equals(Dress->GetBoneTransform(I),.001))
            UE_LOG(LogTemp,Fatal,TEXT("Rig mismatch: garment %d pose %d bone %d"),Suit,Pose,I);
    FString File=FString::Printf(TEXT("Suit%02d_Pose%02d.png"),Suit,Pose);
    FScreenshotRequest::RequestScreenshot(FPaths::ConvertRelativePathToFull(FPaths::ProjectSavedDir())/TEXT("Matrix")/File,false,false);
}
#endif
