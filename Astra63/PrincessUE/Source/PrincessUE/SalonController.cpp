#include "SalonController.h"
#include "Blueprint/UserWidget.h"
#include "Blueprint/WidgetTree.h"
#include "Components/Button.h"
#include "Engine/GameViewportClient.h"
#include "InputKeyEventArgs.h"
#include "Kismet/GameplayStatics.h"
#include "Sound/SoundWaveProcedural.h"
#include "Internationalization/Internationalization.h"
#include "Internationalization/Culture.h"

namespace Story
{
#include "SalonData.inl"
    constexpr TCHAR Slot[]=TEXT("EliseSeasons");
    constexpr const TCHAR* Pages[]={TEXT("Welcome"),TEXT("Parlor"),TEXT("Wardrobe"),TEXT("Poses"),
        TEXT("Mouth"),TEXT("Brows"),TEXT("Calendar"),TEXT("Chat"),TEXT("Tomorrow"),TEXT("Journal"),TEXT("Settings")};
}

bool USalonSave::IsValidSave() const
{
    if(!Look.Valid()||Day<1||uint32(Season)>=4||uint32(Hour)>=4||Sky>ESalonSky::Snow||uint32(Hearts)>5)return false;
    for(auto& D:Diary)if(uint32(D.Season)>=4||uint32(D.Suit)>=12||D.Day<1||D.Day>=Day)return false;
    return true;
}

void USalonAction::Invoke()
{
    CastChecked<ASalonController>(GetOuter())->Choose(Id);
}

ASalonController::ASalonController()
{
    bAutoManageActiveCameraTarget=false;
    bShowMouseCursor=true;
}

void ASalonController::OpenParlor(ASalonStage* InStage)
{
    Stage=InStage;
    SetViewTarget(Stage);
    SetShowMouseCursor(true);
    SetInputMode(FInputModeGameAndUI().SetHideCursorDuringCapture(false).SetLockMouseToViewportBehavior(EMouseLockMode::DoNotLock));
#if !UE_BUILD_SHIPPING
    Reviewing=FParse::Param(FCommandLine::Get(),TEXT("SalonReview"));
    if(!Reviewing)
#endif
    if(UGameplayStatics::DoesSaveGameExist(Story::Slot,0))
        Data=Cast<USalonSave>(UGameplayStatics::LoadGameFromSlot(Story::Slot,0));
    if(!Data||!Data->IsValidSave())
    {
        Data=NewObject<USalonSave>(this);
        Data->English=FInternationalization::Get().GetCurrentLanguage()->GetTwoLetterISOLanguageName()!=TEXT("ko");
    }
#if !UE_BUILD_SHIPPING
    if(Reviewing){Data->English=false;Data->Still=true;}
#endif
    Preview=Data->Look;
    Refresh();
}

void ASalonController::Save()
{
#if !UE_BUILD_SHIPPING
    if(Reviewing)return;
#endif
    Saved=UGameplayStatics::SaveGameToSlot(Data,Story::Slot,0);
    if(!Saved)UE_LOG(LogTemp,Warning,TEXT("Progress could not be saved to %s"),Story::Slot);
}

bool ASalonController::EditingPose() const
{
    return Menu==EMenu::Poses || Menu==EMenu::Mouth || Menu==EMenu::Brows;
}

