#pragma once
#include "CoreMinimal.h"
#include "Engine/Texture2D.h"

namespace SalonImport
{
inline FString ImportDir() { return FPaths::ProjectSavedDir()/TEXT("Import"); }

template<class T> T* NewAsset(const FString& Folder, const FString& Name)
{
    UPackage* Package = CreatePackage(*(TEXT("/Game/Salon/")+Folder+TEXT("/")+Name));
    Package->FullyLoad();
    return NewObject<T>(Package, *Name, RF_Public | RF_Standalone | RF_Transactional);
}
void Save(UObject* Object);
UTexture2D* Texture(const FString& Id, bool UI = false);
UMaterialInterface* Surface(const FString& Kind, const FString& Paint);
void ImportModels();
void ImportDecor(bool FurnishingsOnly=false);
void ImportWeather();
void ImportCalendar();
void CreateDecorMaterials();
void RelightCharacter();
UMaterialInterface* DecorSurface(int32 Type, const FString& Paint);
void ImportMenu();
}
