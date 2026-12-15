using UnrealBuildTool;

public class LiquidStudioEditor : ModuleRules
{
    public LiquidStudioEditor(ReadOnlyTargetRules target) : base(target)
    {
        PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;
        PrivateDependencyModuleNames.AddRange(new [] { "Core", "CoreUObject", "Engine", "UnrealEd", "UMG", "UMGEditor", "Slate", "SlateCore", "Kismet", "AssetRegistry", "MaterialEditor", "StockingLiquid" });
    }
}
