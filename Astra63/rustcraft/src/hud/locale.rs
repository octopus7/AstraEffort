//! Localized game copy. Physical keys keep the same labels in both languages.
use super::{LANDMARKS, Surface};

pub fn site_name(index: usize, korean: bool) -> &'static str {
    match LANDMARKS.get(index) {
        Some(site) if korean => translate(site.name),
        Some(site) => site.name,
        None => "",
    }
}

impl Surface {
    pub fn tr<'a>(&self, text: &'a str) -> &'a str {
        if self.korean { translate(text) } else { text }
    }
}

fn translate(text: &str) -> &str {
    match text {
        // Menus and shortcuts
        "Paused" => "일시 정지",
        "Resume" => "계속하기",
        "Save world" => "월드 저장",
        "Return to start" => "출발점으로",
        "Save & quit" => "저장 후 종료",
        "Back" => "뒤로",
        "Flight" => "비행 중",
        "Controls" => "조작법",
        "Blocks" => "블록",
        "Map" => "지도",
        "Block palette" => "블록 선택",
        "1-9 to switch" => "1-9로 변경",
        "MOVEMENT" => "이동",
        "Move" => "이동하기",
        "Look" => "시점 조절",
        "Sprint" => "달리기",
        "Jump / rise" => "점프 / 상승",
        "Sneak / descend" => "웅크리기 / 하강",
        "Toggle flight" => "비행 전환",
        "BUILDING" => "건축",
        "Mine" => "블록 제거",
        "Place" => "블록 설치",
        "Pick block" => "블록 복사",
        "Select slot" => "단축 칸 변경",
        "Undo" => "실행 취소",
        "Redo" => "다시 실행",
        "WORLD" => "월드",
        "Change time" => "시간 변경",
        "Freeze sun" => "태양 멈추기",
        "Reload save" => "저장 파일 불러오기",
        "Pause" => "일시 정지",
        "DISPLAY & SOUND" => "화면과 소리",
        "Sea chart" => "항해 지도",
        "Show / hide HUD" => "화면 정보 전환",
        "Render scale" => "렌더링 배율",
        "Sound" => "소리 전환",
        "Fullscreen" => "전체 화면",
        "Screenshot" => "화면 저장",
        "Light & water" => "빛과 물",
        "Clear noon water" => "한낮의 맑은 바다",
        "Glowing sunset" => "붉게 물든 노을",
        "Rainy harbor" => "비 내리는 항구",
        "Beacon night" => "등대의 밤",
        "Time of day" => "시간",
        "Wind & waves" => "바람과 파도",
        "Water clarity" => "물 투명도",
        "Cloud cover" => "구름의 양",
        "Mist density" => "안개 농도",
        "Exposure" => "노출",
        "Field of view" => "시야각",
        "Rain intensity" => "비의 세기",
        "Drag a slider or use arrow keys" => "드래그 또는 방향키로 조절",
        "Reset" => "초기화",
        "Clean shot" => "사진만 저장",
        "Mouse" => "마우스",
        "Left click" => "왼쪽 클릭",
        "Right click" => "오른쪽 클릭",
        "Middle click" => "휠 클릭",
        "Wheel / 1-9" => "휠 / 1-9",
        "To remove a water source, select Water before mining." => {
            "수원을 없애려면 물을 선택한 뒤 왼쪽 클릭하세요."
        }

        // Building materials
        "Air" => "공기",
        "Meadow grass" => "잔디",
        "Soil" => "흙",
        "Stone" => "돌",
        "Beach sand" => "모래",
        "Sandstone" => "사암",
        "Slate" => "점판암",
        "Gravel" => "자갈",
        "Snow" => "눈",
        "Timber" => "원목",
        "Teak planks" => "티크 판자",
        "Dark wood" => "짙은 목재",
        "Leaves" => "나뭇잎",
        "Pine needles" => "솔잎",
        "Blossom" => "벚꽃",
        "Moss" => "이끼",
        "Clay" => "점토",
        "Brick" => "벽돌",
        "Limestone" => "석회암",
        "Coral plaster" => "산호빛 회벽",
        "Teal shingles" => "청록 기와",
        "Aged copper" => "녹슨 구리",
        "Brass" => "황동",
        "Sea lantern" => "바다 등불",
        "Tide crystal" => "바다 수정",
        "Basalt" => "현무암",
        "Fern" => "고사리",
        "Wild grass" => "들풀",
        "Daisy" => "데이지",
        "Poppy" => "양귀비",
        "Reeds" => "갈대",
        "Kelp" => "다시마",
        "Water" => "물",

        // Survey and landmarks
        "Survey unavailable" => "지도를 불러올 수 없습니다",
        "LANDMARKS" => "명소",
        "RANGE" => "거리",
        "You" => "위치",
        "Facing" => "방향",
        "Visited" => "방문",
        "Unvisited" => "미방문",
        "Lantern Quay" => "등불 부두",
        "Beacon House" => "산호 등대",
        "Splitwater Falls" => "두 갈래 폭포",
        "Basalt Gate" => "현무암 아치",
        "Glasswell Grotto" => "유리샘 동굴",
        "Tide Dial" => "물때 시계",
        "Sunwheel Mill" => "햇살 풍차",
        "Cloudbell Crag" => "구름종 봉우리",
        "Follow the sleepers downhill to the boathouse." => {
            "나무 계단을 따라 내려가면 보트 창고가 보여요."
        }
        "Climb the spiral stairs above the coral bands." => {
            "산호빛 줄무늬 등대 안의 나선 계단을 올라가세요."
        }
        "Swim west past the arch to the twin cascades." => {
            "바위 아치 서쪽으로 헤엄쳐 두 폭포를 찾으세요."
        }
        "Pass under the dark arch west of the sailboat." => {
            "돛단배 서쪽의 검은 바위 아치 아래를 지나가세요."
        }
        "Follow blue cairns south into the timbered tunnel." => {
            "출발점 남쪽의 푸른 돌탑을 따라 갱도로 가세요."
        }
        "Cross the crystal bridge and take the rising tunnel." => {
            "수정 다리를 건너 오르막 터널을 따라가세요."
        }
        "Swim east from the dial toward the cream sails." => {
            "시계에서 동쪽으로 헤엄쳐 하얀 풍차를 찾으세요."
        }
        "Find the brass bell on the northeast summit." => "북동쪽 산꼭대기에서 황동 종을 찾으세요.",

        // Fixed notifications from the game session and desktop.
        "WORLD RESTORED" | "WORLD RELOADED" => "월드를 불러왔습니다",
        "RECOVERED FROM BACKUP" => "백업에서 복구했습니다",
        "COULD NOT LOAD - NEW ISLANDS" => "불러오기에 실패해 새 섬을 만들었습니다",
        "H  CONTROLS     E  BLOCKS" => "H  조작법     E  블록     L  English",
        "WORLD SAVED" => "월드를 저장했습니다",
        "SAVE FAILED - CHECK DISK" => "저장 실패! 디스크를 확인하세요",
        "NO VALID SAVE FOUND" => "불러올 수 있는 저장 파일이 없습니다",
        "TIDEGLASS OVERLOOK" => "타이드글라스 전망대",
        "FLIGHT ON" => "비행 시작",
        "FLIGHT OFF" => "비행 종료",
        "SUN PAUSED" => "태양이 멈췄습니다",
        "SUN MOVING" => "태양이 다시 움직입니다",
        "SAVE FAILED - CLOSE AGAIN TO QUIT WITHOUT SAVING" => {
            "저장 실패! 다시 닫으면 저장하지 않고 종료합니다"
        }
        "NO AUDIO DEVICE" => "오디오 장치가 없습니다",
        "SOUND ON" => "소리 켜짐",
        "SOUND OFF" => "소리 꺼짐",
        "RENDER SCALE 100%" => "렌더링 배율 100%",
        "RENDER SCALE 75%" => "렌더링 배율 75%",
        "RENDER SCALE 50%" => "렌더링 배율 50%",
        "AUTO SAVE FAILED" => "자동 저장 실패",
        "SCREENSHOT SAVED" => "화면을 저장했습니다",
        "SCREENSHOT FAILED" => "화면 저장에 실패했습니다",
        "UNDO" => "실행 취소",
        "REDO" => "다시 실행",
        "NOTHING TO UNDO" => "취소할 작업이 없습니다",
        "NOTHING TO REDO" => "다시 실행할 작업이 없습니다",
        "MOVE CLEAR TO UNDO" => "블록에서 벗어나면 취소할 수 있습니다",
        "MOVE CLEAR TO REDO" => "블록에서 벗어나면 다시 실행할 수 있습니다",
        _ => text,
    }
}
