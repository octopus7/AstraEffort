#include "SalonAssets.h"

#include "Materials/MaterialInterface.h"
#include "NiagaraSystem.h"
#include "NiagaraSystemFactoryNew.h"
#include "NiagaraEmitter.h"
#include "NiagaraEmitterFactoryNew.h"
#include "NiagaraEditorUtilities.h"
#include "NiagaraSpriteRendererProperties.h"
#include "Stateless/NiagaraStatelessEmitter.h"
#include "Stateless/Modules/NiagaraStatelessModule_InitializeParticle.h"
#include "Stateless/Modules/NiagaraStatelessModule_AddVelocity.h"
#include "Stateless/Modules/NiagaraStatelessModule_CurlNoiseForce.h"
#include "Stateless/Modules/NiagaraStatelessModule_ScaleSpriteSize.h"
#include "Stateless/Modules/NiagaraStatelessModule_SpriteRotationRate.h"
#include "UObject/UnrealType.h"

namespace SalonImport
{
namespace
{
    template<class T>
    T& WeatherModule(UNiagaraStatelessEmitter& Emitter)
    {
        T* Module = CastChecked<T>(Emitter.GetModule(T::StaticClass()));
        Module->SetIsModuleEnabled(true);
        return *Module;
    }

    void ConfigureDrift(UNiagaraStatelessEmitter& Emitter)
    {
        // Initial positions are in centimetres relative to the salon origin.
        // Populate the full width of the terrace, always outside the windows.
        auto& Spawn = Emitter.AddSpawnInfo();
        Spawn.SourceId = FGuid::NewGuid();
        Spawn.Type = ENiagaraStatelessSpawnInfoType::Rate;
        Spawn.Rate.InitConstant(50.f);
        auto& Particle = WeatherModule<UNiagaraStatelessModule_InitializeParticle>(Emitter);
        Particle.LifetimeDistribution.InitConstant(8.f);
        Particle.InitialPositionDistribution.Mode = ENiagaraDistributionMode::NonUniformRange;
        Particle.InitialPositionDistribution.ChannelConstantsAndRanges =
            { 543.f, -383.f, 544.f, 947.f, 383.f, 570.f };
        Particle.InitialPositionDistribution.UpdateValuesFromDistribution();
        Particle.SpriteSizeDistribution.Mode = ENiagaraDistributionMode::UniformRange;
        Particle.SpriteSizeDistribution.ChannelConstantsAndRanges = { 4.f, 9.f };
        Particle.SpriteSizeDistribution.UpdateValuesFromDistribution();
        Particle.SpriteRotationDistribution.InitRange(-180.f,180.f);

        auto& Drift = WeatherModule<UNiagaraStatelessModule_AddVelocity>(Emitter);
        Drift.LinearVelocityDistribution.Mode = ENiagaraDistributionMode::NonUniformRange;
        Drift.LinearVelocityDistribution.ChannelConstantsAndRanges =
            { -2.6f, -6.0f, -66.f, 2.6f, 8.f, -61.f };
        Drift.LinearVelocityDistribution.UpdateValuesFromDistribution();
        auto& Breeze = WeatherModule<UNiagaraStatelessModule_CurlNoiseForce>(Emitter);
        Breeze.NoiseFrequency = 14.f;
        Breeze.NoiseStrength = 7.5f;
        auto& Spin = WeatherModule<UNiagaraStatelessModule_SpriteRotationRate>(Emitter);
        Spin.RotationRateDistribution.InitRange(-57.f,77.f);

        // Taper the sprites before they reach the flagstones. Keep colour and
        // silhouette in the shared seasonal material so the stream stays alive.
        auto& Scale = WeatherModule<UNiagaraStatelessModule_ScaleSpriteSize>(Emitter).ScaleDistribution;
        Scale.Mode = ENiagaraDistributionMode::UniformCurve;
        Scale.ChannelCurves.SetNum(1);
        auto& Curve = Scale.ChannelCurves[0];
        Curve.AddKey(0.f,0.f);
        Curve.AddKey(.04f,1.f);
        Curve.AddKey(.91f,1.f);
        Curve.AddKey(1.f,0.f);
        Scale.UpdateValuesFromDistribution();
    }
}

void ImportWeather()
{
    UMaterialInterface* Material = LoadObject<UMaterialInterface>(
        nullptr,TEXT("/Game/Salon/Materials/M_Petals.M_Petals"));
    if (!Material) UE_LOG(LogTemp,Fatal,TEXT("Create M_Petals before the salon weather system"));

    UNiagaraSystem* System = NewAsset<UNiagaraSystem>(TEXT("Scenery"),TEXT("NS_Weather"));
    UNiagaraSystemFactoryNew::InitializeSystem(System, true);
    System->bFixedBounds = true;
    const FBox Bounds(FVector(480,-500,-50),FVector(1010,500,610));
    System->SetFixedBounds(Bounds);
    System->SetWarmupTickDelta(.125f);
    System->SetWarmupTime(8.f);
    const FNiagaraVariable Petals(FNiagaraTypeDefinition(UMaterialInterface::StaticClass()),
        TEXT("User.PetalMaterial"));
    System->GetExposedParameters().AddParameter(Petals);
    System->GetExposedParameters().SetUObject(Material, Petals);

    // Keep the editor graph and the lightweight emitter on the same handle.
    // This preserves the editable stack when the system is opened in Niagara.
    auto* Empty = NewObject<UNiagaraEmitter>(GetTransientPackage(),NAME_None,RF_Transactional);
    UNiagaraEmitterFactoryNew::InitializeEmitter(Empty, false);
    Empty->SetUniqueEmitterName(TEXT("GardenDrift"));
    Empty->bIsInheritable = false;
    FNiagaraEditorUtilities::AddEmitterToSystem(*System,*Empty,FGuid());
    FNiagaraEmitterHandle& Handle = System->GetEmitterHandle(0);
    auto* Emitter = NewObject<UNiagaraStatelessEmitter>(System,TEXT("SeasonalDrift"),RF_Transactional);
    Emitter->SetUniqueEmitterName(Handle.GetName().ToString());
    UClass* TemplateClass = FindObjectChecked<UClass>(nullptr,TEXT("/Script/Niagara.NiagaraStatelessEmitterDefault"));
    Emitter->SetEmitterTemplate(CastChecked<UNiagaraStatelessEmitterTemplate>(TemplateClass->GetDefaultObject()));
    FStructProperty* Extent = FindFProperty<FStructProperty>(Emitter->GetClass(),TEXT("FixedBounds"));
    check(Extent && Extent->GetSize() == int32(sizeof(FBox)));
    *Extent->ContainerPtrToValuePtr<FBox>(Emitter) = Bounds;
    ConfigureDrift(*Emitter);

    auto* Sprites = NewObject<UNiagaraSpriteRendererProperties>(Emitter,TEXT("WeatherSprites"),RF_Transactional);
    Sprites->Material = Material;
    Sprites->MaterialUserParamBinding.Parameter = Petals;
    Sprites->SortMode = ENiagaraSortMode::ViewDepth;
    Emitter->AddRenderer(Sprites, FGuid());
    Handle.SetStatelessEmitter(Emitter);
    Handle.SetEmitterMode(*System, ENiagaraEmitterMode::Stateless);
    System->RequestCompile(true);
    System->WaitForCompilationComplete(false, false);
    check(System->GetNumEmitters()==1 && Emitter->GetNumSpawnInfos()==1 && Emitter->GetRenderers().Num()==1);
    Save(System);
    UE_LOG(LogTemp,Display,TEXT("SALON_WEATHER saved one emitter, 50 sprites/s, 8s lifetime. Check active count in -SalonLight."));
}
}
