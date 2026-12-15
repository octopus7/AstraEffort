#pragma once
#include "Commandlets/Commandlet.h"
#include "BuildStudioCommandlet.generated.h"

UCLASS()
class UBuildStudioCommandlet : public UCommandlet
{
    GENERATED_BODY()
public:
    UBuildStudioCommandlet();
    int32 Main(const FString& Params) override;
};
