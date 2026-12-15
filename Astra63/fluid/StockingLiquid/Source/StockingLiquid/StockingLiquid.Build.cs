using UnrealBuildTool;

public class StockingLiquid : ModuleRules
{
    public StockingLiquid(ReadOnlyTargetRules target) : base(target)
    {
        PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;
        PublicIncludePaths.Add(ModuleDirectory);
        PublicDependencyModuleNames.AddRange(new [] { "Core", "CoreUObject", "Engine", "ProceduralMeshComponent", "InputCore", "UMG", "Slate", "SlateCore", "EnhancedInput", "RenderCore", "RHI" });
    }
}