void ASalonController::Refresh()
{
    using Frame=ASalonStage::EFrame;
    Stage->Full=Data->Full;
    Stage->Still=Data->Still;
    Stage->Hour=Data->Hour;
    Stage->Sky=Data->Sky;
    Stage->Frame=Menu==EMenu::Wardrobe?Frame::Fitting:Menu==EMenu::Poses?Frame::Poses:
        Menu==EMenu::Mouth?Frame::Mouth:Menu==EMenu::Brows?Frame::Brows:Frame::Main;
    Stage->Display(Preview,Data->Season,Shown,EditingPose()||Menu==EMenu::Wardrobe);
    const FString ClassName=Menu==EMenu::Photo?FString():FString::Printf(TEXT("WBP_%s_GPT6"),Story::Pages[int(Menu)]);
    if(Page&&Page->GetClass()->GetName()!=ClassName+TEXT("_C"))
    {
        Page->RemoveFromParent();
        Page=nullptr;
        Commands.Reset();
    }
    if(Menu==EMenu::Photo){ UpdatePortraits(); return; }
    if(!Page)
    {
        const FString Path=TEXT("/Game/Salon/Interface/GPT6/")+ClassName+TEXT(".")+ClassName+TEXT("_C");
        auto* Type=LoadClass<UUserWidget>(nullptr,*Path);
        if(!ensureMsgf(Type,TEXT("Missing page %s"),*Path))return;
        Page=CreateWidget<UUserWidget>(this,Type);
        Page->WidgetTree->ForEachWidget([this](UWidget* Widget)
        {
            if(auto* B=Cast<UButton>(Widget))
            {
                auto* Command=NewObject<USalonAction>(this);
                Command->Id=B->GetName().RightChop(4);
                Commands.Add(Command);
                B->OnClicked.AddDynamic(Command,&USalonAction::Invoke);
            }
        });
        Page->AddToViewport();
        Page->SetVisibility(ESlateVisibility::SelfHitTestInvisible);
    }
    DrawPage();
    UpdatePortraits();
}

void ASalonController::CloseMenu()
{
    if(Menu==EMenu::Photo)
    {
        Stage->Zoom=PreviousZoom;
        Stage->Pan=FVector2D::ZeroVector;
    }
    if(Menu==EMenu::Wardrobe)Stage->Angle=0;
    Menu=EMenu::Parlor;
    Preview=Data->Look;
}

