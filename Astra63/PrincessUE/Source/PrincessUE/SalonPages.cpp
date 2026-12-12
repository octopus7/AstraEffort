#include "SalonController.h"
#include "Blueprint/UserWidget.h"
#include "Components/Button.h"
#include "Components/CanvasPanelSlot.h"
#include "Components/Image.h"
#include "Components/TextBlock.h"
#include "Engine/Texture2D.h"

namespace Labels
{
#include "SalonData.inl"
    static FString Item(const TCHAR* Key,int I){return FString(Key)+FString::FromInt(I);}
}

// Runtime only supplies values and binds authored controls. Open the WBP assets
// in the Designer to change layout, stacking, anchors, fonts or hit testing.
UWidget* ASalonController::Find(const FString& Key) const
{
    UWidget* Widget=Page?Page->GetWidgetFromName(*Key):nullptr;
    ensureMsgf(Widget,TEXT("Missing control %s on %s"),*Key,*GetNameSafe(Page));
    return Widget;
}
void ASalonController::Caption(const FString& Key,const FString& Value)
{
    if(auto* L=Cast<UTextBlock>(Find(Key))) L->SetText(FText::AsCultureInvariant(Value));
}
UTexture2D* ASalonController::Art(const FString& File)
{
    if(auto* Existing=ArtCache.Find(File))return Existing->Get();
    auto* Tex=LoadObject<UTexture2D>(nullptr,*(TEXT("/Game/Salon/Interface/Art/UI_")+File+TEXT(".UI_")+File));
    if(ensureMsgf(Tex,TEXT("Missing interface art %s"),*File))ArtCache.Add(File,Tex);
    return Tex;
}
void ASalonController::Picture(const FString& Key,const FString& File)
{
    if(auto* I=Cast<UImage>(Find(Key)))I->SetBrushFromTexture(Art(File));
}
void ASalonController::Show(const FString& Key,bool Visible)
{
    if(auto* W=Find(Key))W->SetVisibility(!Visible?ESlateVisibility::Collapsed:
        W->IsA<UButton>()?ESlateVisibility::Visible:ESlateVisibility::HitTestInvisible);
}
void ASalonController::SkinButton(const FString& Key,const FString& File)
{
    if(auto* B=Cast<UButton>(Find(TEXT("Act_")+Key)))
    {
        auto Style=B->GetStyle();
        auto* T=Art(File);
        Style.Normal.SetResourceObject(T);
        Style.Hovered.SetResourceObject(T);
        Style.Pressed.SetResourceObject(T);
        B->SetStyle(Style);
    }
}
void ASalonController::Select(const FString& Key,const FString& Label,bool Active,bool Pill)
{
    SkinButton(Key,Pill?(Active?TEXT("Pill1"):TEXT("Pill0")):(Active?TEXT("Tile1"):TEXT("Tile0")));
    if(auto* L=Cast<UTextBlock>(Find(TEXT("Label_")+Key)))
    {
        L->SetText(FText::AsCultureInvariant(Label));
        L->SetColorAndOpacity(FSlateColor(Active?FLinearColor(1,.94f,.76f):FLinearColor(.009f,.073f,.08f)));
    }
}

