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
    if(FParse::Param(*Params,TEXT("Weather"))){ SalonImport::ImportWeather(); return 0; }
    if(FParse::Param(*Params,TEXT("Decor"))||FParse::Param(*Params,TEXT("Furnishings")))
    {
        SalonImport::ImportDecor(FParse::Param(*Params,TEXT("Furnishings")));
        SalonImport::RelightCharacter();
        return 0;
    }
    if(FParse::Param(*Params,TEXT("Bounce"))){ SalonImport::RelightCharacter(); return 0; }
    if(FParse::Param(*Params,TEXT("DecorMaterials"))){ SalonImport::CreateDecorMaterials(); return 0; }
    if(FParse::Param(*Params,TEXT("Calendar"))){ SalonImport::ImportCalendar(); return 0; }
    if (!Params.Contains(TEXT("MenuOnly"))) SalonImport::ImportModels();
    if (!Params.Contains(TEXT("ModelsOnly"))) SalonImport::ImportMenu();
    return 0;
}
