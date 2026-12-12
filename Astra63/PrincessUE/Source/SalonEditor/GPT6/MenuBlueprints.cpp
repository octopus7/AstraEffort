// Model: GPT-6. Reasoning effort was not exposed to this session.
// Editor-only authoring. All trees are saved in the Widget Blueprints, each
// derived directly from UE's UUserWidget. There is no native widget subclass.
#include "../SalonAssets.h"
#include "WidgetBlueprint.h"
#include "WidgetBlueprintOperationUtils.h"
#include "Blueprint/UserWidget.h"
#include "Blueprint/WidgetTree.h"
#include "Components/CanvasPanel.h"
#include "Components/CanvasPanelSlot.h"
#include "Components/Image.h"
#include "Components/TextBlock.h"
#include "Components/Button.h"
#include "Kismet2/KismetEditorUtilities.h"
#include "Kismet2/BlueprintEditorUtils.h"

namespace SalonImport
{
static FString Numbered(const TCHAR* Prefix,int I){return FString(Prefix)+FString::FromInt(I);}

struct FMenuPage
{
    UWidgetBlueprint* BP;
    UCanvasPanel* Canvas;
    float AX=.5f,AY=.5f;
    FMenuPage(const FString& Page)
    {
        FString Name=TEXT("WBP_")+Page+TEXT("_GPT6");
        UPackage* Package=CreatePackage(*(TEXT("/Game/Salon/Interface/GPT6/")+Name));
        Package->FullyLoad();
        BP=FindObject<UWidgetBlueprint>(Package,*Name);
        if(!BP)BP=FWidgetBlueprintOperationUtils::CreateWidgetBlueprint(Package,*Name,BPTYPE_Normal,UUserWidget::StaticClass(),
            UCanvasPanel::StaticClass(),NAME_None,false);
        Canvas=CastChecked<UCanvasPanel>(BP->WidgetTree->RootWidget);
        Canvas->ClearChildren();
        Canvas->SetVisibility(ESlateVisibility::SelfHitTestInvisible);
    }
    void Finish()
    {
        FBlueprintEditorUtils::MarkBlueprintAsStructurallyModified(BP);
        FKismetEditorUtilities::CompileBlueprint(BP);
        if(BP->Status==BS_Error) UE_LOG(LogTemp,Fatal,TEXT("Widget did not compile: %s"),*BP->GetName());
        Save(BP);
    }
    template<class T> T* Add(const FString& Id,float X,float Y,float W,float H)
    {
        T* Item=FindObject<T>(BP->WidgetTree,*Id);
        if(!Item)
        {
            Item=BP->WidgetTree->ConstructWidget<T>(T::StaticClass(),*Id);
            BP->OnVariableAdded(Item->GetFName());
        }
        UCanvasPanelSlot* Slot=Canvas->AddChildToCanvas(Item);
        Slot->SetAnchors(FAnchors(AX,AY));
        Slot->SetAlignment({.5,.5});
        Slot->SetPosition({X,Y});
        Slot->SetSize({W,H});
        Slot->SetZOrder(Canvas->GetChildrenCount());
        Item->SetVisibility(ESlateVisibility::HitTestInvisible);
        return Item;
    }
    void Art(const FString& Id,const FString& File,float X,float Y,float W,float H)
    {
        auto* Pic=Add<UImage>(Id,X,Y,W,H);
        Pic->SetBrushFromTexture(Texture(File,true));
    }
    void Text(const FString& Id,const FString& Value,float X,float Y,float W,int Size=14,bool Invert=false)
    {
        UTextBlock* L=Add<UTextBlock>(Id,X,Y,W,Size*1.75f);
        L->SetText(FText::AsCultureInvariant(Value));
        L->SetJustification(ETextJustify::Center);
        auto Font=L->GetFont();
        Font.Size=Size;
        Font.TypefaceFontName=TEXT("Bold");
        L->SetFont(Font);
        L->SetColorAndOpacity(FSlateColor(Invert?FLinearColor(1,.94f,.76f):FLinearColor(.009f,.073f,.08f)));
    }
    void Button(const FString& Id,const FString& ArtId,float X,float Y,float W,float H)
    {
        UButton* B=Add<UButton>(TEXT("Act_")+Id,X,Y,W,H);
        B->SetVisibility(ESlateVisibility::Visible);
        B->SetCursor(EMouseCursor::Hand);
        FSlateBrush Brush;
        Brush.SetResourceObject(Texture(ArtId,true));
        Brush.DrawAs=ESlateBrushDrawType::Image;
        FButtonStyle Style;
        Style.SetNormal(Brush);
        Brush.TintColor=FLinearColor(1.12f,1.12f,1.12f);
        Style.SetHovered(Brush);
        Brush.TintColor=FLinearColor(.84f,.84f,.84f);
        Style.SetPressed(Brush);
        B->SetStyle(Style);
    }
    void Pick(const FString& Id,const FString& Value,float X,float Y,float W,float H,int Size=13,bool Primary=false,bool Pill=false)
    {
        Button(Id,Pill?(Primary?TEXT("Pill1"):TEXT("Pill0")):(Primary?TEXT("Tile1"):TEXT("Tile0")),X,Y,W,H);
        Text(TEXT("Label_")+Id,Value,X,Y,W-4,Size,Primary);
    }
    void Dialog(float X,float Y,float W,float H,const FString& Title,bool Close=true)
    {
        Art(TEXT("Paper"),H<220?TEXT("Banner"):TEXT("Panel"),X,Y,W+42,H+40);
        Text(TEXT("Title"),Title,X,Y-H*.5f+46,W-60,21);
        Art(TEXT("Rule"),TEXT("Flourish"),X,Y-H*.5f+74,206,20);
        if(Close)Button(TEXT("Close"),TEXT("close"),X+W*.5f-22,Y-H*.5f+22,53,53);
    }
    void Dim()
    {
        auto* Image=Add<UImage>(TEXT("Veil"),0,0,0,0);
        Image->SetColorAndOpacity(FLinearColor(.021f,.011f,.027f,.32f));
        auto* Slot=CastChecked<UCanvasPanelSlot>(Image->Slot);
        Slot->SetAnchors(FAnchors(0,0,1,1));
        Slot->SetOffsets(FMargin(0));
    }
};

void ImportCalendar()
{
    FMenuPage P(TEXT("Calendar"));
    P.Dim();
    P.Dialog(0,0,542,624,TEXT("계절과 날씨"));
    for(int I=0;I<4;I++)
    {
        const float X=I%2?119:-119,Y=I<2?-147:-11;
        const auto Id=Numbered(TEXT("Season"),I);
        P.Button(Id,TEXT("Tile0"),X,Y,230,130);
        P.Art(Numbered(TEXT("Medal"),I),Id,X,Y-16,87,87);
        P.Text(TEXT("Label_")+Id,TEXT(""),X,Y+38,184,15);
    }
    P.Text(TEXT("LightLabel"),TEXT("시간대"),0,78,300,14);
    for(int I=0;I<4;I++)
        P.Pick(Numbered(TEXT("Hour"),I),TEXT(""),(I-1.5f)*119,118,116,46,13,false,true);
    P.Text(TEXT("SkyLabel"),TEXT("날씨"),0,166,300,14);
    for(int I=0;I<5;I++)
        P.Pick(Numbered(TEXT("Sky"),I),TEXT(""),(I-2)*95,206,93,46,13,false,true);
    P.Text(TEXT("Hint"),TEXT(""),0,255,464,12);
    P.Finish();
}

void ImportMenu()
{
    TArray<FString> Files;
    IFileManager::Get().FindFiles(Files,*(ImportDir()/TEXT("Art/*.png")),true,false);
    for(const FString& File:Files)
        if(!File.StartsWith(TEXT("Reference"))) Texture(FPaths::GetBaseFilename(File),true);
    {
        FMenuPage P(TEXT("Welcome"));
        P.AX=0;
        P.Dialog(242,0,388,342,TEXT("엘리제의 사계절"),false);
        P.Text(TEXT("Subtitle"),TEXT("E L I S E    /    F O U R   S E A S O N S"),242,-65,350,10);
        for(int I=0;I<4;I++)P.Art(Numbered(TEXT("Garden"),I),Numbered(TEXT("Season"),I),136+I*71,-13,69,69);
        P.Pick(TEXT("Korean"),TEXT("한국어"),166,52,140,41);
        P.Pick(TEXT("English"),TEXT("English"),318,52,140,41);
        P.Pick(TEXT("Start"),TEXT("게임 시작"),242,112,260,64,16,true,true);
        P.Finish();
    }
    {
        FMenuPage P(TEXT("Parlor"));
        P.AX=P.AY=0;
        P.Button(TEXT("Calendar"),TEXT("Pill0"),166,65,280,84);
        P.Art(TEXT("Medal"),TEXT("Season1"),73,65,106,106);
        P.Text(TEXT("Date"),TEXT("여름 1일"),164,65,106,15);
        P.Text(TEXT("Weather"),TEXT("맑음"),249,65,67,12);
        P.Art(TEXT("HeartBar"),TEXT("Pill1"),149,108,202,42);
        P.Text(TEXT("Elise"),TEXT("엘리제"),108,108,88,12,true);
        for(int I=0;I<5;I++)P.Art(Numbered(TEXT("Heart"),I),TEXT("Heart"),157+I*16,108,17,17);
        P.AX=1;
        P.Button(TEXT("Settings"),TEXT("settings"),-52,51,66,66);
        P.Button(TEXT("Photo"),TEXT("camera"),-111,51,66,66);
        P.Button(TEXT("Sound"),TEXT("sound"),-170,51,66,66);
        P.Pick(TEXT("Poses"),TEXT("포즈"),-85,113,128,56,15,true,true);
        P.AY=1;
        P.Button(TEXT("Tomorrow"),TEXT("tomorrowko"),-86,-90,148,154);
        P.Button(TEXT("Wardrobe"),TEXT("wardrobeko"),-214,-103,148,154);
        P.AX=0;
        P.Button(TEXT("Journal"),TEXT("journalko"),86,-90,148,154);
        P.Button(TEXT("Chat"),TEXT("talkko"),200,-90,148,154);
        P.AX=.5f;
        P.Art(TEXT("ToastBG"),TEXT("Pill1"),0,-68,416,58);
        P.Text(TEXT("Toast"),TEXT(""),0,-68,388,13,true);
        P.Finish();
    }
    {
        FMenuPage P(TEXT("Wardrobe"));
        P.AX=1;
        P.Dialog(-237,0,402,666,TEXT("나의 옷장"));
        for(int I=0;I<3;I++)P.Pick(Numbered(TEXT("Rack"),I),TEXT("기본"),-354+117*I,-226,113,40,12);
        for(int I=0;I<4;I++)
        {
            float X=-327+I%2*180,Y=-103+(I/2)*200;
            const auto Id=Numbered(TEXT("Dress"),I);
            P.Button(Id,TEXT("Tile0"),X,Y,170,193);
            P.Art(Numbered(TEXT("SuitArt"),I),Id,X,Y-14,145,145);
            P.Text(TEXT("Label_")+Id,TEXT("의상"),X,Y+73,158,12);
            P.Art(Numbered(TEXT("Worn"),I),TEXT("Heart"),X+64,Y-75,23,23);
        }
        P.Text(TEXT("Line"),TEXT(""),-237,218,362,12);
        P.Pick(TEXT("Apply"),TEXT("이대로 입기"),-237,275,286,64,15,true,true);
        P.Button(TEXT("Right"),TEXT("right"),-484,0,60,60);
        P.AX=0;
        P.Button(TEXT("Left"),TEXT("left"),55,0,60,60);
        P.Finish();
    }
    for(int Tab=0;Tab<3;Tab++)
    {
        FMenuPage P(Tab==0?TEXT("Poses"):Tab==1?TEXT("Mouth"):TEXT("Brows"));
        P.AX=1;
        P.Dialog(-196,0,336,716,TEXT("포즈"));
        for(int I=0;I<4;I++)P.Pick(Numbered(TEXT("Tab"),I),I==0?TEXT("1–6"):I==1?TEXT("7–12"):I==2?TEXT("입"):TEXT("눈썹"),-307+74*I,-258,71,38,12);
        if(Tab)
        {
            P.Pick(TEXT("Auto"),TEXT("포즈에 맞춤"),-121,-212,141,35,11);
            P.Text(TEXT("Selected"),TEXT("기본"),-269,-212,143,12);
        }
        int Cols=Tab==1?3:2;
        for(int I=0;I<(Tab==0?6:Tab==1?18:8);I++)
        {
            float H=Tab==0?126:Tab==1?55:83;
            float W=300/Cols;
            float X=-346+W*(.5f+I%Cols),Y=(Tab?-188:-231)+H*(.5f+I/Cols);
            FString Id=Numbered(TEXT("Choice"),I);
            P.Button(Id,TEXT("Tile0"),X,Y,W-3,H-3);
            if(!Tab)P.Art(Numbered(TEXT("Portrait"),I),Numbered(TEXT("Pose0_"),I),X,Y-11,94,94);
            else if(Tab==1)P.Art(Numbered(TEXT("Portrait"),I),Numbered(TEXT("mouths"),(12+I)%18+1),X,Y-8,71,30);
            else P.Art(Numbered(TEXT("Portrait"),I),Numbered(TEXT("brows"),I+1),X,Y-10,103,53);
            P.Text(TEXT("Label_")+Id,TEXT(""),X,Y+H/2-(Tab==1?12:16),W-9,Tab==1?10:12);
        }
        P.Text(TEXT("EyesTitle"),TEXT("눈 모양"),-196,169,305,12);
        for(int I=0;I<5;I++)
        {
            const auto Id=Numbered(TEXT("Eye"),I);
            P.Button(Id,TEXT("Tile0"),-316+60*I,217,59,65);
            P.Art(Numbered(TEXT("EyeArt"),I),Id,-316+60*I,207,40,35);
            P.Text(TEXT("Label_")+Id,TEXT(""),-316+60*I,236,58,9);
        }
        P.Text(TEXT("Hint"),TEXT("좌우로 끌어 돌려 보세요"),-196,266,302,11);
        P.Pick(TEXT("Apply"),TEXT("이 포즈로 선택"),-196,309,280,61,14,true,true);
        P.Finish();
    }
    ImportCalendar();
    {
        FMenuPage P(TEXT("Chat"));
        P.AY=1;
        P.Art(TEXT("Paper"),TEXT("Banner"),0,-107,820,190);
        P.Art(TEXT("TitleBar"),TEXT("Pill1"),-286,-181,154,53);
        P.Text(TEXT("Elise"),TEXT("엘리제"),-286,-181,145,15,true);
        P.Text(TEXT("Line"),TEXT(""),0,-124,732,17);
        P.Text(TEXT("Answer"),TEXT(""),0,-88,732,16);
        P.Button(TEXT("Close"),TEXT("right"),344,-72,48,48);
        P.Finish();
    }
    {
        FMenuPage P(TEXT("Tomorrow"));
        P.Dim();
        P.Art(TEXT("Paper"),TEXT("Panel"),0,0,492,364);
        P.Art(TEXT("Crescent"),TEXT("Moon"),0,-91,84,84);
        P.Text(TEXT("Title"),TEXT("오늘을 마칠까요?"),0,-24,400,20);
        P.Text(TEXT("Hint"),TEXT(""),0,20,400,14);
        P.Pick(TEXT("Close"),TEXT("돌아가기"),-97,90,182,58,14,false,true);
        P.Pick(TEXT("Advance"),TEXT("다음 날"),97,90,182,58,14,true,true);
        P.Finish();
    }
    {
        FMenuPage P(TEXT("Journal"));
        P.Dim();
        P.Dialog(0,0,570,516,TEXT("사계절 일기"));
        P.Art(TEXT("Book"),TEXT("Book"),0,-48,109,109);
        P.Text(TEXT("Empty"),TEXT("아직 첫 페이지가 비어 있어요."),0,45,520,16);
        P.Text(TEXT("Hint"),TEXT(""),0,80,521,12);
        for(int I=0;I<4;I++)
        {
            float Y=-120+84*I;
            P.Art(Numbered(TEXT("Outfit"),I),TEXT("Dress0"),-211,Y,75,75);
            P.Text(Numbered(TEXT("Day"),I),TEXT(""),-10,Y-14,360,12);
            P.Text(Numbered(TEXT("Name"),I),TEXT(""),-10,Y+14,360,15);
            P.Art(Numbered(TEXT("Love"),I),TEXT("Heart"),217,Y,32,32);
        }
        P.Button(TEXT("Previous"),TEXT("left"),-85,208,52,52);
        P.Button(TEXT("Next"),TEXT("right"),85,208,52,52);
        P.Text(TEXT("Page"),TEXT("1 / 1"),0,208,110,13);
        P.Finish();
    }
    {
        FMenuPage P(TEXT("Settings"));
        P.Dim();
        P.Dialog(0,0,446,622,TEXT("화면 설정"));
        for(int I=0;I<3;I++)P.Pick(Numbered(TEXT("View"),I),TEXT("기본"),(I-1)*131,-187,126,48,13,false,true);
        for(int I=0;I<5;I++)P.Pick(Numbered(TEXT("Part"),I),TEXT(""),0,-124+I*57,361,50,13);
        P.Pick(TEXT("Language"),TEXT("English"),-92,169,169,48,12,false,true);
        P.Pick(TEXT("Quit"),TEXT("게임 종료"),92,169,169,48,12,false,true);
        P.Text(TEXT("Hint"),TEXT(""),0,222,417,12);
        P.Text(TEXT("SaveInfo"),TEXT(""),0,258,416,12);
        P.Finish();
    }
}
}
