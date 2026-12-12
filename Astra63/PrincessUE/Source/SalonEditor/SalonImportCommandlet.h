#pragma once

#include "CoreMinimal.h"
#include "Commandlets/Commandlet.h"
#include "SalonImportCommandlet.generated.h"

UCLASS()
class USalonImportCommandlet : public UCommandlet
{
    GENERATED_BODY()
public:
    USalonImportCommandlet();
    virtual int32 Main(const FString& Params) override;
};
