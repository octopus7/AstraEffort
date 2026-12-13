//! Keep the three translations together. Every entry requires all three.
use crate::{climate::Weather, language::Language};

macro_rules! messages {
    ($($field:ident: $en:literal, $ko:literal, $ja:literal;)+) => {
        pub struct Strings { $(pub $field: &'static str,)+ }
        impl Language {
            pub fn strings(self) -> &'static Strings {
                match self {
                    Self::English => &Strings { $($field: $en,)+ },
                    Self::Korean => &Strings { $($field: $ko,)+ },
                    Self::Japanese => &Strings { $($field: $ja,)+ },
                }
            }
        }
    }
}

messages! {
    choose: "Choose your language", "언어를 선택하세요", "言語を選択してください";
    confirm: "Confirm", "확인", "決定";
    first_hint: "↑ ↓   Select      ·      F7   Change later", "↑ ↓   선택      ·      F7   나중에 변경", "↑ ↓   選択      ·      F7   後で変更";
    cancel_hint: "↑ ↓   Select      ·      Esc   Cancel", "↑ ↓   선택      ·      Esc   취소", "↑ ↓   選択      ·      Esc   キャンセル";
    unsaved: "Could not save. Continue for this session?", "저장할 수 없습니다. 이번 실행에만 적용할까요?", "保存できません。今回だけ適用しますか？";
    choose_hero: "Choose your hero", "캐릭터 선택", "キャラクター選択";
    knight: "Azure Knight", "푸른 기사", "蒼の騎士";
    elf: "Elf Archer", "엘프 궁수", "エルフの弓使い";
    melee: "Close combat", "근접 전투", "近接戦闘";
    ranged: "Ranged combat", "원거리 전투", "遠距離戦闘";
    slashes: "Four-hit combo", "검술 4연타", "剣の4連撃";
    spirit: "Spirit arrow", "정령 화살", "精霊の矢";
    guard: "Guard & parry", "방어와 반격", "防御と反撃";
    burst: "Wind Burst", "바람 폭발", "突風";
    volley: "Starlight Volley", "별빛 일제 사격", "星の一斉射撃";
    begin: "Begin", "시작하기", "冒険開始";
    pick_hint: "← →  Choose    ·    Drag to rotate", "← →  선택    ·    드래그로 회전", "← →  選択    ·    ドラッグで回転";
    zoom_hint: "Scroll to zoom", "휠로 확대", "ホイールで拡大";
    reset_view: "R  Reset view", "R  시점 초기화", "R  視点リセット";
    try_action: "Try a move", "기술 미리보기", "アクション体験";
    new_run: "Start over", "새로 시작", "最初から";
    back: "Esc  Back", "Esc  돌아가기", "Esc  戻る";
    quit: "Esc  Quit", "Esc  종료", "Esc  終了";
    change: "F8  Choose hero", "F8  캐릭터 선택", "F8  キャラクター選択";
    elf_combat: "LMB  Spirit arrow     RMB  Guard / Parry     E  Starlight Volley", "좌클릭 정령 화살     우클릭 방어와 반격     E 별빛 일제 사격", "左クリック 精霊の矢     右クリック 防御と反撃     E 星の一斉射撃";
    elf_controls: "WASD Move   ·   LMB Shoot   ·   RMB Guard   ·   Shift Dodge   ·   E Volley", "WASD 이동   ·   좌클릭 사격   ·   우클릭 방어   ·   Shift 회피   ·   E 일제 사격", "WASD 移動   ·   左クリック射撃   ·   右クリック防御   ·   Shift 回避   ·   E 斉射";
    meadow: "Windward Meadow", "바람의 초원", "風の草原";
    horde: "The Oncoming Horde", "몰려오는 무리", "押し寄せる群れ";
    awaken: "The Giant Awakens", "깨어난 바위 거인", "目覚めた岩の巨人";
    boss: "Stone Giant", "바위 거인", "岩の巨人";
    perfect: "Perfect!", "완벽한 방어!", "ジャストガード！";
    wave: "Wave", "초원의 수호자", "ウェーブ";
    left: "Left", "잔여", "残り";
    hit: "Hit", "연타", "ヒット";
    hits: "Hits", "연타", "ヒット";
    menu: "MENU", "메뉴", "メニュー";
    pause: "Paused", "일시 정지", "一時停止";
    level_up: "LEVEL UP", "레벨 상승", "レベルアップ";
    reward: "Choose a blessing", "축복을 선택하세요", "祝福を選んでください";
    victory: "VICTORY", "승리", "勝利";
    protected: "The meadow is safe", "초원을 지켜냈습니다", "草原を守り抜きました";
    defeat: "DEFEAT", "패배", "敗北";
    retry: "Try again", "다시 도전해 보세요", "もう一度挑戦しましょう";
    courage: "Courage", "용기", "勇気";
    power: "Attack +26%", "공격력 +26%", "攻撃力 +26%";
    life: "Vitality", "생명", "生命";
    health: "Max HP +90", "최대 체력 +90", "最大HP +90";
    wind: "Wind", "바람", "風";
    haste: "Faster attacks & skills", "공격과 기술 가속", "攻撃とスキルを加速";
    blessing: "Choose with 1, 2, 3 or a click   ·   Recover 36% HP", "숫자 1 · 2 · 3 또는 클릭으로 선택   /   체력 36% 회복", "1・2・3 またはクリックで選択   /   HPを36%回復";
    defeated: "Defeated", "처치", "撃破";
    best: "Best combo", "최고 연속 타격", "最高コンボ";
    crystals: "Crystals", "결정", "結晶";
    movement: "WASD  Move     Mouse  Look     Space  Jump     Shift  Dodge", "WASD 이동     마우스 시점     Space 점프     Shift 회피", "WASD 移動     マウス 視点     Space ジャンプ     Shift 回避";
    combat: "LMB  Combo     RMB  Guard / Parry     E  Wind Burst", "좌클릭 연타     우클릭 방어와 반격     E 바람 폭발", "左クリック 連撃     右クリック 防御と反撃     E 突風";
    resume: "Esc  Resume     F7  Language     R  Restart     Q  Quit", "Esc 계속하기     F7 언어     R 다시 시작     Q 종료", "Esc 再開     F7 言語     R リスタート     Q 終了";
    restart: "R  Restart      Q  Quit", "R 다시 시작      Q 종료", "R リスタート      Q 終了";
    controls: "WASD Move   ·   LMB Attack   ·   RMB Guard   ·   Shift Dodge   ·   E Skill", "WASD 이동   ·   좌클릭 공격   ·   우클릭 방어   ·   Shift 회피   ·   E 스킬", "WASD 移動   ·   左クリック攻撃   ·   右クリック防御   ·   Shift 回避   ·   E スキル";
    sky_keys: "F3 Weather   ·   F4 Time   ·   F5 ×12   ·   F6 Sky   ·   F7 Language", "F3 날씨   ·   F4 시간대   ·   F5 12배속   ·   F6 하늘 설정   ·   F7 언어", "F3 天気   ·   F4 時刻   ·   F5 12倍速   ·   F6 空の設定   ·   F7 言語";
    more: "Space Jump   ·   Tab Face enemy   ·   Guard at impact to parry   ·   M Sound   ·   F2 HUD", "Space 점프   ·   Tab 시점 정렬   ·   직전 방어로 반격   ·   M 소리   ·   F2 HUD", "Space ジャンプ   ·   Tab 視点調整   ·   直前に防御で反撃   ·   M 音声   ·   F2 HUD";
    unmute: "M Unmute   ·   F1 Help", "M 소리 켜기   ·   F1 도움말", "M 消音解除   ·   F1 ヘルプ";
    help: "F1 Help   ·   Esc Pause", "F1 도움말   ·   Esc 정지", "F1 ヘルプ   ·   Esc 停止";
    weather: "Sky", "날씨", "天気";
    time: "Time", "시간", "時刻";
    fixed: "Fixed", "고정", "固定";
    auto: "Auto", "자동", "自動";
    fast: "×12", "12배속", "12倍速";
    clear: "Clear", "맑음", "晴れ";
    cloudy: "Cloudy", "구름", "曇り";
    rain: "Rain", "비", "雨";
    mist: "Mist", "안개", "霧";
    snow: "Snow", "눈", "雪";
    sky_title: "Sky settings", "하늘 설정", "空の設定";
    paused: "Paused", "전투 일시 정지", "戦闘停止中";
    adjust: "WASD  Camera     ·     Shift + ← →  1 min", "WASD  시점 조절     ·     Shift + ← →  1분 조절", "WASD  視点調整     ·     Shift + ← →  1分ずつ";
    close: "F6  Close", "F6  닫기", "F6  閉じる";
    forecast: "Auto", "자동 날씨", "天気自動";
    minutes: "← →  5 min", "← →  5분 조절", "← →  5分ずつ";
    drag: "Drag to set", "드래그로 설정", "ドラッグで設定";
}

impl Strings {
    pub fn weather_name(&self, w: Weather) -> &'static str {
        match w {
            Weather::Clear => self.clear,
            Weather::Cloudy => self.cloudy,
            Weather::Rain => self.rain,
            Weather::Mist => self.mist,
            Weather::Snow => self.snow,
        }
    }
}