void ASalonController::Choose(const FString& Action)
{
    if(!Data)return;
    using namespace Story;
    const bool En=Data->English;
    Notice.Reset();
    Dragging=false;
    bool Commit=false;
    int32 Suffix=Action.Len();
    while(Suffix>0 && FChar::IsDigit(Action[Suffix-1]))--Suffix;
    int Index=FCString::Atoi(*Action.Mid(Suffix));
    if(Action==TEXT("Close"))CloseMenu();
    else if(Action==TEXT("Korean") || Action==TEXT("English") || Action==TEXT("Language"))
    {
        Data->English=Action==TEXT("Language")?!En:Action==TEXT("English");
        Commit=true;
    }
    else if(Action==TEXT("Start")){Menu=EMenu::Parlor;Commit=true;}
    else if(Action==TEXT("Wardrobe")){Menu=EMenu::Wardrobe;Stage->Angle=0;}
    else if(Action==TEXT("Poses"))Menu=EMenu::Poses;
    else if(Action==TEXT("Calendar"))Menu=EMenu::Calendar;
    else if(Action==TEXT("Settings"))Menu=EMenu::Settings;
    else if(Action==TEXT("Photo")){Menu=EMenu::Photo;PreviousZoom=Stage->Zoom;}
    else if(Action==TEXT("Sound")){Data->Sound=!Data->Sound;Commit=true;}
    else if(Action==TEXT("Tomorrow"))Menu=EMenu::Tomorrow;
    else if(Action==TEXT("Journal")){Menu=EMenu::Journal;JournalPage=0;}
    else if(Action==TEXT("Chat"))
    {
        Stage->Angle=0;
        Shown[0]=true;
        Menu=EMenu::Chat;
        if(!Data->Talked && Data->Hearts<5)
        {
            ++Data->Hearts;
            Reply=(En?FString::Printf(TEXT("We’re closer now!    %d / 5"),Data->Hearts):FString::Printf(TEXT("친밀도가 올랐어요.    %d / 5"),Data->Hearts));
        }
        else if(Data->Hearts==5) Reply=En?TEXT("I love spending time with you."):TEXT("이렇게 함께 있는 시간이 제일 좋아요.");
        else Reply=Greeting[En][Data->Season];
        Data->Talked=true;
        Commit=true;
    }
    else if(Menu==EMenu::Tomorrow && Action==TEXT("Advance"))
    {
        auto& D=Data->Diary.AddDefaulted_GetRef();
        D.Day=Data->Day++;
        D.Season=Data->Season;
        D.Suit=Data->Look.Suit;
        D.Talked=Data->Talked;
        Data->Talked=false;
        Notice=(En?FString::Printf(TEXT("Good morning! %s, Day %d"),Season[En][D.Season],Data->Day):FString::Printf(TEXT("%s %d일의 아침이에요."),Season[En][D.Season],Data->Day));
        Stage->Angle=0;
        CloseMenu();
        Commit=true;
    }
    else if(Menu==EMenu::Journal)
    {
        int32 Last=FMath::Max(0,(Data->Diary.Num()-1)/4);
        JournalPage=FMath::Clamp(JournalPage+(Action==TEXT("Next")?1:-1),0,Last);
    }
    else if(Menu==EMenu::Calendar && Action.StartsWith(TEXT("Hour")) && Index<4)
    {
        Data->Hour=Index;
        Commit=true;
    }
    else if(Menu==EMenu::Calendar && Action.StartsWith(TEXT("Sky")) && Index<=int(ESalonSky::Snow))
    {
        Data->Sky=ESalonSky(Index);
        Commit=true;
    }
    else if(Menu==EMenu::Calendar && Action.StartsWith(TEXT("Season")) && Index<4)
    {
        Data->Season=Index;
        Notice=Greeting[En][Index];
        CloseMenu();
        Commit=true;
    }
    else if(Menu==EMenu::Settings)
    {
        if(Action.StartsWith(TEXT("View")))
        {
            if(Index==2)Stage->Angle=0;
            else Data->Full=Index==1;
            Stage->Zoom=1;
        }
        else if(Action.StartsWith(TEXT("Part")))
        {
            if(Index<4)Shown[Index]=!Shown[Index];
            else Data->Still=!Data->Still;
        }
        else if(Action==TEXT("Quit"))
        {
            UGameplayStatics::GetPlayerController(this,0)->ConsoleCommand(TEXT("quit"));
            return;
        }
        Commit=true;
    }
    else if(Menu==EMenu::Wardrobe)
    {
        if(Action.StartsWith(TEXT("Rack")) && Preview.Suit/4!=Index)
            Preview.Suit=Data->Look.Suit/4==Index?Data->Look.Suit:4*Index;
        if(Action.StartsWith(TEXT("Dress"))) Preview.Suit=Preview.Suit/4*4+Index;
        if(Action==TEXT("Left"))Stage->Angle-=45;
        if(Action==TEXT("Right"))Stage->Angle+=45;
        if(Action==TEXT("Apply"))
        {
            Data->Look.Suit=Preview.Suit;
            Notice=(En?FString::Printf(TEXT("Now wearing %s."),Outfit[En][Preview.Suit]):FString::Printf(TEXT("%s 착용 완료"),Outfit[En][Preview.Suit]));
            Shown[0]=true;
            CloseMenu();
            Commit=true;
        }
    }
    else if(EditingPose())
    {
        if(Action.StartsWith(TEXT("Tab")))
        {
            Menu=Index==2?EMenu::Mouth:Index==3?EMenu::Brows:EMenu::Poses;
            if(Index<2 && Preview.Pose/6!=Index)Preview.Pose=Data->Look.Pose/6==Index?Data->Look.Pose:Index*6;
        }
        if(Action.StartsWith(TEXT("Eye")))Preview.Eye=Index;
        if(Action.StartsWith(TEXT("Choice"))||Action==TEXT("Auto"))
        {
            if(Menu==EMenu::Mouth)Preview.Mouth=Action==TEXT("Auto")?0:(12+Index)%18+1;
            if(Menu==EMenu::Brows)Preview.Brow=Action==TEXT("Auto")?0:Index+1;
            if(Menu==EMenu::Poses)Preview.Pose=Preview.Pose/6*6+Index;
        }
        if(Action==TEXT("Apply"))
        {
            Data->Look=Preview;
            Notice=(En?FString::Printf(TEXT("%s pose selected."),PoseName[En][Preview.Pose]):FString::Printf(TEXT("%s 포즈를 적용했어요."),PoseName[En][Preview.Pose]));
            Shown[0]=true;
            CloseMenu();
            Commit=true;
        }
    }
    if(!Preview.Valid())Preview=Data->Look;
    if(Commit)Save();
    if(Data->Sound)PlayChime(Action==TEXT("Apply")||Action==TEXT("Advance"));
    NoticeLeft=Notice.IsEmpty()?0:2.6f;
    Refresh();
}

