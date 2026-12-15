using UnrealBuildTool;

public class StockingLiquidEditorTarget : TargetRules
{
    public StockingLiquidEditorTarget(TargetInfo target) : base(target)
    {
        Type = TargetType.Editor;
        DefaultBuildSettings = BuildSettingsVersion.V8;
        IncludeOrderVersion = EngineIncludeOrderVersion.Unreal5_9;
        ExtraModuleNames.AddRange(new [] { "StockingLiquid", "LiquidStudioEditor" });
    }
}
