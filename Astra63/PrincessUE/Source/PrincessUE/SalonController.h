#pragma once
#include "CoreMinimal.h"
#include "GameFramework/PlayerController.h"
#include "GameFramework/SaveGame.h"
#include "SalonStage.h"
#include "SalonController.generated.h"

USTRUCT()
struct FDiaryDay
{
    GENERATED_BODY()
    UPROPERTY() int32 Day=1;
    UPROPERTY() int32 Season=1;
    UPROPERTY() int32 Suit=0;
    UPROPERTY() bool Talked=false;
};

UCLASS()
class USalonSave : public USaveGame
{
    GENERATED_BODY()
public:
    UPROPERTY() FLook Look;
    UPROPERTY() int32 Day=1;
    UPROPERTY() int32 Season=1;
    UPROPERTY() int32 Hour=1;
    UPROPERTY() ESalonSky Sky=ESalonSky::Seasonal;
    UPROPERTY() int32 Hearts=1;
    UPROPERTY() bool Talked=false;
    UPROPERTY() bool Sound=false;
    UPROPERTY() bool Full=false;
    UPROPERTY() bool Still=false;
    UPROPERTY() bool English=false;
    UPROPERTY() TArray<FDiaryDay> Diary;
    bool IsValidSave() const;
};

// A bound command carries only the editor-authored button's identifier.
UCLASS()
class USalonAction : public UObject
{
    GENERATED_BODY()
public:
    FString Id;
    UFUNCTION() void Invoke();
};

enum class EMenu : uint8 { Welcome, Parlor, Wardrobe, Poses, Mouth, Brows, Calendar, Chat, Tomorrow, Journal, Settings, Photo };

UCLASS()
class ASalonController : public APlayerController
{
    GENERATED_BODY()
public:
    ASalonController();
    void OpenParlor(ASalonStage* InStage);
    void Choose(const FString& Action);
    virtual bool InputKey(const FInputKeyEventArgs& Params) override;
    virtual void PlayerTick(float DeltaTime) override;
private:
    UPROPERTY() TObjectPtr<ASalonStage> Stage;
    UPROPERTY() TObjectPtr<USalonSave> Data;
    UPROPERTY() TObjectPtr<class UUserWidget> Page;
    UPROPERTY() TArray<TObjectPtr<USalonAction>> Commands;
    UPROPERTY() TMap<FString,TObjectPtr<class UTexture2D>> ArtCache;
    EMenu Menu=EMenu::Welcome;
    FLook Preview;
    FString Reply,Notice;
    int32 JournalPage=0;
    bool Shown[4]={true,true,true,true};
    bool Saved=true,Dragging=false,PhotoMoved=false;
    FVector2D DragStart=FVector2D::ZeroVector,PanStart=FVector2D::ZeroVector;
    double PreviousZoom=1,InitialAngle=0;
    float NoticeLeft=0;
    void Refresh();
    void DrawPage();
    void UpdatePortraits();
    void TickPortraits();
    UPROPERTY() TObjectPtr<ASalonStage> Studio;
    UPROPERTY() TObjectPtr<class USceneCaptureComponent2D> Capture;
    UPROPERTY() TArray<TObjectPtr<UTexture2D>> Cards;
    FString PortraitKey;
    int32 CardStep=0;
    void Save();
    void CloseMenu();
    void PlayChime(bool Confirm);
    bool EditingPose() const;
    class UWidget* Find(const FString& Key) const;
    void Caption(const FString& Key,const FString& Value);
    void Picture(const FString& Key,const FString& File);
    void Show(const FString& Key,bool Visible);
    void Select(const FString& Key,const FString& Label,bool Active,bool Pill=false);
    void SkinButton(const FString& Key,const FString& File);
    UTexture2D* Art(const FString& File);
#if !UE_BUILD_SHIPPING
    void RunReview(float Dt);
    bool Reviewing=false;
    float ReviewTime=0;
    int32 ReviewStep=0;
    int32 MatrixFrame=0;
    int32 GpuSamples=0;
    double GpuMilliseconds=0;
    double SkyMilliseconds[4]{};
    int SkySamples[4]{};
    void RunMatrix();
    void RunLightReview(float Dt);
    void RunWeatherReview(float Dt);
#endif
};