void ASalonController::PlayChime(bool Confirm)
{
    constexpr int Rate=24000;
    const double Notes[]={523.25,659.25,783.99};
    TArray<int16> PCM;
    PCM.SetNumZeroed(Confirm?10320:6720);
    for(int N=0;N<(Confirm?3:1);N++)
        for(int I=0;I<6720;I++)
        {
            double Time=double(I)/Rate;
            double Envelope=FMath::Pow(52.,FMath::Max(0.,FMath::Min(Time/.013,(.26-Time)/.247)));
            PCM[I+N*1800]+=int16(32.76*Envelope*FMath::Sin(2*UE_DOUBLE_PI*Time*(Confirm?Notes[N]:698.46)));
        }
    auto* Wave=NewObject<USoundWaveProcedural>(this);
    Wave->SetSampleRate(Rate);
    Wave->NumChannels=1;
    Wave->Duration=float(PCM.Num())/Rate;
    Wave->bLooping=false;
    Wave->QueueAudio(reinterpret_cast<uint8*>(PCM.GetData()),PCM.Num()*sizeof(int16));
    UGameplayStatics::PlaySound2D(this,Wave);
}

bool ASalonController::InputKey(const FInputKeyEventArgs& P)
{
    if(!Data)return Super::InputKey(P);
    const FKey K=P.Key;
    if(P.Event==IE_Pressed)
    {
        if(Menu==EMenu::Welcome)
        {
            if(K==EKeys::Enter){Choose(TEXT("Start"));return true;}
            if(K==EKeys::Left||K==EKeys::Right){Choose(TEXT("Language"));return true;}
        }
        else if(K==EKeys::Escape&&Menu!=EMenu::Parlor){Choose(TEXT("Close"));return true;}
        bool Rotate=Menu==EMenu::Parlor||Menu==EMenu::Wardrobe||EditingPose();
        if((Menu==EMenu::Parlor||Menu==EMenu::Photo)&&(K==EKeys::MouseScrollUp||K==EKeys::MouseScrollDown))
        {
            Stage->Zoom=FMath::Clamp(Stage->Zoom*(K==EKeys::MouseScrollUp?1.105:.905),.86,1.72);
            return true;
        }
        if(Rotate&&(K==EKeys::Left||K==EKeys::Right))
        {
            Stage->Angle+=K==EKeys::Left?-15:15;
            return true;
        }
        if(K==EKeys::LeftMouseButton)
        {
            if(Rotate||Menu==EMenu::Photo)
            {
                Dragging=GetMousePosition(DragStart.X,DragStart.Y);
                InitialAngle=Stage->Angle;
                PanStart=Stage->Pan;
                PhotoMoved=false;
            }
            else if(Menu!=EMenu::Welcome)Choose(TEXT("Close"));
            return true;
        }
    }
    if(K==EKeys::LeftMouseButton&&P.Event==IE_Released)
    {
        if(Dragging&&Menu==EMenu::Photo&&!PhotoMoved)Choose(TEXT("Close"));
        Dragging=false;
        return true;
    }
    return Super::InputKey(P);
}

void ASalonController::PlayerTick(float Dt)
{
    Super::PlayerTick(Dt);
    TickPortraits();
    if(!Data)return;
    if(NoticeLeft>0 && (NoticeLeft-=Dt)<=0)
    {
        Notice.Reset();
        if(Menu==EMenu::Parlor)DrawPage();
    }
    FVector2D Point;
    if(Dragging&&GetMousePosition(Point.X,Point.Y))
    {
        auto Delta=Point-DragStart;
        if(Menu!=EMenu::Photo)Stage->Angle=InitialAngle-FMath::RadiansToDegrees(.012*Delta.X);
        else if(PhotoMoved||Delta.Size()>=5)
        {
            PhotoMoved=true;
            int W=0,H=0;
            GetViewportSize(W,H);
            if(W&&H)
            {
                Stage->Pan.X=FMath::Clamp(PanStart.X+2*Delta.X/W,-.85,.85);
                Stage->Pan.Y=FMath::Clamp(PanStart.Y-2*Delta.Y/H,-.85,.85);
            }
        }
    }
#if !UE_BUILD_SHIPPING
    if(Reviewing)RunReview(Dt);
#endif
}
