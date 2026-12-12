#pragma once
#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "SalonGameMode.generated.h"

UCLASS()
class ASalonGameMode : public AGameModeBase
{
    GENERATED_BODY()
public:
    ASalonGameMode();
    virtual void StartPlay() override;
};
