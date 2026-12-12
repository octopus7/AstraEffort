#include "SalonImportCommandlet.h"
#include "SalonAssets.h"
#include "Modules/ModuleManager.h"
IMPLEMENT_MODULE(FDefaultModuleImpl, SalonEditor);

USalonImportCommandlet::USalonImportCommandlet()
{
    IsClient = false;
    IsServer = false;
    IsEditor = true;
    LogToConsole = true;
}
int32 USalonImportCommandlet::Main(const FString& Params)
{
    if (!Params.Contains(TEXT("MenuOnly"))) SalonImport::ImportModels();
    if (!Params.Contains(TEXT("ModelsOnly"))) SalonImport::ImportMenu();
    return 0;
}
