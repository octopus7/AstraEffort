#pragma once
#include "CoreMinimal.h"
#include "Animation/AnimInstance.h"
#include "GameFramework/Actor.h"
#include "SalonStage.generated.h"

// Seasonal keeps the original petals, fireflies, leaves and winter flurries.
UENUM()
enum class ESalonSky : uint8 { Seasonal, Clear, Cloudy, Rain, Snow };

USTRUCT()
struct FLook
{
    GENERATED_BODY()
    UPROPERTY() int32 Suit=0;
    UPROPERTY() int32 Pose=0;
    UPROPERTY() int32 Eye=0;
    UPROPERTY() int32 Mouth=0;
    UPROPERTY() int32 Brow=0;
    bool Valid() const
    {
        return uint32(Suit)<12 && uint32(Pose)<12 && uint32(Eye)<5 && uint32(Mouth)<19 && uint32(Brow)<9;
    }
};

UCLASS()
class USalonMotion : public UAnimInstance
{
    GENERATED_BODY()
public:
    FQuat Rotations[8];
    USalonMotion();
    virtual FAnimInstanceProxy* CreateAnimInstanceProxy() override;
    virtual void DestroyAnimInstanceProxy(FAnimInstanceProxy* Proxy) override;
};

struct FSmile
{
    FVector4 Weights;
    int32 Decal;
    double Ink;
};

struct FPreset
{
    FQuat Joints[8];
    FVector2D Spread;
    double Fist;
    FVector4 Lids;
    FVector2D Brows;
    double Blush;
    FVector2D Gaze;
    FSmile Smile;
};

UCLASS()
class ASalonStage : public AActor
{
    GENERATED_BODY()
public:
    ASalonStage();
    virtual void PostRegisterAllComponents() override;
    virtual void BeginPlay() override;
    virtual void Tick(float Seconds) override;
    virtual void CalcCamera(float Seconds, FMinimalViewInfo& Out) override;
    void Display(const FLook& Next, int32 SeasonIndex, const bool* Shown, bool ForceActor);
    void PreparePortraitStudio();
    FVector GetLightMix() const { return LightMix; }
    FVector GetWeatherMix() const { return WeatherMix; }
    double Angle=0, Zoom=1;
    bool Full=false;
    UPROPERTY(EditAnywhere, Category="Salon|Light",meta=(ClampMin="0",ClampMax="3",ToolTip="0 Morning, 1 Day, 2 Sunset, 3 Night"))
    int32 Hour=1;
    UPROPERTY(EditAnywhere, Category="Salon|Light",meta=(ClampMin="0",ClampMax="3",ToolTip="0 Spring, 1 Summer, 2 Autumn, 3 Winter"))
    int32 PreviewSeason=1;
    UPROPERTY(EditAnywhere, Category="Salon|Light") ESalonSky Sky=ESalonSky::Seasonal;
    UPROPERTY(EditAnywhere, Category="Salon|Light") bool Still=false;
    virtual void OnConstruction(const FTransform& Transform) override;
    enum class EFrame { Main, Fitting, Poses, Mouth, Brows };
    EFrame Frame=EFrame::Main;
    FVector2D Pan=FVector2D::ZeroVector;

    UPROPERTY(VisibleAnywhere) TObjectPtr<USceneComponent> Pivot;
    UPROPERTY(VisibleAnywhere) TArray<TObjectPtr<USkeletalMeshComponent>> Pieces;
    UPROPERTY(VisibleAnywhere) TArray<TObjectPtr<UStaticMeshComponent>> Room;
    UPROPERTY(VisibleAnywhere) TObjectPtr<class UCameraComponent> Camera;
    UPROPERTY(VisibleAnywhere) TArray<TObjectPtr<UStaticMeshComponent>> Details;
    UPROPERTY(VisibleAnywhere) TObjectPtr<class UNiagaraComponent> Weather;
private:
    void Animate(double Seconds);
    void DressRoom(int32 SeasonIndex, const bool* Shown);
    void SetHand();
    UPROPERTY(Transient) TObjectPtr<UMaterialInstanceDynamic> SeasonParticles;
    void BlendLight(float DeltaSeconds);
    void BlendWeather(float DeltaSeconds);
    void ApplyLightParameter(FName Parameter, const FVector& Value);
    // Cloud opacity, rain and snowfall are independently blended with the current sky.
    FVector WeatherMix=FVector::ZeroVector, WeatherOrigin=FVector::ZeroVector, WeatherTarget=FVector::ZeroVector;
    float WeatherProgress=1;
    ESalonSky LastSky=ESalonSky::Seasonal;
    bool ShowRoom=true, ShowGarden=true;
    void UpdatePrecipitation();
    // RGB contains the morning, noon and sunset contributions. The remainder is night.
    FVector LightMix=FVector(0,1,0), BlendOrigin=FVector(0,1,0);
    float BlendProgress=1;
    float HandSeconds=0;
    FIntVector LastLight=FIntVector(-1);
    bool IsPortrait=false;
    TSharedPtr<class FSalonResolution,ESPMode::ThreadSafe> Resolution;
    FLook Look;
    FPreset Current,From;
    double Elapsed=1, BlinkIn=3.2, Spin=0;
    bool DoubleBlink=false, ShowActor=true;
    UPROPERTY() TArray<TObjectPtr<UMaterialInstanceDynamic>> Irises;
    UPROPERTY() TObjectPtr<UMaterialInstanceDynamic> Skin;
};