void ASalonController::DrawPage()
{
    using namespace Labels;
    bool En=Data->English;
    const int S=Data->Season;
    const TCHAR* Skies[][5]={{TEXT("자동"),TEXT("맑음"),TEXT("흐림"),TEXT("비"),TEXT("눈")},
                             {TEXT("Auto"),TEXT("Clear"),TEXT("Cloudy"),TEXT("Rain"),TEXT("Snow")}};
    auto Date=[&](int SeasonId,int Day){
        return (En?FString::Printf(TEXT("%s · Day %d"),Season[En][SeasonId],Day):FString::Printf(TEXT("%s %d일"),Season[En][SeasonId],Day));
    };
    auto Title=[&](const TCHAR* Ko,const TCHAR* Eng){Caption(TEXT("Title"),En?Eng:Ko);};
    auto Hint=[&](const TCHAR* Ko,const TCHAR* Eng){Caption(TEXT("Hint"),En?Eng:Ko);};
    if(Menu==EMenu::Welcome)
    {
        Title(TEXT("엘리제의 사계절"),TEXT("Elise’s Four Seasons"));
        Select(TEXT("Korean"),TEXT("한국어"),!En);
        Select(TEXT("English"),TEXT("English"),En);
        Caption(TEXT("Label_Start"),En?TEXT("Start game"):TEXT("게임 시작"));
    }
    if(Menu==EMenu::Parlor)
    {
        Picture(TEXT("Medal"),Item(TEXT("Season"),S));
        Caption(TEXT("Date"),En?FString::Printf(TEXT("%s\nDay %d"),Season[En][S],Data->Day):Date(S,Data->Day));
        if(auto* L=Cast<UTextBlock>(Find(TEXT("Date"))))
        {
            auto Font=L->GetFont();
            Font.Size=En?11:15;
            L->SetFont(Font);
            if(auto* Slot=Cast<UCanvasPanelSlot>(L->Slot))Slot->SetSize(FVector2D(106,En?40:26));
        }
        Caption(TEXT("Weather"),Data->Sky==ESalonSky::Seasonal?Weather[En][S]:Skies[En][int(Data->Sky)]);
        Caption(TEXT("Elise"),En?TEXT("Elise"):TEXT("엘리제"));
        Caption(TEXT("Label_Poses"),En?TEXT("Poses"):TEXT("포즈"));
        for(int I=0;I<5;I++)if(auto* W=Find(Item(TEXT("Heart"),I)))W->SetRenderOpacity(I<Data->Hearts?1.f:.21f);
        SkinButton(TEXT("Sound"),Data->Sound?TEXT("soundOn"):TEXT("sound"));
        SkinButton(TEXT("Chat"),En?TEXT("talken"):TEXT("talkko"));
        SkinButton(TEXT("Tomorrow"),En?TEXT("tomorrowen"):TEXT("tomorrowko"));
        SkinButton(TEXT("Journal"),En?TEXT("journalen"):TEXT("journalko"));
        SkinButton(TEXT("Wardrobe"),En?TEXT("wardrobeen"):TEXT("wardrobeko"));
        Show(TEXT("ToastBG"),!Notice.IsEmpty());
        Caption(TEXT("Toast"),Notice);
    }
    if(Menu==EMenu::Wardrobe)
    {
        Title(TEXT("나의 옷장"),TEXT("My Wardrobe"));
        int Group=Preview.Suit/4;
        for(int I=0;I<3;I++)Select(Item(TEXT("Rack"),I),Rack[En][I],I==Group);
        for(int I=0;I<4;I++)
        {
            int Id=4*Group+I;
            Select(Item(TEXT("Dress"),I),Outfit[En][Id],Id==Preview.Suit);
            Picture(Item(TEXT("SuitArt"),I),Item(TEXT("Dress"),Id));
            Show(Item(TEXT("Worn"),I),Id==Data->Look.Suit);
        }
        Caption(TEXT("Line"),Line[En][Preview.Suit]);
        Caption(TEXT("Label_Apply"),Data->Look.Suit==Preview.Suit?(En?TEXT("Wearing now"):TEXT("입고 있어요")):(En?TEXT("Wear this"):TEXT("이대로 입기")));
    }
    if(EditingPose())
    {
        Title(TEXT("포즈"),TEXT("Poses"));
        int Tab=Menu==EMenu::Mouth?2:Menu==EMenu::Brows?3:Preview.Pose/6;
        const TCHAR* Tabs[]={TEXT("1–6"),TEXT("7–12"),En?TEXT("Mouth"):TEXT("입 모양"),En?TEXT("Brows"):TEXT("눈썹")};
        for(int I=0;I<4;I++)Select(Item(TEXT("Tab"),I),Tabs[I],Tab==I);
        if(Tab<2)
        {
            for(int I=0;I<6;I++)
            {
                int Id=I+6*Tab;
                Select(Item(TEXT("Choice"),I),PoseName[En][Id],Preview.Pose==Id);
                Picture(Item(TEXT("Portrait"),I),FString::Printf(TEXT("Pose%d_%d"),Preview.Suit,Id));
            }
        }
        else
        {
            bool BrowTab=Tab==3;
            int Selected=BrowTab?Preview.Brow:Preview.Mouth;
            Caption(TEXT("Selected"),BrowTab?(Selected?Brow[En][Selected]:PoseName[En][Preview.Pose]):
                Mouth[En][Selected?Selected:Preview.Pose+1]);
            Select(TEXT("Auto"),Mouth[En][0],!Selected);
            for(int I=0;I<(BrowTab?8:18);I++)
            {
                int Id=BrowTab?I+1:(I+12)%18+1;
                Select(Item(TEXT("Choice"),I),BrowTab?Brow[En][Id]:Mouth[En][Id],Id==Selected);
            }
        }
        Caption(TEXT("EyesTitle"),En?TEXT("Eyes"):TEXT("눈 모양"));
        for(int I=0;I<5;I++)Select(Item(TEXT("Eye"),I),Eye[En][I],I==Preview.Eye);
        Hint(TEXT("좌우로 끌어 돌려 보세요"),TEXT("Drag left or right to turn"));
        Caption(TEXT("Label_Apply"),En?TEXT("Choose pose"):TEXT("이 포즈로 선택"));
    }
    if(Menu==EMenu::Chat)
    {
        Caption(TEXT("Elise"),En?TEXT("Elise"):TEXT("엘리제"));
        Caption(TEXT("Line"),Line[En][Data->Look.Suit]);
        Caption(TEXT("Answer"),Reply);
    }
    if(Menu==EMenu::Calendar)
    {
        Title(TEXT("계절과 날씨"),TEXT("Season & Weather"));
        const TCHAR* Hours[][4]={{TEXT("아침"),TEXT("낮"),TEXT("노을"),TEXT("밤")},
                                 {TEXT("Morning"),TEXT("Day"),TEXT("Sunset"),TEXT("Night")}};
        Caption(TEXT("LightLabel"),En?TEXT("Time of day"):TEXT("시간대"));
        for(int I=0;I<4;I++)Select(Item(TEXT("Hour"),I),Hours[En][I],Data->Hour==I,true);
        for(int I=0;I<4;I++)Select(Item(TEXT("Season"),I),Season[En][I],S==I);
        Caption(TEXT("SkyLabel"),En?TEXT("Weather"):TEXT("날씨"));
        for(int I=0;I<5;I++)Select(Item(TEXT("Sky"),I),Skies[En][I],int(Data->Sky)==I,true);
        Hint(TEXT("자동을 고르면 계절에 맞춰 날씨가 바뀌어요."),TEXT("Auto follows the season."));
    }
    if(Menu==EMenu::Tomorrow)
    {
        Title(TEXT("오늘을 마칠까요?"),TEXT("End the day?"));
        Hint(TEXT("오늘 입은 옷을 일기장에 기록해요."),TEXT("Save today’s outfit in the diary."));
        Caption(TEXT("Label_Close"),En?TEXT("Go back"):TEXT("돌아가기"));
        Caption(TEXT("Label_Advance"),En?TEXT("Next day"):TEXT("다음 날"));
    }
    if(Menu==EMenu::Journal)
    {
        Title(TEXT("사계절 일기"),TEXT("Seasonal Diary"));
        const int Count=Data->Diary.Num();
        Show(TEXT("Book"),Count==0);
        Caption(TEXT("Empty"),Count?TEXT(""):(En?TEXT("Your diary is empty."):TEXT("아직 첫 페이지가 비어 있어요.")));
        if(!Count)Hint(TEXT("다음 날로 넘어가면 오늘의 옷차림이 남아요."),TEXT("End the day to record your outfit."));
        for(int I=0;I<4;I++)
        {
            int Index=Count-1-JournalPage*4-I;
            for(auto Prefix:{TEXT("Day"),TEXT("Name"),TEXT("Outfit"),TEXT("Love")})Show(Item(Prefix,I),Index>=0);
            if(Index<0)continue;
            auto& D=Data->Diary[Index];
            Caption(Item(TEXT("Day"),I),Date(D.Season,D.Day));
            Caption(Item(TEXT("Name"),I),Outfit[En][D.Suit]);
            Show(Item(TEXT("Love"),I),D.Talked);
            Picture(Item(TEXT("Outfit"),I),Item(TEXT("Dress"),D.Suit));
        }
        Show(TEXT("Act_Previous"),JournalPage>0);
        Show(TEXT("Act_Next"),(JournalPage+1)*4<Count);
        Caption(TEXT("Page"),FString::Printf(TEXT("%d  /  %d"),JournalPage+1,FMath::Max(1,(Count+3)/4)));
    }
    if(Menu==EMenu::Settings)
    {
        Title(TEXT("화면 설정"),TEXT("View Settings"));
        for(int I=0;I<3;I++)Select(Item(TEXT("View"),I),Mode[En][I],I==int(Data->Full),true);
        for(int I=0;I<5;I++)
        {
            bool Enabled=I==4?Data->Still:Shown[I];
            FString Label=I<4?Layer[En][I]:(En?TEXT("Reduce motion"):TEXT("동작 줄이기"));
            Select(Item(TEXT("Part"),I),Label+(Enabled?TEXT("     ON"):TEXT("     OFF")),Enabled);
        }
        Caption(TEXT("Label_Language"),En?TEXT("한국어"):TEXT("English"));
        Caption(TEXT("Label_Quit"),En?TEXT("Exit game"):TEXT("게임 종료"));
        Hint(TEXT("좌우로 끌어 회전  ·  휠로 확대 및 축소"),TEXT("Drag to turn · Scroll to zoom"));
        Caption(TEXT("SaveInfo"),Saved?(En?TEXT("Progress is saved on this device."):TEXT("이 기기에 자동 저장됩니다.")):
            (En?TEXT("Progress lasts only for this session."):TEXT("현재 창에서만 진행 상황이 유지됩니다.")));
    }
}
