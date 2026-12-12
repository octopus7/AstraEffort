# Skybound · 03

> 이 보관본의 PNG 원본 링크는 같은 해상도의 WebP를 엽니다. 촬영한 PC에서는 [원본 PNG로 비교](../../REVIEW.html?originals#03-1-latest)할 수 있습니다.

## 34차 · 구름고래의 노래와 홍보 영상 세 컷 · 2026-12-13 KST

[게임 실행](../../../public/games/03/index.html) · [기본 비행 1280×720](progress/034.webp) · [고래와 함께 활공](evidence/034/surge-surf.webp) · 휴대폰 조작 (`evidence/034/phone-surge-prompt.png`) · 세로 비행 (`evidence/034/phone-surge-surf.png`) · 편집용 파일 검증 (`evidence/034/promo.json`) · [회차 기록](../../03/progress/turns.jsonl)

### 이번에 달라진 비행

Windward Point에서 Sunwell Ruins로 가는 첫 바람길에서 아기 구름고래를 부를 수 있다. 고래가 날개 옆으로 뛰어올라 물방울을 뿜고, 아직 무지개색이 되지 않은 깃털이 안쪽부터 바닷빛으로 물든다. 그동안 비행 경로를 따라가는 속도가 서서히 줄어든다. 좌우 조향은 원래 속도로 반응하므로 폭포와 고래를 감상한 다음에도 직접 고리에 맞출 시간이 생긴다.

- **조작**은 WASD·방향키 또는 왼쪽 스틱으로 이동, 드래그·Q/E로 둘러보기, Space·↑로 점프, 길게 눌러 활공이다. F 또는 목표 표식을 길게 눌러 발판까지 갈 수도 있다. 비행 초반 **Space를 한 번 더 누르거나 Soar를 탭**하고 A/D 또는 좌우 스틱으로 고리를 통과한다.
- 첫 수정 획득 전에는 출발 섬에서 유적으로 가는 구간에서만 체험할 수 있다. 구름고래를 타고 종 네 개를 울리면 8개 바람길 양방향에서 호출할 수 있다. 비행 진행률 65% 전에 한 번만 가능하다. 호출하지 않으면 원래 속도로 날고, 고리 판정과 착륙 위치는 동일하다. 점프를 계속 누르고 있어도 자동으로 발동하지 않는다.
- 거북 길에서는 Enter로 시작해 Space 또는 화면 버튼을 길게 누른 뒤 **Release!**에 놓는다. 지상에서 V 또는 Map → Journal → Skyship으로 비행선에 탑승한다. 좌우로 목적지를 고르고 Space로 출발한다. 만난 동료가 있다면 **Fly together**가 보일 때 Space를 다시 누른다. Tab은 지도, J는 여행 일지, Esc는 취소·일시정지다.
- 다섯 섬에서 수정 세 개를 모아 성문을 여는 목표, 동전 30개와 고리 8개, 동료 다섯, 일지와 등불 축제, 두 여행자의 개별 저장을 유지했다. 고래를 부른 상태는 해당 비행에서만 쓰며 새 저장 필드는 없다.

### 실제 플레이 비교와 검증

- [33차 기본 비행](progress/033.webp)과 [34차 기본 비행](progress/034.webp)은 같은 플레이 경로의 같은 촬영 지점이다. 새 화면에 Space to soar가 보인다. 별도의 [호출 입력 전 버전](evidence/034/old-surge-call.webp)과 [호출 입력 후 버전](evidence/034/surge-call.webp)은 모두 이륙 감지 0.24초 뒤 같은 입력을 보내고 이륙 감지 0.54초에 캡처했다. 속도 변화로 여행자 위치와 카메라가 다르다.
- 변경 전 PC (`evidence/034/old-surge.json`)와 터치 (`evidence/034/old-phone-surge.json`)에서 첫 바람길은 기본 설계 1.16초이고 점프를 눌러도 1.38초에는 이미 착륙했다. 새 버전은 1280×720 (`evidence/034/surge.json`), 390×844 (`evidence/034/phone-surge.json`), 320×568 (`evidence/034/tiny-surge.json`), 568×320 (`evidence/034/short-surge.json`), 844×390 (`evidence/034/wide-surge.json`) 모두 1.38초에 조향을 시작해 고리 하나를 얻고 이륙 감지 후 3.60초에 착륙했다. 60ms 간격의 모의 시계로 측정했다. 재접속 뒤 지도에도 1/8이 남았고 다른 여행자 슬롯은 비어 있었다.
- 실시간 Chrome 158 (`evidence/034/surge-live.json`)은 기본 브라우저 시계로 이륙 표시 후 0.211초에 호출, 1.417초에 조향, 3.114초에 고리 획득, 3.728초에 착륙을 확인했다. 고리 1개와 동전 3개가 저장됐다. 처음에는 짧은 조향 표시를 기다리다 검사 시간이 초과되어 화면 갱신마다 표시 여부를 읽도록 검사 코드를 바꿨다.
- 로직 96건 (`evidence/034/unit.json`)이 통과했다. 양방향 16개 항로에서 호출 반복·일반 속도·지연 조향·착륙을 확인했다. 안내와 일시정지 24개 화면 (`evidence/034/manual.json`)도 통과했다. 최초 검사에서 568×320 안내가 15px 넘쳐 문구를 줄였다. 여덟 고리를 다 모은 뒤에도 뜨던 하단 안내를 없애고 PC (`evidence/034/wind.json`)와 터치 (`evidence/034/phone-wind.json`)로 각각 12회 비행해 고리 8개, 복원과 초기화를 확인했다.
- 기본 완주 (`evidence/034/browser.json`)에서 5회 비행, 수정 3개, 성문 통과와 재시작을 확인했다. 거북 길 (`evidence/034/turtle.json`), 추락 구조 (`evidence/034/rescue.json`), 비행선 (`evidence/034/voyage.json`), PC 두 여행자 (`evidence/034/trips.json`), 터치 두 여행자 (`evidence/034/phone-trips.json`)도 통과했다. 영상 인코딩 중 처음에 로딩 제한 4초를 넘긴 동반 활공 검사는 인코딩을 끝낸 뒤 같은 조건에서 다시 실행했다. PC (`evidence/034/escort.json`)와 터치 (`evidence/034/phone-escort.json`) 모두 아홉 목적지에 다섯 동료와 착륙했다. 파란 망토의 수정 1개와 거북 길 1/4은 보존됐다.

### 편집용 소스

각 MP4는 Chrome의 실제 게임 WebGL 캔버스를 1/30초마다 순서대로 읽어 libx264 CRF 14, 1920×1080, 30fps 고정, yuv420p로 인코딩했다. 원래 게임 카메라를 사용했다. 메뉴, HUD, 자막, 페이드와 오디오 트랙이 없다. 세 컷은 합계 **15.00초, 450프레임, 37,881,223바이트**다.

| 독립 파일 | 프레임 · 길이 · 바이트 | 편집 시점과 피사체 | 별도 게임 효과음 |
|---|---|---|---|
| shot1.mp4 (`.cache/promo/shot1.mp4`) | 138 · 4.60초 · 15,263,158 | 0.70초 발판 이륙, 0.90초 고래 호출, 2.33초 왼쪽으로 선회, 3.93초 고리 통과, 4.57초 유적 착륙. 성과 폭포가 보이는 후방 시점 | shot1.wav (`.cache/promo/shot1.wav`) 6.10초 |
| shot2.mp4 (`.cache/promo/shot2.mp4`) | 144 · 4.80초 · 9,733,007 | 파란 망토의 옆모습을 따라 0.70초와 2.77초에 점프한다. 1.53초 세 번째 등껍질에 내리고 3.60초 꽃나무가 자라는 거북 위에서 가족과 만난다 | shot2.wav (`.cache/promo/shot2.wav`) 6.30초 |
| shot3.mp4 (`.cache/promo/shot3.mp4`) | 168 · 5.60초 · 12,885,058 | 정면에서 다섯 동료와 인사한 뒤 0.60초 비행선이 출발한다. 2.27초 동료 호출, 약 4초부터 벚꽃섬과 무지개를 배경으로 동반 활공한다 | shot3.wav (`.cache/promo/shot3.wav`) 7.10초 |

- 각 WAV는 해당 MP4의 첫 프레임과 시작점을 맞춘다. 브라우저에서 같은 조작을 재생해 게임의 Web Audio 출력을 48kHz, 16비트 모노 PCM으로 별도 렌더했다. 음악과 스피커·마이크 입력은 없다. 마지막 음의 여운을 위해 영상 끝보다 1.50초 길다. 첫 컷의 [보관용 효과음](evidence/034/soar.wav)도 남겼다.
- 영상과 효과음 검사 (`evidence/034/promo.json`)에서 ffprobe로 각 영상의 단일 스트림, 길이, 해상도와 모든 프레임의 표시 시각을 확인했다. FFmpeg로 복호화한 138·144·168프레임이 컷별로 모두 달랐다. 실제 파일에서 1번 0·69·137 (`.cache/promo/shot1-check.png`), 2번 0·72·143 (`.cache/promo/shot2-check.png`), 3번 0·84·167 (`.cache/promo/shot3-check.png`) 프레임을 눈으로 확인했다. 촬영 후 HTML 안내 문구와 터치 버튼을 다듬어 촬영 시점과 최종 JS 해시가 다르다. 3D 동작과 카메라는 유지했고 최종 빌드에서 재생한 효과음의 동작 시점이 세 영상과 일치했다.
- [재촬영 스크립트](../../03/promo.mjs)는 테스트용 Chrome 프로필에서만 시계를 제어한다. 첫 컷은 새 게임이다. 두 번째 컷은 33차 파란 망토 (`evidence/033/escort.json`)의 거북 길을 재개했다. 세 번째 컷은 같은 기록의 빨간 망토와 다섯 동료에 33차에 획득한 고리 8개 (`evidence/033/trips.json`)의 날개 색을 조합해 불러왔다. 일반 플레이와 동일하게 출발과 동행을 키보드로 선택했다. 공개 빌드에는 촬영 제어나 테스트용 데이터가 없다.
- 이 폴더에서 `node promo.mjs 1`, `node promo.mjs 1 --audio`를 번호 1~3에 각각 실행하고 `node promo-check.mjs`로 확인한다. `--preview`는 별도 구도 확인용이다. 영상과 검사용 프레임은 편집 전용 `.cache/promo/`에만 있다. 합본 편집·자막·음악은 조율 대화가 담당한다.

### 공개 파일과 한계

로컬 HTTP와 파일 직접 실행 결과 (`evidence/034/release.json`)에서 초기 화면은 4개 237,895바이트, 안내를 열어 두 번째 글꼴까지 읽은 뒤에는 5개 254,415바이트였다. HTML·CSS·JS에 로컬 gzip을 적용한 값과 두 글꼴의 합은 119,391바이트다. 두 경로에서 모두 첫 수정을 얻은 뒤 재접속해 수정 1개와 동전 3개를 복원했다. 외부 요청, 실패한 요청, 콘솔·WebGL 오류는 없었다.

| 공개 파일 | 바이트 |
|---|---:|
| index.html | 7,116 |
| game.js | 173,177 |
| game.css | 46,930 |
| lilita-one.woff2 | 10,672 |
| nunito.woff2 | 16,520 |
| fonts.txt | 8,890 |
| **합계 6개** | **263,305** |

최대 단일 파일은 game.js다. 33차보다 전체 1,084바이트 늘었다. WebGL 2가 필요하며 저장은 동일한 브라우저와 출처의 로컬 저장소에 한정된다. 실제 휴대폰 성능과 Safari·Firefox 호환성, Cloudflare의 실제 전송량은 측정하지 않았다. 배포하지 않았다.

## 33차 · 다섯 동료와 함께 활공 · 2026-12-13 KST 최종

[Skybound 실행](../../../public/games/03/index.html) · [기본 비행](progress/033.webp) · [성문 앞 변경 전](evidence/033/old-escort-glide.webp) · [성문 앞 변경 후](evidence/033/escort-glide.webp) · [벚꽃섬 상공](evidence/033/escort-grove.webp) · 세로 화면 (`evidence/033/phone-escort-glide.png`) · [호출과 착륙 녹음](evidence/033/rally.wav) · [시간순 기록](../../03/progress/turns.jsonl)

### 완성된 게임

- 초록 부유섬 다섯 곳을 탐험하는 영어판 3D 브라우저 게임이다. Windward Point에서 출발해 Sunwell Ruins, Blossom Grove, Goldleaf Mill의 수정 세 개를 모으면 Crownspire 성문이 열린다. 완주 뒤에도 탐험을 이어가거나 다른 여행자를 선택할 수 있다.
- 일반 섬 사이에는 양방향 바람길 여덟 개가 있다. 바람 고리 8개를 모두 통과하면 무지개 날개, 동전 30개를 모두 모으면 왕관을 얻는다. 개구리 합창, 꽃봉오리, 별 연, 구름고래 관찰을 마치면 일지 도장 네 개와 등불 축제 초대장을 얻는다. 추락하면 구름고래가 구해 준다.
- Pip과 Sunny는 각자의 섬에서 동전 일곱 개를 모으면 합류한다. 꽃 세 송이를 피우면 꽃여우가, 고래를 타고 종 네 개를 울리면 아기 구름고래가, 거북 길 네 구간을 건너면 Pebble이 합류한다. 비행선은 여덟 곳을 운항하고 등불 축제를 연 뒤에는 아홉 곳을 운항한다.

### 이번 개선과 조작법

32차에 실제로 저장한 두 여행자 (`evidence/032/voyage.json`)를 그대로 불러왔다. 이전에는 갑판에 동료 다섯이 있어도 착륙 직전 여행자만 활공했다. 이제 비행 중 **Fly together**를 누르면 두 새가 날개 양옆으로 날고, 꽃여우는 회전하는 꽃을 타며, Pebble과 아기 구름고래는 위쪽에서 헤엄친다. 동료마다 다른 빛의 꼬리가 생긴다. 도착할 때 두 새는 평소 자리로 돌아오고 나머지 동료는 위로 떠난다. 활공 중 동료를 보기 쉽도록 함께 날 때만 하강 구간을 1.34초 늘렸다. 이 선택은 기록이나 보상을 바꾸지 않는다.

| 동작 | 키보드와 마우스 | 터치 |
|---|---|---|
| 이동과 둘러보기 | WASD·방향키, 드래그·Q/E | 왼쪽 스틱, 하늘 드래그 |
| 점프와 활공 | Space를 짧게 또는 길게 누르기 | ↑ 버튼을 짧게 또는 길게 누르기 |
| 목표 찾기와 따라가기 | F를 짧게 또는 길게 누르기 | 표식을 탭하거나 길게 누르기 |
| 바람길 비행과 조향 | 파란 발판에 올라 A/D | 발판에 올라 좌우 스틱 |
| 새에게 동전 배달 부탁 | B | 동전 수 탭 |
| 지도와 여행 일지 | Tab, J | Map → Journal |
| 비행선 탑승 | 지상에서 V | Map → Journal → Skyship |
| 목적지 선택과 출발 | ←/→ 또는 A/D, Space | 화살표, Fly to |
| 동료와 활공 | Fly together 표시 중 Space | Fly together 탭 |
| 섬의 체험 시작 | Enter | 화면에 표시된 활동 탭 |
| 비행 취소와 일시정지 | Esc | Cancel 또는 일시정지 버튼 |

지상에서 R을 누르면 일반 체크포인트로 복귀한다. 구조나 새의 배달이 진행 중일 때는 비행선을 탈 수 없다. **Fly together**는 동료가 한 명 이상 있을 때만 약 2.09초간 보인다. 누르지 않아도 같은 목적지에 도착한다.

### 최종 검증

- 변경 전 PC (`evidence/033/old-escort.json`)와 변경 전 터치 (`evidence/033/old-phone-escort.json`)에서 동료 호출이 없던 것을 확인했다. 새 버전과 같은 빨간 망토 저장, 성문행, 출발 3.54초 지점에서 비교했다. 하강 속도와 카메라 높이가 달라져 보이는 성의 높이도 다르다. 세로 화면 변경 전 (`evidence/033/old-phone-escort-glide.png`)과 변경 후 (`evidence/033/phone-escort-glide.png`)도 보관했다. 최초 기본 비행은 [32차](progress/032.webp)와 [33차](progress/033.webp)를 각각 새로 촬영했고 두 PNG의 바이트가 일치했다.
- Chrome 158에서 PC 1280×720 (`evidence/033/escort.json`)과 터치 390×844 (`evidence/033/phone-escort.json`)로 각각 아홉 목적지 전부에 동료 다섯과 함께 착륙했다. 18회 모두 빨간 망토의 동전 20개, 수정 0개, 일지 네 도장, 다른 여행자 저장이 유지됐다. 성문은 잠긴 채였고, 등불 축제와 다른 섬의 활동은 이용할 수 있었다.
- 320×568 (`evidence/033/tiny-escort.json`), 568×320 (`evidence/033/short-escort.json`), 844×390 (`evidence/033/wide-escort.json`) 터치 에뮬레이션을 포함해 다섯 화면에서 호출 버튼 표시와 터치 위치, 늦은 호출 후 취소, 단독 도착, 함께 날던 중 새로고침을 확인했다. 파란 망토로 바꾸면 동료가 없어 호출 버튼이 나타나지 않고 수정 1개와 거북 길 1/4이 남았다. 프레임 시계를 60ms씩 진행하면 단독은 73번째, 함께 날면 95번째에 착륙했다. 설계 시간은 각각 4.34초와 5.68초다.
- 실시간 Chrome 검사 (`evidence/033/rally.json`)에서는 브라우저의 기본 프레임 시계를 사용했다. 출항 표시 868ms, 동료 호출 안내 1,816ms, 호출 확인 2,520ms, 잠긴 성문 도착 6,902ms였다. 이 환경에서 출항 표시부터 도착까지 6.034초가 걸렸다. [실제 게임 출력](evidence/033/rally.wav)을 16kHz 모노 16비트 WAV로 8.10초 녹음했다.
- 로직 검사 92건 (`evidence/033/unit.json`)이 통과했다. 동료 조합 32가지, 초대 중복 방지, 두 여행자의 인벤토리, 하강 속도와 착륙 시점을 포함한다. 카메라 검사 (`evidence/033/escort-framing.json`)는 10개 해상도, 9개 목적지, 4개 출발 시점, 비행 중 26개 시점의 총 9,360장면에서 여섯 캐릭터의 머리 중심 56,160개를 투영했다. 화면 밖 표본은 없었으며 최소 여백은 화면 크기의 15.3%였다. 이는 3.5초부터 5초까지의 좌표 검사로, 날개 끝이나 전체 몸체의 가림과 실기기 성능은 측정하지 않았다.
- 기본 완주와 재시작 (`evidence/033/browser.json`)은 비행 5회, 동전 8개, 수정 3개로 성공했다. 비행선과 일지 (`evidence/033/voyage.json`) 및 터치 탐험 (`evidence/033/phone-voyage.json`), 두 여행자 저장 (`evidence/033/trips.json`) 및 터치 전환 (`evidence/033/phone-trips.json`), 거북 길 (`evidence/033/turtle.json`), 구름고래 구조 (`evidence/033/rescue.json`), 휘파람 (`evidence/033/flock.json`) 및 터치 배달 (`evidence/033/phone-flock.json`), 두 새 합류와 완주 (`evidence/033/explore.json`) 및 터치 추적 (`evidence/033/phone-explore.json`), 12개 해상도의 안내와 일시정지 24건 (`evidence/033/manual.json`)을 최종 공개 파일로 재검증했다.

### 파일과 실행

공개 파일 6개의 크기와 SHA-256 (`evidence/033/release.json`)을 실행 검사 후 다시 대조했다. 전체 **262,221바이트**, 최대 단일 파일 **game.js 172,186바이트**다. 이번 변경으로 1,693바이트 늘었다. 첫 화면은 4개 요청 236,811바이트, 도움말을 연 뒤에는 총 5개 요청 253,331바이트였다. HTML·CSS·JS에 로컬 gzip을 적용하고 글꼴을 더한 추정치는 118,835바이트로 전회보다 922바이트 늘었다. 화면과 녹음은 작업 폴더에만 보관했다.

| 공개 파일 | 바이트 |
|---|---:|
| index.html | 7,116 |
| game.js | 172,186 |
| game.css | 46,837 |
| lilita-one.woff2 | 10,672 |
| nunito.woff2 | 16,520 |
| fonts.txt | 8,890 |

- 진입점은 [public/games/03/index.html](../../../public/games/03/index.html)이다. 로컬 HTTP와 파일 직접 열기에서 외부 요청 없이 글꼴 두 개를 불러오고 첫 비행과 수정 1개·동전 3개 복원에 성공했다. 별도 배포는 하지 않았다.
- 개발 원본은 src (`src`), 빌드는 `node build.mjs`다. 재검사는 `node --test test.mjs`, `node escort.mjs`, `node escort-framing.mjs`, `node bells.mjs --escort`, `node browser.mjs --brief`, `node release.mjs --brief`로 실행한다. 터치는 escort.mjs에 `--phone`, `--tiny`, `--wide`, `--short`를 각각 붙인다.

### 남은 한계

WebGL 2가 필요하다. 비행선은 자동 운항하며 날고 있는 위치를 저장하지 않는다. 새로고침하면 마지막으로 저장한 섬의 일반 체크포인트에서 시작한다. 두 여행자 저장 키와 기존 형식 1~10 읽기를 유지했다. 같은 브라우저와 출처에서만 진행이 이어지고 저장이 차단되면 현재 세션에만 남는다. Sunny를 이미 만난 경우 이 착륙지는 별 연과 가까워 연 체험 안내가 나타날 수 있다. 검증 환경은 데스크톱 Chrome과 터치 에뮬레이션이다. 실제 휴대폰, Safari·Firefox, 물리 스피커, Cloudflare의 실제 전송량은 확인하지 않았다.

## 32차 · 다섯 동료와 함께 타는 비행선 · 2026-12-13 KST

[게임 실행](../../../public/games/03/index.html) · [첫 비행](progress/032.webp) · [동료 다섯과 함께](evidence/032/voyage-crew.webp) · 세로 화면 (`evidence/032/phone-voyage-crew.png`) · 상공에서 (`evidence/032/voyage-sky.png`) · 활공 착륙 (`evidence/032/voyage-wings.png`) · [실시간 녹음](evidence/032/horn.wav) · [회차 기록](../../03/progress/turns.jsonl)

[31차 기본 비행](progress/031.webp)과 같은 구도에서 성과 풍차 사이에 빨간 줄무늬 비행선이 보인다. [변경 전 여행 일지](evidence/032/old-voyage-book.webp)에서 V를 눌렀을 때는 화면이 그대로였다. [새 일지](evidence/032/voyage-book.webp) 오른쪽 위 **Skyship**을 누르면 만난 동료가 기다리는 갑판 (`evidence/032/voyage-deck.png`)에 오른다. 여행자가 손을 흔들고, 동료의 고향을 고르면 새나 여우가 뛰어오르거나 거북과 구름고래가 고개를 든다. 출항 후에는 섬 위로 떠올랐다가 글라이더를 펴고 목적지에 내려선다. 세로 화면에서도 다섯 동료가 함께 보이도록 구름고래를 갑판 위쪽으로 옮겼다.

### 조작과 탐험

- 걷기는 WASD·방향키·터치 스틱, 둘러보기는 드래그·Q/E, 점프와 활공은 Space 또는 ↑ 버튼을 짧게 또는 길게 누른다. F나 목표 표식을 길게 눌러 길을 따라간다. B 또는 동전 표시로 새를 부른다. Tab은 지도, J는 여행 일지, Esc는 일시정지, R은 체크포인트 복귀다.
- 땅에 서서 **V** 또는 **Map → Journal → Skyship**으로 탑승한다. 공중에 있거나 구조·배달 중일 때는 이용할 수 없다. 처음에는 아직 마치지 않은 첫 활동이 선택된다. **←/→, A/D** 또는 화면 화살표로 이동하고 **Space**나 **Fly to**로 출발한다. 착륙 전까지 **Esc** 또는 **Cancel**로 원래 화면에 돌아갈 수 있다.
- 기본 목적지 여덟 곳은 거북 길, 망원경, 개구리 연못, Pip, 꽃여우, Sunny, 별 연, 성문이다. 일지 도장 네 개를 모으면 **Lantern Night**가 아홉 번째 목적지로 열린다. 착륙하면 Enter 또는 화면 버튼으로 활동을 시작한다. 두 새와 여우는 아직 끝내지 않은 동전이나 꽃봉오리 찾기로 이어진다. 비행 자체로는 아이템을 얻지 못하며 성문을 열려면 계속 수정 세 개가 필요하다.

### 실행 검증

- 변경 전 (`evidence/032/old-voyage.json`)과 같은 31차의 두 여행자 기록 (`evidence/031/turtle.json`)을 Chrome 158에 불러왔다. PC 1280×720 (`evidence/032/voyage.json`)과 터치 390×844 (`evidence/032/phone-voyage.json`)에서 빨간 망토로 여덟 곳, 파란 망토로 거북 길까지 총 아홉 목적지에 도착했다. 빨간 망토는 거북과 구름고래 2/5에서 시작해 개구리 합창 세 구절을 맞히고, Pip을 깨우고, 꽃 세 송이를 피우고, Pip의 동전 배달로 Sunny를 깨웠다. 동전은 6개에서 20개, 동료는 5/5가 됐다. 연으로 별 다섯 개를 모아 도장 4/4를 완성했다. 수정 0개에서 성문은 잠겨 있었고 축제에 가서 등불 하나를 띄웠다. 새로고침 후에도 동료와 도장이 유지됐다. 파란 망토는 수정 1개, 거북 길 1/4, 동료 0/5를 유지했고 빨간 망토 기록은 변하지 않았다.
- 터치 에뮬레이션 320×568 (`evidence/032/tiny-voyage.json`), 568×320 (`evidence/032/short-voyage.json`), 844×390 (`evidence/032/wide-voyage.json`)도 포함한 다섯 화면에서 목적지 순환, 비행 취소, 비행 중 새로고침, 연못·Pip·거북 길 도착, 여행자 전환을 검사했다. 일지와 갑판에서 화면별 9개씩 총 45개 요소의 경계와 겹침을 확인했다. 도움말과 일시정지 화면 (`evidence/032/manual.json`)은 12개 해상도에서 24건을 검사했다. 검사 중 화면 잘림·겹침이나 WebGL 오류는 발견하지 못했다.
- 실시간 Chrome 입력과 녹음 (`evidence/032/horn.json`)에서 출항 표시 2,140ms부터 개구리 연못의 상호작용 표시 6,535ms까지 4.395초가 걸렸다. 비행 시작과 착륙을 포함한 게임 Web Audio 출력을 16kHz 모노 16비트 WAV로 7.56초 녹음했다. 비교 화면과 반복 조작 검사는 프레임 시계를 60ms씩 진행했다.
- 로직 검사 89건 (`evidence/032/unit.json`)이 통과했다. 형식 8·9·10의 기존 체크포인트와 수집 기록을 확인하고 아홉 착륙 지점에서 수정 0개와 3개 조건을 각각 검사했다. 기본 여정 (`evidence/032/browser.json`)은 비행 5회, 수정 3개, 동전 8개로 완주 후 재시작했다. 두 여행자 (`evidence/032/trips.json`)와 터치 전환 (`evidence/032/phone-trips.json`), 거북 길 (`evidence/032/turtle.json`), 추락 구조 (`evidence/032/rescue.json`), 휘파람 (`evidence/032/flock.json`)과 터치 배달 (`evidence/032/phone-flock.json`), 동료 합류 (`evidence/032/explore.json`)와 터치 추적 (`evidence/032/phone-explore.json`)도 다시 검사했다.
- 재현 명령은 `node build.mjs`, `node --test test.mjs`, `node voyage.mjs`, `node bells.mjs --ship`, `node browser.mjs --brief`, `node release.mjs --brief`다. 터치 검사는 voyage.mjs에 `--phone`, `--tiny`, `--short`, `--wide`를 각각 붙인다.

### 공개 용량과 제한사항

실행 경로·파일 크기·SHA-256 검증 (`evidence/032/release.json`)에서 공개 파일 **6개 합계 260,528바이트**로 31차보다 9,007바이트 늘었다. 최대 파일은 **game.js 170,493바이트**다. game.css 46,837바이트, index.html 7,116바이트, lilita-one.woff2 10,672바이트, nunito.woff2 16,520바이트, fonts.txt 8,890바이트다. 처음 요청한 파일 5개는 251,638바이트다. HTML·CSS·JS의 로컬 gzip 크기에 글꼴을 더한 추정치는 117,913바이트로 3,577바이트 늘었다. 로컬 HTTP와 index.html 직접 실행에서 외부 요청 없이 첫 비행, 수정 1개·동전 3개 저장과 복원을 확인했다.

비행선은 자동 운항하며 비행 중의 위치는 저장하지 않는다. 도착 후 재실행하면 해당 섬의 일반 체크포인트에서 시작한다. 두 여행자의 기존 저장 키와 형식을 유지했다. 진행 기록은 같은 브라우저와 출처에서만 이어지며 저장소가 차단되면 현재 세션에만 남는다. WebGL 2가 필요하다. 실물 휴대폰·다른 브라우저·물리 스피커·Cloudflare 실전송량은 검증하지 않았다. 배포하지 않았다.

## 31차 · 아기 하늘거북의 집을 찾아서 · 2026-12-13 KST

[게임 실행](../../../public/games/03/index.html) · [첫 비행](progress/031.webp) · 점프 거리 조절 (`evidence/031/turtle-aim.png`) · 공중 도약 (`evidence/031/turtle-arc.png`) · [가족과 재회](evidence/031/turtle-garden.webp) · 세로 화면 (`evidence/031/phone-turtle-garden.png`) · [실시간 녹음](evidence/031/hops.wav) · [회차 기록](../../03/progress/turns.jsonl)

출발 섬 Windward Point의 왼쪽 사과나무 길을 확장했다. 같은 빨간 망토 기록에서 A를 0.84초, Q를 0.48초 누르고 0.30초 기다린 [변경 전](evidence/031/old-turtle-shore.webp)과 [변경 후](evidence/031/turtle-shore.webp)를 비교했다. 두 번 모두 동전이 1개에서 3개가 됐다. 전에는 그 자리에서 Enter를 눌러도 반응이 없었다. 이제 아기 하늘거북 Pebble이 난간 쪽으로 헤엄쳐 가고, 절벽 밖으로 알록달록한 거북 길이 나타난다. 네 번째 거북 등에는 꽃나무가 자라는 정원이 있다. 가족을 찾아 주면 다음 섬으로 날아갈 때 (`evidence/031/turtle-reward.png`) Pebble이 글라이더 위로 따라온다. 기존 수정 3개와 성문 완주 조건은 유지했다. [30차](progress/030.webp)와 [31차](progress/031.webp) 기본 비행은 각각 새로 촬영한 1280×720 PNG이며 같은 경로에서 바이트가 일치한다.

### 조작과 탐험

- WASD·방향키·터치 스틱으로 이동하고 드래그와 Q/E로 둘러본다. Space 또는 터치 ↑로 점프하고 길게 누르면 활공한다. 비행 중 A/D로 조향한다. F나 표식을 길게 눌러 자동 이동한다. B 또는 동전 수를 눌러 새를 부른다. Tab은 지도, J는 여행 일지, Esc는 일시정지, R은 체크포인트 복귀다.
- 출발 위치에서 왼쪽으로 걸어가 **Help Pebble**을 누르거나 Enter로 시작한다. 별도 경로를 추적하지 않는 상태에서 절벽을 향해 달리며 직접 첫 거북 등에 뛰어내려도 1/4로 시작한다. 길을 나설 때 떨어지면 평소처럼 구름고래가 구조한다.
- **Turtle Trail**에서 Space나 화면의 **Hold to aim**을 길게 누른다. 점선이 길어지며 다음 등껍질의 예상 위치를 가리킨다. 고리와 버튼이 금색이 되고 **Release!**가 나타날 때 손을 뗀다. 너무 멀리 조준했다면 누른 채로 기다려 거리를 줄일 수 있다. 빗나가면 글라이더가 원래 자리로 데려오며 추락 횟수는 늘지 않는다. 성공할 때마다 착지한 순서를 저장한다.
- Back이나 Esc로 섬에 돌아온다. 중단 후 재접속하면 마지막 체크포인트에서 시작하며, 사과나무 근처의 **Turtle Trail**을 선택하면 마지막으로 성공한 등껍질부터 이어진다. 완주 후 다시 도전해도 비행 동료 보상은 유지한다.

### 실행 검증

- 변경 전 기록 (`evidence/031/old-turtle.json`)과 같은 30차 실제 저장 두 개 (`evidence/030/rescue.json`)를 불러왔다. Chrome PC 1280×720 (`evidence/031/turtle.json`)과 터치 에뮬레이션 390×844 (`evidence/031/phone-turtle.json`), 320×568 (`evidence/031/tiny-turtle.json`), 844×390 (`evidence/031/wide-turtle.json`), 568×320 (`evidence/031/short-turtle.json`)에서 짧은 점프와 긴 점프 후 되돌아오기, 2/4에서 점프 중 새로고침, 4/4 완주와 재도전, 비행 보상 유지를 확인했다. 85개 시점에서 조작부와 안내 288건을 검사했다. 잘림·겹침·버튼 중앙 가림과 WebGL 오류는 없었다.
- 종 4개가 있는 빨간 망토 형식 9와 수정 1개가 있는 파란 망토 형식 8을 사용했다. 파란 망토는 실제 선택 화면에서 전환하고 달리다가 첫 등껍질로 뛰어 1/4을 얻었다. PC 키보드와 터치 스틱·점프 버튼으로 모두 성공했다. 이후 절벽에서 그냥 걸어 떨어져 구름고래가 구조했을 때 추락이 2회에서 3회로 늘고 1/4이 유지됐다. 파란 망토만 초기화한 다음 빨간 망토의 4/4와 종 네 개가 남는 것도 검사했다.
- 실시간 Chrome 158 플레이 (`evidence/031/hops.json`)는 프레임 시계를 제어하지 않고 진행했다. 첫 조준 안내가 나온 25ms부터 네 번 모두 처음 시도에 착지해 재회 문구가 나온 9,328ms까지 9.303초가 걸렸다. 네 착지음과 재회 선율을 게임의 Web Audio 출력에서 11.58초 동안 16kHz 모노 16비트 WAV로 녹음했다. 비교 화면 검사는 프레임 시계를 60ms 간격으로 진행했다.
- 로직 검사 84건 (`evidence/031/unit.json`)이 통과했다. 카메라 검사 (`evidence/031/turtle-framing.json`)는 화면 비율 10개, 움직임 시작 시점 8개, 네 구간, 네 가지 점프 거리, 82개 시점으로 104,960회 계산했다. 지나치게 긴 점프 중에는 화면이 진행 방향을 따라가고 정사각형 부근에서는 시야가 부드럽게 넓어지도록 고쳤다. 최종 표본에서 여행자와 아기 거북의 얼굴 중심이 지정한 여백을 벗어난 경우는 없었다. 이는 투영 좌표 검사이며 실기기 프레임률이나 전체 몸체의 가림 여부를 나타내지 않는다.
- 기본 완주 (`evidence/031/browser.json`)는 비행 5회·동전 8개·수정 3개로 성문을 통과하고 재시작했다. 두 여행자 (`evidence/031/trips.json`)와 터치 전환 (`evidence/031/phone-trips.json`), 새 동전 배달 (`evidence/031/flock.json`)과 터치 배달 (`evidence/031/phone-flock.json`), 구름고래 구조 (`evidence/031/rescue.json`), 두 새 합류 (`evidence/031/explore.json`)와 터치 추적 (`evidence/031/phone-explore.json`)도 다시 검증했다.
- 재현 명령은 `node build.mjs`, `node --test test.mjs`, `node turtle.mjs`, `node turtle-framing.mjs`, `node bells.mjs --turtle`, `node browser.mjs --brief`다. 터치 화면은 turtle.mjs에 `--phone`, `--tiny`, `--wide`, `--short`를 각각 붙인다.

### 공개 용량과 제한사항

공개 파일 **6개 합계 251,521바이트**로 30차보다 10,566바이트 늘었다. 최대 파일은 **game.js 162,888바이트**다. game.css 45,678바이트, index.html 6,873바이트, lilita-one.woff2 10,672바이트, nunito.woff2 16,520바이트, fonts.txt 8,890바이트다. 첫 요청 파일 5개는 242,631바이트다. HTML·CSS·JS를 로컬에서 gzip으로 압축하고 글꼴을 더한 추정치는 114,336바이트로 4,558바이트 늘었다. 외부 요청이 없었고 녹음과 원본 화면은 작업 폴더에만 보관했다.

두 여행자의 기존 저장 키와 형식 1~9 읽기를 유지했다. 거북 길에서 한 번 이상 착지한 여정만 형식 10으로 기록한다. **30차 이하의 게임으로 되돌리면 형식 10은 읽을 수 없다.** 아직 착지하지 않은 점프는 저장하지 않는다. WebGL 2가 필요하며 진행 기록은 같은 브라우저·출처에서만 공유된다. 저장이 차단되면 현 세션만 유지된다. 실물 휴대폰, 다른 브라우저, 물리 스피커와 Cloudflare 실전송량은 확인하지 않았다. 배포하지 않았다.

## 30차 · 휘파람과 새들의 동전 배달 · 2026-12-13 KST

[게임 실행](../../../public/games/03/index.html) · [첫 비행](progress/030.webp) · 동전을 운반하는 두 새 (`evidence/030/flock-delivery.png`) · [팔에 앉은 두 새](evidence/030/flock-perch.webp) · 세로 화면 (`evidence/030/phone-flock-perch.png`) · [휘파람과 답가 녹음](evidence/030/whistle.wav) · [회차 기록](../../03/progress/turns.jsonl)

29차까지 여행자를 따라다니던 Pip과 Sunny가 휘파람을 들으면 현재 섬에서 가까운 동전을 하나씩 찾아온다. 성 앞에서 같은 빨간 망토 기록을 열고 B를 누른 뒤 2.34초 시점의 [변경 전 19개](evidence/030/old-flock-greeting.webp)와 [변경 후 21개](evidence/030/flock-greeting.webp)를 비교했다. 서서 기다리면 여행자가 돌아서서 팔을 펴고 두 새가 위에 내려앉는다. 남은 동전이 없어도 인사를 나눌 수 있다. [29차 첫 비행](progress/029.webp)과 이번 첫 비행은 새를 만나기 전의 동일한 구도로 각각 새로 촬영한 1280×720 원본 PNG이며 바이트가 같다.

### 조작과 탐험

- WASD·방향키·터치 스틱으로 이동한다. 드래그 또는 Q/E로 둘러본다. Space나 터치 ↑를 눌러 점프하고 길게 눌러 활공한다. 비행 중에는 A/D로 조향한다. F나 화면 표식을 길게 눌러 목적지를 따라간다. Tab은 지도, J는 여행 일지, Esc는 일시정지, R은 체크포인트 복귀다.
- Blossom Grove에서 동전 7개를 모으면 Pip, Goldleaf Mill에서 7개를 모으면 Sunny가 합류한다. 어느 섬부터 가도 된다. C 또는 섬의 동전 찾기 버튼으로 남은 동전을 추적한다.
- 동료를 만난 뒤 땅에 서서 **B** 또는 화면 위 **동전 개수**를 누른다. 새가 한 마리면 한 개, 두 마리면 최대 두 개를 가져온다. 동전을 건네야 수량이 올라간다. 배달 도중 먼저 직접 주워도 한 번만 계산한다. 다시 부르면 남은 동전을 찾고, 다 모았으면 인사만 한다.

### 실행 검증

- 변경 전 Chrome 플레이 (`evidence/030/old-flock.json`)에서 얻은 형식 8 기록 두 개를 각각 빨간 망토와 파란 망토에 넣고 재생했다. PC 1280×720 (`evidence/030/flock.json`)과 터치 에뮬레이션 390×844 (`evidence/030/phone-flock.json`), 320×568 (`evidence/030/tiny-flock.json`), 844×390 (`evidence/030/wide-flock.json`), 568×320 (`evidence/030/short-flock.json`)에서 성의 동전이 19 → 21 → 23 → 24 → 24개로 바뀌었다. 파란 망토와 Pip (`evidence/030/flock-solo.png`)은 일시정지와 재개 후 11 → 12개가 됐다. 연속 호출, 배달 중 새로고침, 완료 후 재접속, 다른 여행자 기록 보존을 확인했다. 35개 시점에서 표시 요소 316건을 검사했고 잘림·겹침·버튼 중앙 가림과 WebGL 오류가 없었다.
- 실시간 Chrome 158 측정 (`evidence/030/whistle.json`)에서 출발 안내가 335ms, 동전 21개 표시가 2,651ms에 나타났다. 한 번의 배달에 2.316초가 걸렸다. 게임 Web Audio 출력을 16kHz 모노 16비트 WAV로 4.56초 녹음했다. 비교 화면은 프레임 시계를 60ms 간격으로 제어했다.
- 로직 검사 79건 (`evidence/030/unit.json`)을 통과했다. 저장 가능한 출발 위치에서 현재 섬의 동전 하나만 남긴 97개 경로를 각각 90Hz로 190회 표본 검사했다. 기둥과 풍차 등 장애물에 닿은 경로가 13개에서 양쪽으로 굽은 궤적을 적용한 뒤 0개로 줄었다. 두 동료 중 어느 쪽이 먼저 합류해도 마지막 동전으로 두 번째 새와 왕관을 한 번씩만 받았다. 섬을 떠나거나 구조되거나 R로 복귀하면 진행 중인 배달은 취소됐다.
- 키보드·마우스 탐험 (`evidence/030/explore.json`)과 터치 추적 (`evidence/030/phone-explore.json`)에서 두 새의 합류와 수정 3개 완주를 확인했다. 기본 경로 (`evidence/030/browser.json`)는 비행 5회·동전 8개로 성문을 통과하고 재시작했다. 두 여행자 PC (`evidence/030/trips.json`)와 터치 (`evidence/030/phone-trips.json`)에서 한 망토만 초기화하고 다른 기록을 복구했다. 구름고래 구조 (`evidence/030/rescue.json`)에서 형식 9의 종 4개와 형식 8의 동전 30개·고리 8개 기록도 검증했다.
- 재현 명령은 `node build.mjs`, `node --test test.mjs`, `node flock.mjs`, `node bells.mjs --flock`, `node browser.mjs --brief`, `node rescue.mjs --brief`, `node explore.mjs --brief`, `node trips.mjs --brief`다. 터치 조작은 flock.mjs에 `--phone`, `--tiny`, `--wide`, `--short`를 각각 붙인다. explore.mjs와 trips.mjs는 `--phone`으로도 실행했다.

### 공개 용량과 제한사항

공개 파일 **6개 합계 240,955바이트**로 29차보다 5,448바이트 늘었다. 최대 파일은 **game.js 152,531바이트**다. game.css 45,469바이트, index.html 6,873바이트, lilita-one.woff2 10,672바이트, nunito.woff2 16,520바이트, fonts.txt 8,890바이트다. 첫 요청 5개는 총 232,065바이트다. HTML·CSS·JS를 로컬에서 gzip으로 압축하고 글꼴을 더한 추정치는 109,778바이트다. 외부 요청은 없었다. 녹음과 캡처는 작업 폴더에만 보관했다.

기존 저장 형식과 두 망토의 키를 유지했다. 진행 중인 배달은 저장하지 않는다. WebGL 2가 필요하다. 기록은 브라우저와 출처별로 구분되며 저장이 차단되면 현재 세션에서만 지속된다. 장애물 회피는 고정 출발점 표본을 검사한 결과로, 이동 중 모든 위치와 방향을 포괄하지 않는다. 데스크톱 Chrome에서 검증했으며 실물 휴대폰, 다른 브라우저, 물리 스피커와 Cloudflare 실전송량은 확인하지 않았다. 배포하지 않았다.

## 29차 · 폭포 아래의 구름고래 구조와 공중 회전 · 2026-12-13 KST

[게임 실행](../../../public/games/03/index.html) · [첫 비행](progress/029.webp) · 구름고래 구조 (`evidence/029/rescue-lift.png`) · [공중 회전](evidence/029/rescue-spin.webp) · [실시간 녹음](evidence/029/swoop.wav) · [회차 기록](../../03/progress/turns.jsonl)

같은 파란 망토 기록에서 왼쪽으로 0.54초, 뒤로 0.72초 움직였다. 이전에는 [폭포 아래로 떨어지는 동안](evidence/029/old-rescue-catch.webp) 다음 섬과 이동 안내가 남았고, 다음 순간 체크포인트로 이동 (`evidence/029/old-rescue-return.png`)했다. 이제 같은 시점에 [아기 구름고래가 여행자를 받아](evidence/029/rescue-catch.webp) 섬 위로 올려 준다. 고래의 기울기에 맞춰 두 발을 안장에 두고, 공중으로 뛰어오른 뒤 날개를 펴고 착지한다. 구조 중에는 렌즈 앞에 끼어든 섬이 고래를 가리지 않도록 했다. [28차](progress/028.webp)와 [29차](progress/029.webp)의 첫 비행은 같은 입력으로 각각 새로 촬영한 1280×720 PNG로 바이트가 같다.

### 플레이 방법

- WASD·방향키·터치 스틱으로 이동한다. 드래그·Q/E로 둘러보고 Space 또는 터치 ↑로 점프한다. 길게 누르면 활공한다. 비행 중 A/D로 조향한다. F 또는 목적지 표식을 길게 눌러 안내를 따른다. Tab은 지도, J는 여행 일지, Esc는 일시정지, R은 체크포인트 복귀다.
- 활공 한계 아래로 떨어지면 자동으로 구조된다. 고래에 올라 **Sky spin**이 보일 때 Space 또는 터치 ↑를 한 번 누르면 무지개 궤적을 그리며 회전한다. 아무것도 누르지 않아도 마지막 체크포인트에 착지한다. 어느 쪽이든 추락 횟수는 한 번만 올라간다. 구조 중에는 방향을 직접 조종하지 않는다.
- 망원경을 아직 보지 않았고 다른 경로를 추적하지 않는다면 착지 후 최대 6초간 Find the calf (`evidence/029/rescue-offer.png`)가 나타난다. 주변 놀이·성문이 우선한다. Enter나 화면 버튼으로 선택하고 F 또는 표식을 길게 눌러 출발 섬 망원경으로 간다. 이동하면 제안이 사라진다. 나중에도 J → 1로 같은 길을 찾을 수 있다. 구조 자체로 일지나 종 진행도가 오르지 않는다.

### 실행 검증과 호환성

- 수정 전 Chrome 플레이 (`evidence/029/old-rescue.json`)와 1280×720 키보드 (`evidence/029/rescue.json`), 터치 에뮬레이션 390×844 (`evidence/029/phone-rescue.json`), 320×568 (`evidence/029/tiny-rescue.json`), 844×390 (`evidence/029/wide-rescue.json`), 568×320 (`evidence/029/short-rescue.json`)를 비교했다. 실제 28차의 빨간 망토 저장 형식 9와 파란 망토 형식 8을 함께 불러왔다. 다섯 화면에서 회전·일시정지·지도·자동 복귀·새로고침·구조 중 재접속을 확인했다. 파란 망토로 구조 제안을 선택해 망원경까지 갔다. 빨간 망토의 종 4개는 유지됐다. 화면 42개 시점, 표시 요소 392건에서 잘림·겹침·버튼 중앙 입력 실패와 WebGL 오류가 없었다.
- 두 새와 함께 성 옆에서 구조 (`evidence/029/phone-rescue-birds.png`)된 경우 PC에서 R로 즉시 복귀하고 세로 터치에서는 자동 착지했다. 동전 30개·고리 8개·수정 3개와 두 새가 남았다. PC (`evidence/029/trips.json`)와 터치 (`evidence/029/phone-trips.json`)에서 한 망토만 초기화하고 다른 기록을 복구했다. 종 네 개 (`evidence/029/sound-tour.json`)와 기본 완주 (`evidence/029/browser.json`)도 다시 확인했다. 기본 경로는 비행 5회·수정 3개·동전 8개로 성문 통과 후 재시작했다.
- 로직 검사 72건 (`evidence/029/unit.json`)이 통과했다. 출발점과 도착점 총 17곳 × 방향 90개 × 거리 3단계로 4,590개 복귀 경로를 계산했다. 최초 검사에서 253개가 이웃 섬 지면 아래에서 올라왔고 11개가 장애물과 겹쳤다. 먼저 섬 사이로 이동하고 경로 높이를 128등분해 계산하도록 수정한 뒤 같은 표본에서 두 문제가 모두 0건이었다. 이 수치는 게임 로직 표본 검사다.
- Chrome 158 실시간 키보드 플레이 (`evidence/029/swoop.json`)에서 출발 섬 뒤로 걸어 떨어지고 회전했다. 구조 안내가 나온 시점부터 착지 안내까지 2.533초였다. 5.58초간 게임 Web Audio 출력을 16 kHz 모노 WAV로 녹음했다. 화면 비교 검사는 프레임 시계만 제어했다. 재현 명령은 `node build.mjs`, `node --test test.mjs`, `node browser.mjs --brief`, `node rescue.mjs`, `node bells.mjs --rescue`다. 터치 검사는 rescue.mjs에 `--phone`, `--tiny`, `--wide`, `--short`를 각각 붙인다.

### 공개 용량과 제한사항

공개 파일 **6개 합계 235,507바이트**다. 가장 큰 **game.js는 147,689바이트**다. game.css 44,891바이트, index.html 6,845바이트, lilita-one.woff2 10,672바이트, nunito.woff2 16,520바이트, fonts.txt 8,890바이트다. 초기 요청 파일 5개는 226,617바이트이며 HTML·CSS·JS를 로컬에서 gzip으로 압축하고 글꼴을 더한 추정치는 107,536바이트다. 28차보다 2,027바이트 늘었다. 녹음과 화면은 작업 폴더에만 보관했다.

저장 형식을 변경하지 않았다. 구조 도중 새로고침하면 마지막 안전 지점에서 재개한다. WebGL 2와 동일 브라우저·출처의 저장 공간이 필요하며 저장이 차단되면 현 세션만 유지된다. 실제 휴대폰, 다른 브라우저, 물리 스피커, Cloudflare 실전송량은 확인하지 않았다. 배포하지 않았다.

## 28차 · 아기 구름고래와 네 섬의 종 · 2026-12-13 KST

[게임 실행](../../../public/games/03/index.html) · [기존 첫 비행](progress/027.webp) · [28차 첫 비행](progress/028.webp) · [구름고래 탑승](evidence/028/tour-friend.webp) · [브라우저 재생 녹음](evidence/028/bells.wav) · [회차 기록](../../03/progress/turns.jsonl)

첫 비행에서 바람 고리 반대편으로 아기 구름고래가 솟아오른다. 기존 망원경 (`evidence/028/old-tour-reply.png`)에서는 아기 고래를 반복해서 불렀다. 이제 등에 올라탄 뒤 (`evidence/028/tour-reply.png`) 풍차, 성, 벚꽃 숲, 출발 섬을 돌며 각기 다른 음의 종을 울릴 수 있다. 네 종을 모두 울리면 다른 섬으로 날아갈 때도 (`evidence/028/tour-together.png`) 고래가 동행한다. 새로 보이는 성 북쪽에 창과 문장을 넣고 고래의 등과 안장, 여행자의 발 위치와 목도리 움직임을 맞췄다.

### 플레이 방법

1. J → 1로 Cloudwhales를 선택하고 F를 길게 눌러 Windward Point의 망원경으로 이동한다. 터치에서는 지도 → Journal → Cloudwhales를 선택하고 목적지 표식을 누르고 있는다.
2. Enter 또는 Use telescope를 누른다. Space나 화면 버튼으로 Call the calf를 선택하고, 아기 고래가 응답하면 **Ride the calf**를 누른다.
3. Jump now! (`evidence/028/short-tour-approach.png`)가 표시될 때 Space를 누르거나 하늘을 탭해 점프 (`evidence/028/tour-leap.png`)한다. 한 바퀴는 게임 시간 18초이고 놓친 종은 다음 바퀴에 다시 만날 수 있다. Esc 또는 Back으로 돌아간다. 일부만 울렸다면 지도에서 Cloudwhales → Resume ride로 아직 울리지 않은 종부터 이어간다.
4. 일반 탐험은 WASD·방향키·왼쪽 스틱으로 이동하고 드래그·Q/E로 시점을 돌린다. Space·↑로 점프하고 길게 누르면 활공한다. 비행 중 A/D로 조향한다. Tab은 지도, C는 동전 추적, R은 체크포인트 복귀, M은 음소거, Esc·P는 일시정지다. 고래 탑승과 종은 선택 과제로 수정 세 개를 모아 성문에 도착하는 완주 조건이나 등불 축제 초대 조건을 바꾸지 않는다.

### 실행 검증과 호환성

- 어제 빌드에서 빨간 망토로 망원경을 방문하고 파란 망토로 첫 수정을 얻어 두 여행자의 저장 형식 8 기록 (`evidence/028/old-tour.json`)을 만들었다. 그 값을 독립된 Chrome 158 테스트 세션마다 복원했다. 종을 울리기 전에는 형식 8을 유지하며, 첫 종부터 선택한 여정에만 네 종의 진행을 담은 정수 한 개를 추가해 형식 9로 저장한다. 형식 1~8을 계속 읽을 수 있다. 어제 빌드는 형식 9를 읽을 수 없다.
- PC 1280×720 (`evidence/028/tour.json`)은 빨간 망토로, 터치 에뮬레이션 390×844 (`evidence/028/phone-tour.json`), 320×568 (`evidence/028/tiny-tour.json`), 844×390 (`evidence/028/wide-tour.json`), 568×320 (`evidence/028/short-tour.json`)은 파란 망토로 플레이했다. 첫 종을 울리고 두 번째 종을 놓친 뒤 새로고침했다. 다섯 경우 모두 Crownspire부터 이어서 네 종을 모두 울렸다. 다시 타기, 저장 복원, 고래와 재비행 (`evidence/028/phone-tour-together.png`), 선택한 여정만 초기화하기를 검사했다. 다른 망토의 기록은 그대로였다. 55개 시점의 조작부 겹침·잘림·중앙 입력 및 WebGL 오류 검사에서 문제가 없었다.
- 실시간 플레이 (`evidence/028/bells.json`)에서 기본 브라우저 프레임으로 고래 호출부터 네 번째 종까지 조작했다. 게임의 Web Audio 출력을 21.54초간 녹음했다. [16 kHz 모노 WAV](evidence/028/bells.wav)에서 523.25, 659.26, 784, 1046.5 Hz의 종 기본음을 확인했다. 녹음과 이미지는 공개 파일에 포함하지 않았다.
- 기본 경로 (`evidence/028/browser.json`)에서 비행 5회, 수정 3개, 동전 8개로 완주 후 재시작했다. PC (`evidence/028/trips.json`)와 터치 (`evidence/028/phone-trips.json`)의 두 망토 저장·초기화와 로직 68건 (`evidence/028/unit.json`)이 통과했다. 고정 구도는 1280×720 원본이다. 이번에는 아기 고래가 오른쪽에 보인다.
- 이 폴더에서 `node build.mjs`, `node --test test.mjs`, `node browser.mjs --brief`, `node tour.mjs`, `node bells.mjs`로 검사한다. `tour.mjs`에 `--phone`, `--tiny`, `--wide`, `--short`를 각각 붙여 화면을 바꾼다. 비교 검사에서는 프레임 시간만 제어하고 키 입력과 터치 이벤트를 보냈다. 이전 회차의 보관용 결과와 화면은 유지했다.

### 공개 용량과 제한사항

공개 파일 **6개 합계 230,913바이트**다. 최대 단일 파일은 **game.js 143,095바이트**다. game.css 44,891바이트, index.html 6,845바이트, lilita-one.woff2 10,672바이트, nunito.woff2 16,520바이트, fonts.txt 8,890바이트다. 플레이 중 요청한 로컬 파일 5개는 222,023바이트이고 HTML·CSS·JS에 로컬 gzip 적용 후 글꼴을 합한 추정치는 105,509바이트로 27차보다 2,689바이트 늘었다.

고래는 고정된 항로로 날며 플레이어는 점프 시점을 조작한다. WebGL 2가 필요하다. 저장은 동일 브라우저·출처에 한정되며 저장 차단 시 새로고침하면 진행이 사라진다. 실물 휴대폰, 다른 브라우저, 물리 스피커와 Cloudflare 전송량은 확인하지 않았다. 배포하지 않았다.

## 27차 · 최종 공개 빌드 · 2026-12-12 KST

[Skybound 실행](../../../public/games/03/index.html) · [첫 비행 원본](progress/027.webp) · [작은 화면의 일시정지](evidence/027/manual-568-pause.webp) · 성문 완주 (`evidence/027/victory.png`) · [27회 진행 기록](../../03/progress/turns.jsonl)

**Skybound**는 복셀로 만든 다섯 부유섬에서 여행자가 하늘 수정 세 개를 찾아 Crownspire의 성문을 여는 3D 게임이다. 동전 30개, 바람 고리 8개, 네 가지 섬 탐험과 등불 축제는 선택할 수 있다. 화면과 안내는 영어로 구성했다. 이 절은 최종 빌드 기준이며 아래에는 당시 빌드별 기록을 보존했다.

### 마지막 개선

기존 568×320 일시정지 (`evidence/027/old-manual-568-pause.png`)에서 창이 세로로 26픽셀 넘쳤고 480×320 (`evidence/027/old-manual-480-pause.png`)에서는 Title Screen 버튼의 중앙을 누를 수 없었다. 도움말과 일시정지에 발판, 고리, 수정 그림을 넣고 각 목표를 한 줄씩 구분했다. 높이가 낮은 가로 화면은 목표와 조작표를 좌우로 나눴다. 터치 조작표에 목적지 따라가기와 여행 일지 경로를 추가했다.

- 기존 검사 (`evidence/027/old-manual.json`)에서 24개 장면 중 5개가 화면을 넘겼다. 최종 검사 (`evidence/027/manual.json`)에서 화면 크기 12종의 도움말과 일시정지 총 24개 장면이 스크롤 없이 표시됐다. 버튼 중앙 입력과 재개를 확인했다. 480×320 (`evidence/027/manual-480-pause.png`) · 320×568 (`evidence/027/manual-320-pause.png`) · 390×844 (`evidence/027/manual-390-guide.png`) · PC (`evidence/027/manual-1280-guide.png`)
- 공개 파일은 23시 44분에 빌드를 마쳤다. 이후에는 검증 도구와 기록만 정리했다. [26차](progress/026.webp)와 [27차](progress/027.webp) 비행은 1280×720에서 같은 입력과 프레임으로 각각 촬영해 PNG가 바이트 단위로 같다. 변경 장면은 [새 일시정지 창](evidence/027/manual-568-pause.webp)에서 확인할 수 있다.

### 시작과 조작

제목 화면 (`evidence/027/release-http-title.png`)에서 Play 또는 Enter를 누른다. 출발 지점 (`evidence/027/takeoff-start.png`)에서 F 또는 Hold to fly를 길게 누르면 가운데 발판을 향해 걷다가 이륙한다. 처음 비행할 때 왼쪽으로 조향 (`evidence/027/takeoff-ring.png`)하면 고리를 통과할 수 있다. 착륙 후 (`evidence/027/phone-takeoff-land.png`) 점프해 Azure 수정을 얻는다. 다른 두 섬의 수정도 모아 성문으로 들어간다.

| 동작 | 키보드·마우스 | 터치 |
| --- | --- | --- |
| 이동과 비행 조향 | WASD 또는 방향키, 비행 중 A/D | 왼쪽 스틱 |
| 시점 회전 | 드래그 또는 Q/E | 하늘 드래그 |
| 목표 바라보기와 길 따라가기 | F를 짧게 또는 길게 누르기 | 목적지 표식을 짧게 또는 길게 누르기 |
| 점프와 활공 | Space를 짧게 또는 길게 누르기 | ↑를 짧게 또는 길게 누르기 |
| 지도와 여행 일지 | Tab과 J | 지도 버튼과 Journal |
| 일시정지와 소리 | Esc 또는 P, 음소거 M | 상단의 일시정지와 스피커 버튼 |

C는 동전 추적, R은 체크포인트 복귀다. 여행 일지에서 1~4로 탐험을 고른다. 네 항목을 채우면 5번 등불 축제가 열린다. 완주 후 Keep Exploring으로 현재 여정을 계속한다. **Travelers**에서 1과 2 또는 망토 초상화 (`evidence/027/trips-both.png`)로 두 여정을 전환한다. Continue는 마지막 체크포인트에서 이어간다. Start Over에서 Erase & Restart (`evidence/027/trips-blue-confirm.png`)를 눌러야 선택한 여정만 초기화된다. 기본 선택은 Cancel이다.

### 최종 검증

- **실시간 실행** · Chrome 158에서 로컬 HTTP의 `/games/03/`와 `index.html` 직접 열기를 각각 실행했다. 실시간 검사 (`evidence/027/release.json`)는 브라우저의 기본 프레임 시간을 유지했다. 두 방식 모두 도움말에서 시작해 첫 비행과 점프를 마치고 저장 안내 (`evidence/027/release-http-saved.png`)를 확인했다. 새로고침 후 HTTP (`evidence/027/release-http-restored.png`)와 직접 열기 (`evidence/027/release-file-restored.png`)에서 각각 Sunwell Ruins, 수정 1개와 동전 3개를 복원했다. 외부 요청, 로드 실패, 페이지·콘솔 오류와 측정한 WebGL 오류가 없었다.
- **비행과 완주** · 기본 경로 (`evidence/027/browser.json`)에서 5회 비행하고 수정 3개와 동전 8개로 성문을 열었다. 재시작 후 낙하 복귀 (`evidence/027/return.png`) 시 동전 4개가 유지됐고 수정이 1개일 때 (`evidence/027/locked.png`)는 성문이 잠겨 있었다. PC (`evidence/027/finale.json`)와 터치 화면 (`evidence/027/phone-finale.json`)에서 연속 세 번 완주해 동전 30개와 고리 8개, 왕관과 날개 보상을 확인했다.
- **첫 조작과 화면** · PC (`evidence/027/takeoff.json`)와 터치 에뮬레이션 390×844 (`evidence/027/phone-takeoff.json`), 320×568 (`evidence/027/tiny-takeoff.json`), 844×390 (`evidence/027/wide-takeoff.json`), 568×320 (`evidence/027/short-takeoff.json`)에서 조향과 안내 이동 10회 모두 첫 수정을 저장했다. 90개 시점의 화면 요소 551건은 겹치거나 잘리지 않았다. 첫 비행 PC (`evidence/027/vista.json`)·세로 (`evidence/027/phone-vista.json`)·가로 (`evidence/027/wide-vista.json`) 각 23개 표본에서 성 지붕과 상단 안내 간 최소 간격은 각각 18·25·21픽셀이었다. 기존 검사에서 터치 화면에 숨겨진 키보드 문구의 좌표를 읽던 오류를 발견해 표시된 이륙 버튼 (`evidence/027/phone-vista-11.png`)까지 측정하도록 검사 코드를 고친 뒤 다시 실행했다.
- **저장과 탐험** · 다섯 화면에서 저장 전환과 개별 초기화 (`evidence/027/trips.json`)를 확인했다. 파란 망토를 초기화해도 빨간 망토 (`evidence/027/trips-protected.png`)의 동전 30개와 고리 8개가 유지됐다. 새 탭에서 복원 (`evidence/027/atlas.json`)과 저장 차단 (`evidence/027/phone-resume.json`)도 검사했다. 망원경 (`evidence/027/watch.json`), 개구리 합창 (`evidence/027/phone-chorus.json`), 벚꽃 여우 (`evidence/027/resume-bloom.json`), 별 연 (`evidence/027/phone-kite.json`)을 완료했다. 빨간 망토 (`evidence/027/night-lights.png`)와 파란 망토 (`evidence/027/blue-night-lights.png`)로 PC와 터치 화면에서 등불 16개씩을 띄웠다.
- **재현** · 개발 원본은 src (`src`) 아래에 있다. 이 폴더에서 Node.js와 Chrome을 사용해 `npm ci`, `node build.mjs`, `node --test test.mjs`(64건 통과 (`evidence/027/unit.json`)), `node release.mjs`, `node browser.mjs`, `node manual.mjs`로 주요 검사를 재현할 수 있다. `release.mjs` 외의 경로 비교 검사는 주로 프레임 시간을 제어하고 브라우저에 키·포인터·터치 입력을 보냈다. 검사 출력은 `.cache/evidence/`에 남고 보관한 증빙 (`evidence/027`)은 유지된다.

### 공개 용량과 한계

| 공개 파일 | 바이트 |
| --- | ---: |
| game.js | 137,366 |
| game.css | 44,587 |
| nunito.woff2 | 16,520 |
| lilita-one.woff2 | 10,672 |
| fonts.txt | 8,890 |
| index.html | 6,845 |
| **6개 합계** | **224,880** |

최대 단일 파일은 **game.js 137,366바이트**다. 새 브라우저에서 제목 화면까지 로컬 파일 4개 199,470바이트, 도움말·플레이에서 Nunito까지 총 5개 215,990바이트를 요청했다. 로컬 gzip으로 HTML·CSS·JS를 압축하고 WOFF2를 합한 추정치는 **102,820바이트**로 26차보다 386바이트 늘었다. 파일별 SHA-256과 요청 목록 (`evidence/027/release.json`)을 확인했다. 두 글꼴은 Fontsource의 로컬 라틴 파일이며 [OFL 고지](../../../public/games/03/fonts.txt)를 동봉했다. 공개 폴더만으로 실행 가능하다. 배포와 Cloudflare 실전송량 측정은 하지 않았다.

WebGL 2가 필요하다. 발판 비행은 정해진 항로에서 좌우 조향이 가능하다. 저장은 같은 브라우저와 출처에 한정되며 저장 차단 시 새로고침하면 진행이 사라진다. 기기 간 동기화와 여러 탭의 동시 저장 병합은 지원하지 않는다. 실물 모바일 기기, Safari·Firefox, 실기기 프레임률 및 스피커 출력은 미검증이다. 합본 인덱스와 공통 자산은 변경하지 않았다.

## 26차 · Windward Point의 첫 이륙 · 2026-12-12 KST

[게임 실행](../../../public/games/03/index.html) · 기존 출발 (`evidence/026/old-takeoff-start.png`) · [새 출발](evidence/026/takeoff-start.webp) · [25차 파란 망토 비행](progress/025.webp) · [26차 빨간 망토 비행](progress/026.webp) · [회차 기록](../../03/progress/turns.jsonl)

이전 출발 장면 (`evidence/026/old-takeoff-start.png`)에서는 양옆 나무가 섬을 가리고 목적지 이름이 첫 발판을 가렸다. 시점을 올리고 앞쪽 나무와 충돌 범위를 함께 줄여 벚꽃 섬, 성, 풍차, 폭포와 망원경을 한눈에 볼 수 있게 했다. 첫 발판에는 바람에 움직이는 붉은 깃발 두 개를 달았다. 동전과 겹치던 길 안내 불빛은 길 양쪽 (`evidence/026/takeoff-walk-11.png`)으로 옮겼다. 발판에 가까워지거나 다른 방향을 보면 기존 이동 시점으로 자연스럽게 돌아간다.

### 첫 비행과 조작

- 시작하자마자 아래쪽 **Hold F to fly**가 보인다. F를 길게 누르거나 터치 화면 (`evidence/026/phone-takeoff-start.png`)에서 **Hold to fly**를 누르고 있으면 Sunwell Ruins로 향하는 발판까지 걸어간다. Keep holding과 진행 표시 (`evidence/026/phone-takeoff-follow.png`)가 나타나며 출발 전에 손을 떼면 멈출 수 있다. 320×568 (`evidence/026/tiny-takeoff-start.png`)과 568×320 (`evidence/026/short-takeoff-start.png`)에서도 조작부 사이에 배치했다.
- 직접 이동할 때는 WASD·방향키·왼쪽 스틱으로 걸어 파란 발판에 올라간다. 비행 중 A/D 또는 스틱으로 방향을 조절한다. 첫 고리는 왼쪽 (`evidence/026/takeoff-ring.png`)에 있다. 착륙 (`evidence/026/tiny-takeoff-land.png`) 후 Space·터치 ↑로 첫 수정 (`evidence/026/takeoff-gem.png`)을 얻는다. 점프를 길게 누르면 활공한다.
- 드래그·Q/E로 시점을 돌린다. F 또는 목적지 표식을 짧게 누르면 목표를 바라본다. Tab은 지도, J는 여행 일지, C는 동전 추적, R은 복귀, M은 음소거, Esc·P는 일시정지다. 수정 3개로 성문을 열면 완주한다. **Keep Exploring**으로 계속 탐험할 수 있다.
- **Travelers**에서 빨간 망토와 파란 망토 (`evidence/026/trips-both.png`)를 선택한다. 1·2 키 또는 초상화를 사용한다. **Start Over** 뒤 **Erase & Restart**를 누르면 해당 여정만 지워진다. **Cancel**이 기본 선택이다.

### 브라우저 검증

- Chrome 158의 PC 1280×720 (`evidence/026/takeoff.json`)과 터치 에뮬레이션 390×844 (`evidence/026/phone-takeoff.json`), 320×568 (`evidence/026/tiny-takeoff.json`), 844×390 (`evidence/026/wide-takeoff.json`), 568×320 (`evidence/026/short-takeoff.json`)에서 직접 조종과 안내 이동을 각각 실행했다. 첫 플레이 프레임의 문구, 짧은 입력, 길게 누르기, 중간 해제와 재입력을 확인했다. 10회 모두 동전 3개를 얻어 착륙하고 Azure 수정을 저장했다. 직접 조종 5회는 첫 고리를 통과했고, 조향을 생략한 5회는 고리 수가 0이었다. WebGL 오류는 없었다.
- 90개 시점의 표시 요소 551건에서 겹침·잘림을 검사하고, 목적지와 터치 조작부가 보일 때 중앙 입력을 가리는 요소가 없는지 확인했다. 성 지붕과 상단 안내 사이 (`evidence/026/vista.json`)의 간격은 1280×720의 23개 표본에서 최소 18픽셀이었다.
- 기본 경로 (`evidence/026/browser.json`)에서 비행 5회, 수정 3개, 동전 8개로 완주 후 재시작했다. 옆길로 가서 낙하한 뒤 동전 4개가 남았다. 발판 (`evidence/026/short-passage.json`), 착지와 점프 (`evidence/026/phone-approach.json`), 비행 중 조향 (`evidence/026/wing-check.json`), 고리 8개 (`evidence/026/pins.json`), 잠긴 성문 (`evidence/026/phone-seals.json`), 열린 성문 (`evidence/026/threshold.json`), 연속 완주 (`evidence/026/phone-finale.json`)를 다시 확인했다.
- PC (`evidence/026/trips.json`)와 세로 (`evidence/026/phone-trips.json`)·작은 세로 (`evidence/026/tiny-trips.json`)·가로 (`evidence/026/wide-trips.json`)·작은 가로 (`evidence/026/short-trips.json`)에서 두 여정을 전환하고 새로고침과 초기화 취소를 확인했다. 파란 망토만 초기화한 뒤 빨간 망토의 동전 30개와 고리 8개가 유지됐다. 저장 차단 시 동작 (`evidence/026/phone-resume.json`), 망원경 (`evidence/026/watch.json`), 동행하는 새 (`evidence/026/explore.json`), 여행 일지 (`evidence/026/phone-journal.json`), 빨간 망토 (`evidence/026/night.json`)와 파란 망토 (`evidence/026/blue-phone-night.json`)의 등불 축제 (`evidence/026/blue-night-lights.png`)도 확인했다. 보관한 브라우저 검사에서 페이지·콘솔 오류가 없었다.
- 이 폴더에서 `node build.mjs`, `node --test test.mjs`(64건 통과), `node browser.mjs`, `node takeoff.mjs`, `node trips.mjs`로 재현한다. 마지막 두 검사는 `--phone`, `--tiny`, `--wide`, `--short`를 각각 붙여 화면을 바꾼다. 브라우저의 프레임 시간을 제어하고 첫 비행에서 실제 키 입력과 터치 이벤트를 보냈다. 고정 구도는 1280×720 원본 PNG로 새로 촬영했다. 이번 수정은 주로 출발 지점에 적용돼 공중에서 본 같은 빨간 망토의 [24차](progress/024.webp)와 [26차](progress/026.webp) PNG 바이트가 같다.

### 공개 용량과 제한사항

공개 파일 **6개 합계 223,280바이트**, 최대 단일 파일은 **game.js 137,220바이트**다. game.css 43,133바이트, index.html 6,845바이트, lilita-one.woff2 10,672바이트, nunito.woff2 16,520바이트, fonts.txt 8,890바이트다. 초기 요청은 로컬 5건으로 합계 214,390바이트다. HTML·CSS·JS에 로컬 gzip을 적용하고 글꼴을 합산한 추정치는 102,434바이트로 25차보다 908바이트 늘었다. 배포하거나 실제 전송량을 측정하지 않았다.

WebGL 2가 필요하다. 두 여정은 같은 브라우저와 출처에 저장한다. 저장이 차단되면 새로고침할 때 진행이 사라진다. 기기 간 동기화와 같은 여정의 여러 탭 동시 편집 병합은 지원하지 않는다. 실물 휴대폰, 다른 브라우저, 실기기 프레임률과 스피커 출력은 미검증이다.

## 25차 · 빨간 망토와 파란 망토의 두 여정 · 2026-12-12 KST

[게임 실행](../../../public/games/03/index.html) · [24차 첫 비행](progress/024.webp) · [25차 파란 망토 첫 비행](progress/025.webp) · 25차 빨간 망토 첫 비행 (`evidence/025/flight.png`) · [두 여행자](evidence/025/trips-both.webp) · [회차 기록](../../03/progress/turns.jsonl)

기존 완주 화면 (`evidence/025/old-trips-win.png`)에서 Play Again을 한 번 누르면 동전과 수정이 사라졌고 (`evidence/025/old-trips-again.png`) 새로고침해도 복구되지 않았다 (`evidence/025/old-trips-lost.png`). 두 여행자가 각자의 진행을 저장하도록 바꿨다. 기존 기록은 원래 저장 위치에 그대로 두고 빨간 망토에 연결했다.

- 시작 화면 (`evidence/025/trips-title.png`)이나 완주 화면 (`evidence/025/trips-win.png`)의 **Travelers**를 누른다. **1**은 Red Cape, **2**는 Blue Cape다. 초상화를 눌러도 된다. 빈 자리의 **New Journey**로 출발하면 다른 망토의 여정은 유지된다. **Continue**는 해당 망토의 마지막 체크포인트에서 이어간다. 완주 후 **Keep Exploring** 또는 기본 선택인 Enter로 같은 여정을 계속할 수 있다.
- [선택 화면](evidence/025/trips-both.webp)은 각 여정의 현재 섬과 수정, 동전, 바람 고리, 여행 일지 수를 보여 준다. 획득한 왕관·날개와 동행하는 새도 실제 3D 캐릭터에 반영된다. 세로 화면 (`evidence/025/phone-trips-both.png`) · 가로 화면 (`evidence/025/short-trips-both.png`)
- 진행한 여정을 처음부터 다시 하려면 그 망토 아래 **Start Over**를 누른다. 대상과 수집 기록 (`evidence/025/trips-blue-confirm.png`)을 확인한 뒤 **Erase & Restart**를 눌러야 해당 여정만 초기화된다. 확인창에서는 **Cancel**이 기본 선택이다. Esc나 바로 Enter를 누르면 선택 화면으로 돌아간다. 320×568 확인창 (`evidence/025/tiny-trips-confirm.png`)

### 플레이 검증

- Chrome 158에서 1280×720 (`evidence/025/trips.json`), 터치 에뮬레이션 390×844 (`evidence/025/phone-trips.json`), 320×568 (`evidence/025/tiny-trips.json`), 844×390 (`evidence/025/wide-trips.json`), 568×320 (`evidence/025/short-trips.json`)으로 각각 기존 재시작 문제 (`evidence/025/old-trips.json`)를 재현했다. 변경 후 같은 경로로 빨간 망토를 세 번 완주하고 동전 30개, 수정 3개, 고리 8개를 모았다. 선택창 진입 및 초기화 취소 후 저장 데이터가 그대로였다.
- 다섯 화면에서 파란 망토로 새 출발 (`evidence/025/phone-trips-blue-flight.png`)한 뒤 동전 11개와 수정 2개를 모아 새로고침했다. Blossom Grove (`evidence/025/trips-blue-title.png`)에서 이어가고, 빨간 망토 지도 (`evidence/025/trips-red-map.png`)에서 수집 기록을 확인했다. 파란 망토만 초기화하고 새로고침한 후 남아 있는 빨간 망토 (`evidence/025/trips-protected.png`)의 저장 데이터와 동전 30개를 확인했다. WebGL 오류는 0이었다.
- 화면 크기 18종, 53개 시점의 버튼 220개에서 중앙 입력, 겹침, 잘림 검사를 통과했다. 시작 버튼에 여행자가 가려진 화면 (`evidence/025/first-short-trips-title.png`)과 발판이 테두리를 넘은 화면 (`evidence/025/first-tiny-trips-again.png`)을 확인하고 가로 화면 구도 (`evidence/025/short-trips-title.png`), 동행하는 새의 위치 (`evidence/025/short-trips-red-title.png`), 세로 화면 발판 (`evidence/025/tiny-trips-again.png`)을 수정했다.
- 빨간 망토는 다섯 화면, 파란 망토는 PC (`evidence/025/blue-night.json`)와 터치 (`evidence/025/blue-phone-night.json`)에서 네 가지 탐험을 마치고 축제 (`evidence/025/blue-night-lights.png`)에 도착해 등불을 16개씩 띄웠다. 여행 일지 완료 표시는 빨간 망토 (`evidence/025/night-travelers.png`)와 파란 망토 (`evidence/025/blue-phone-night-travelers.png`)에 각각 따로 남았다.
- 로직 64건이 통과했다. 저장 형식 1~8의 각 예시에서 파란 망토로 저장한 뒤 빨간 망토의 원래 문자열이 유지됐다. 두 방향의 초기화, 축제 경로 복원, 손상된 두 번째 기록과 저장 차단 시 메모리 분리도 검사했다.
- 기본 완주·재시작·낙하 (`evidence/025/browser.json`), 새 탭 복원 (`evidence/025/atlas.json`), 저장 차단 (`evidence/025/phone-resume.json`), 지도와 일지 (`evidence/025/phone-journal.json`), 망원경 (`evidence/025/watch.json`), 합창 (`evidence/025/phone-chorus.json`), 여우 (`evidence/025/resume-phone-bloom.json`), 연 (`evidence/025/kite.json`), 동행하는 새 (`evidence/025/explore.json`), 발판 (`evidence/025/passage.json`), 고리 (`evidence/025/phone-pins.json`), 활공 (`evidence/025/wing-check.json`), 잠긴 성문 (`evidence/025/phone-seals.json`), 열린 성문 (`evidence/025/threshold.json`), 연속 완주 (`evidence/025/phone-finale.json`)를 다시 확인했다. 보관한 검사에서 페이지·콘솔 오류가 없었다.

이 폴더에서 `node build.mjs`, `node --test test.mjs`, `node browser.mjs`, `node trips.mjs`, `node journal.mjs --night --blue`로 재현한다. 여행자 검사는 `--phone`, `--tiny`, `--wide`, `--short`를 하나씩 붙여 화면을 바꾼다. 브라우저의 프레임 시간을 제어하고 키 입력으로 이동했다. 터치 환경에서는 메뉴와 카드, 확인 버튼을 탭했다. 25차 고정 구도는 같은 첫 항로에서 파란 망토로 촬영한 1280×720 원본이다. 빨간 망토도 다시 촬영해 24차와 PNG 바이트가 같은지 확인했다.

### 기본 조작

WASD·방향키·왼쪽 스틱으로 걷고 드래그·Q/E로 시점을 돌린다. Space·터치 ↑로 점프하고 길게 누르면 활공한다. F 또는 목적지 표식을 길게 눌러 이동하고 비행 중 A/D로 고리를 조준한다. Tab은 지도, J는 여행 일지, C는 동전 추적, R은 복귀, M은 음소거, Esc·P는 일시정지다. 네 가지 탐험을 마치면 일지에서 5로 등불 축제를 선택한다.

### 공개 용량과 제한사항

공개 파일 **6개 합계 220,692바이트**, 최대 단일 파일은 **game.js 135,693바이트**다. game.css 42,072바이트, index.html 6,845바이트, lilita-one.woff2 10,672바이트, nunito.woff2 16,520바이트, fonts.txt 8,890바이트다. 초기 요청 5개 합계는 211,802바이트다. HTML·CSS·JS에 로컬 gzip을 적용하고 글꼴을 합산한 추정치는 101,526바이트로 24차보다 2,194바이트 늘었다. 배포 및 실제 전송량 측정은 하지 않았다.

WebGL 2가 필요하다. 두 여정은 같은 브라우저와 출처에 저장된다. 기기 간 동기화나 같은 여정을 여러 탭에서 동시에 수정할 때의 병합은 지원하지 않는다. 저장이 차단되면 해당 탭을 새로고침할 때 진행이 사라진다. 실물 휴대폰, 다른 브라우저, 실기기 프레임률과 스피커 출력은 미검증이다.

## 24차 · Crownspire의 등불 축제 · 2026-12-12 KST

[게임 실행](../../../public/games/03/index.html) · [23차 첫 비행](progress/023.webp) · [24차 첫 비행](progress/024.webp) · [등불 축제](evidence/024/night-lights.webp) · 휴대폰 세로 (`evidence/024/phone-night-lights.png`) · [회차 기록](../../03/progress/turns.jsonl)

네 섬에서 구름고래 관찰, 개구리 합창 세 소절, 꽃 세 송이 피우기, 연으로 별 다섯 개 모으기를 마치면 여행 일지 (`evidence/024/night-complete.png`)에 금빛 초대장이 나타난다. **J 또는 Map → Journal**로 일지를 열고 **5 또는 Lantern Night at Crownspire**를 선택한다. **F 또는 표식을 길게** 눌러 발판까지 걷고 착륙 후 표식을 다시 누르면 성문 오른쪽 등불 (`evidence/024/night-arrive-4.png`)에 도착한다. 수정이 하나도 없어도 축제에 참여할 수 있다.

**Enter 또는 Lantern Night**로 밤 풍경을 연다. 하늘을 클릭하거나 터치해 등불을 띄울 위치를 고른다. **Space 또는 Light a lantern**을 누르면 자동으로 위치를 정한다. 여행자가 등불을 놓아주면 (`evidence/024/short-night-lift.png`) 여우가 뛰고 밤하늘에 하트, 별, 원 모양의 불꽃이 차례로 핀다. **Esc 또는 Back**으로 낮의 광장 (`evidence/024/night-back.png`)에 돌아간다. 초대장은 계속 사용할 수 있고 등불 수는 입장할 때마다 초기화된다.

### 플레이 검증

- 로컬 공개 빌드를 Chrome 158에서 실행했다. 1280×720 키보드·마우스 (`evidence/024/night.json`)와 터치 에뮬레이션 390×844 (`evidence/024/phone-night.json`), 320×568 (`evidence/024/tiny-night.json`), 844×390 (`evidence/024/wide-night.json`), 568×320 (`evidence/024/short-night.json`)으로 각각 새 여정에서 네 활동을 마쳤다. 중간에 새로고침해 진행도와 축제까지 가는 길 (`evidence/024/night-route-saved.png`)을 복원했다. 다섯 화면에서 등불을 16개씩 띄웠고 즉시 반복한 입력은 중복 집계되지 않았다. WebGL 오류는 0이었다.
- 축제 종료 전후 저장값이 일치했다. 축제에 다시 들어가 등불 수가 초기화되는 것을 확인했다. 제목 화면에서 새 게임을 취소한 후 초대장과 활동 기록 (`evidence/024/night-restored.png`)이 남았고, 새 게임을 확정하면 모두 초기화 (`evidence/024/night-reset.png`)됐다. 다섯 화면에서 버튼 270건의 중앙 입력과 겹침·잘림, 경로 표식 70건의 잘림 검사를 통과했다.
- 568×320에서 이어하기 버튼이 여행자를 가리던 기존 화면 (`evidence/024/old-short-night-saved.png`)을 보고 시작 화면 구도 (`evidence/024/short-night-saved.png`)를 조정했다. 축제 첫 시안의 실제 플레이 (`evidence/024/first-night-lights.png`)에서 겹치던 달과 하트를 분리하고 손과 등불 위치도 맞췄다. 첫 비행은 새 빌드로 1280×720 고정 프레임을 재촬영했으며 23차와 PNG 바이트가 일치했다.
- 로직 61건을 통과했다. 일지 상태 2,048가지 중 네 활동을 모두 마친 한 가지에서만 초대장과 저장 경로를 허용했다. 성문 개방·잠금 각각 17개 출발점에서 이동을 검증했다. 300회 발광과 직후 중복 입력에서 동시에 보유하는 등불 효과가 10개 이하로 유지됐다.
- 완주·재시작·낙하 복귀 (`evidence/024/browser.json`), 일지 (`evidence/024/phone-journal.json`), 구름고래 (`evidence/024/watch.json`), 합창 (`evidence/024/phone-chorus.json`), 여우 (`evidence/024/resume-phone-bloom.json`), 연 (`evidence/024/kite.json`), 새 동료 (`evidence/024/phone-explore.json`), 바람 발판 (`evidence/024/passage.json`), 고리 (`evidence/024/phone-pins.json`), 저장 복구 (`evidence/024/resume.json`), 잠긴 성문 (`evidence/024/phone-seals.json`), 열린 성문 (`evidence/024/threshold.json`)을 다시 확인했다. PC (`evidence/024/finale.json`)와 터치 (`evidence/024/phone-finale.json`)에서 각각 세 번 연속 완주했다. 마지막 완주에서 동전 30개와 고리 8개를 확인했고 보관한 브라우저 검사에 페이지·콘솔 오류가 없었다.

이 폴더에서 `node build.mjs`, `node --test test.mjs`, `node browser.mjs`, `node journal.mjs --night`로 재현한다. 마지막 명령에 `--phone`, `--tiny`, `--wide`, `--short`를 각각 추가해 나머지 화면을 검사한다. 브라우저에서 프레임 시간과 입력을 제어해 탐험과 저장을 진행했다.

### 기본 조작

WASD·방향키·왼쪽 스틱으로 이동하고 드래그·Q/E로 시점을 돌린다. Space·터치 ↑로 점프하고 길게 누르면 활공한다. 신전 앞 금빛 화살표에서 이동을 놓고 점프하면 수정으로 뛴다. 비행 중 A/D·←/→·스틱으로 고리를 조준한다. Tab은 지도, C는 동전 추적, R은 복귀, M은 음소거, Esc·P는 일시정지, 완주 후 Enter는 계속 탐험이다. 일지에서 1~4로 탐험을 고르고 합창은 1·2·3 또는 개구리 터치, 연은 방향키나 드래그로 조작한다.

### 공개 용량과 제한사항

공개 파일 **6개 합계 214,515바이트**, 최대 단일 파일은 **game.js 131,956바이트**다. game.css 39,892바이트, index.html 6,585바이트, lilita-one.woff2 10,672바이트, nunito.woff2 16,520바이트, fonts.txt 8,890바이트다. 새 외부 자산 없이 초기 요청 5개를 유지했다. 초기 원본은 205,625바이트이며 HTML·CSS·JS에 로컬 gzip을 적용하고 글꼴을 더한 추정치는 99,332바이트로 23차보다 3,394바이트 늘었다. 배포 및 실제 전송량 측정은 하지 않았다.

WebGL 2가 필요하다. 같은 출처의 브라우저에 한 여정을 저장하며 저장을 차단한 환경에서는 새로고침하면 진행이 사라진다. 실물 휴대폰, 다른 브라우저, 스피커 출력 및 실기기 프레임률은 미검증이다.

## 23차 · 네 섬의 발견을 이어 주는 여행 일지 · 2026-12-12 KST

[게임 실행](../../../public/games/03/index.html) · [22차 첫 비행](progress/022.webp) · [23차 첫 비행](progress/023.webp) · [진행 중인 일지](evidence/023/journal-partial.webp) · 모두 완료 (`evidence/023/journal-complete.png`) · [회차 기록](../../03/progress/turns.jsonl)

이전 지도 (`evidence/023/old-journal-map.png`)에서는 동전과 고리는 확인할 수 있었지만 개구리 합창과 연 날리기의 진행도는 보이지 않았다. 이제 **J** 또는 **Tab / Map → Journal**을 눌러 여행 일지를 연다. **1~4** 또는 그림을 눌러 구름고래, 개구리 합창, 꽃나무 섬의 여우, 별을 모으는 연 중 하나를 고른다. 일지의 작은 그림은 게임과 같은 3D 모델로 그린다. 첫 일지 (`evidence/023/journal-open.png`)와 완료 후 지도 (`evidence/023/journal-full.png`)에서 완료 수와 다시 방문할 장소를 확인할 수 있다.

목적지를 고른 뒤 **F 또는 표식을 길게** 눌러 다음 발판이나 장소까지 걷는다. 내리거나 꽃 한 송이를 피운 뒤 (`evidence/023/journal-route-2-2.png`)에는 새 표식을 다시 누른다. **Enter** 또는 화면 버튼으로 망원경, 연, 합창을 시작한다. Continue (`evidence/023/journal-verse.png`)는 하던 놀이로 돌아가는 길을, Visit again은 완료한 놀이로 가는 길을 표시한다. Esc / Atlas로 일지를 닫고 지도에서 Main Quest를 누르면 수정과 성문 안내로 돌아간다. 비행 중 일지에서 목적지를 바꾸면 현재 비행이 끝난 뒤 돌아갈 길을 계산한다.

첫 비행은 이번 빌드로 다시 실행해 1280×720 같은 프레임을 촬영했다. 일지를 열기 전이므로 22차와 PNG 바이트가 일치한다. 일지의 진행 상태는 [세 가지 완료와 한 가지 이어하기](evidence/023/journal-partial.webp)에서 확인할 수 있다.

### 플레이 검증

- 로컬 공개 빌드와 Chrome 158에서 1280×720 키보드 (`evidence/023/journal.json`), 터치 에뮬레이션 390×844 (`evidence/023/phone-journal.json`), 320×568 (`evidence/023/tiny-journal.json`), 844×390 (`evidence/023/wide-journal.json`), 568×320 (`evidence/023/short-journal.json`)으로 각각 새 여정을 시작했다. 망원경 관찰 후 합창 한 소절을 맞히고 여우를 목적지로 선택한 상태에서 새로고침했다. 이어서 꽃 세 송이, 별 다섯 개를 모으고 샘으로 돌아가 남은 두 소절을 마쳤다. 새로고침 후에도 매번 네 가지 완료 표시 (`evidence/023/phone-journal-complete.png`)가 남았다.
- 일지와 지도 버튼 270건에서 중심점 가림, 다른 조작부와의 겹침, 잘림을 확인했다. 목적지 표식은 60개 시점에서 중심점과 잘림을 확인했다. 모두 통과했다. 좁은 세로 화면 (`evidence/023/tiny-journal-open.png`) · 좁은 가로 화면 (`evidence/023/short-journal-open.png`) · 가로 화면 지도 (`evidence/023/short-journal-full.png`)
- 그림이 좁게 눌린 첫 화면 (`evidence/023/first-journal-open.png`)을 확인하고 카드 전체 폭을 쓰도록 수정했다. 연 조작 직후 첫 지도 탭이 무시되던 장면 (`evidence/023/phone-journal-missed-partial.png`)을 재현하고 드래그와 지도·일지의 터치 처리를 통일했다. 완료한 꽃나무 섬을 떠나는 중 여우를 다시 선택하면 남은 꽃이 없어 화면이 멈추는 오류도 재현해 고쳤다. 다섯 화면 모두 돌아갈 길 (`evidence/023/journal-reverse.png`)을 확인하고 다시 섬에 도착했다.
- 로직 58건이 통과했다. 새 경로 검사는 출발점과 비행 도착점 16곳에서 각 탐험까지 68개 경로, 비행 도중 네 목적지 변경 64가지, 이전 저장 형식 7과 현재 형식 8, 일반·동전·고리 안내로의 전환을 포함했다.
- 기본 완주·재시작·낙하 복귀 (`evidence/023/browser.json`), 구름고래 (`evidence/023/watch.json`), 개구리 (`evidence/023/phone-chorus.json`), 흰 여우 (`evidence/023/resume-phone-bloom.json`), 연 (`evidence/023/kite.json`), 새 동료 (`evidence/023/phone-explore.json`), 발판 (`evidence/023/passage.json`), 고리 (`evidence/023/phone-pins.json`), 저장 복구 (`evidence/023/resume.json`), 잠긴 성문 (`evidence/023/phone-seals.json`), 열린 성문 (`evidence/023/phone-threshold.json`)을 다시 확인했다. PC (`evidence/023/finale.json`)와 터치 (`evidence/023/phone-finale.json`)에서 각각 3회 연속 완주해 동전 30개·고리 8개를 유지했다. 보관한 브라우저 검사에서 페이지·콘솔 오류가 없었다.

이 폴더에서 `node build.mjs`, `node --test test.mjs`, `node browser.mjs`, `node journal.mjs`로 재현한다. 마지막 명령에 `--phone`, `--tiny`, `--wide`, `--short`를 하나씩 붙여 나머지 화면을 검사한다. 프레임 시간과 입력을 제어한 브라우저에서 직접 플레이해 저장 기록과 보상을 얻었다.

### 기본 조작

WASD·방향키·왼쪽 스틱으로 이동하고 드래그·Q/E로 시점을 돌린다. Space·터치 ↑로 점프하고 길게 누르면 활공한다. 신전 앞 금빛 화살표에서 이동을 놓고 점프하면 수정으로 뛴다. 비행 중 A/D·←/→·스틱은 고리 조준, C는 동전 추적, R은 복귀, M은 음소거, Esc·P는 일시정지, 완주 후 Enter는 계속 탐험이다. 합창은 1·2·3 또는 개구리 터치, 연은 방향키나 드래그로 조작한다.

### 공개 용량과 제한사항

공개 파일 **6개 합계 206,509바이트**, 최대 단일 파일은 **game.js 124,574바이트**다. game.css 39,361바이트, index.html 6,492바이트, lilita-one.woff2 10,672바이트, nunito.woff2 16,520바이트, fonts.txt 8,890바이트다. 초기 요청 5개는 총 197,619바이트다. HTML·CSS·JS에 로컬 gzip을 적용하고 글꼴을 합산한 추정치는 95,938바이트로 22차보다 2,881바이트 증가했다. 추가 네트워크 요청은 없다. 배포와 실제 전송량 측정은 하지 않았다.

WebGL 2가 필요하다. 같은 출처의 브라우저에 한 여정을 저장하며 저장이 차단되면 새로고침 시 진행이 사라진다. 경로는 한 번에 하나씩 추적하며 착륙 후 다음 표식을 다시 길게 누른다. 실물 휴대폰·다른 브라우저·스피커 출력은 미검증이다.

## 22차 · Sunwell Ruins의 개구리 합창단 · 2026-12-12 KST

[게임 실행](../../../public/games/03/index.html) · [21차 첫 비행](progress/021.webp) · [22차 첫 비행](progress/022.webp) · 두 번째 소절 (`evidence/022/chorus-restored.png`) · [연주 성공](evidence/022/chorus-finish.webp) · 성 위의 무지개 (`evidence/022/chorus-reward.png`) · [회차 기록](../../03/progress/turns.jsonl)

첫 비행으로 Sunwell Ruins에 내리면 왼쪽 샘 (`evidence/022/chorus-landing.png`)에 연잎 위의 개구리 세 마리가 보인다. 샘에 다가가 (`evidence/022/chorus-shore.png`) **Enter / Frog chorus**로 연주를 시작한다. 먼저 개구리가 뛰어오르면서 소리를 낸다. Your turn (`evidence/022/chorus-echo.png`)이 뜨면 **1·2·3**을 순서에 맞게 누르거나 개구리 또는 숫자 버튼을 클릭·터치한다. 꽃은 1번, 왕관은 2번, 새싹은 3번이다.

두 음, 세 음, 네 음으로 구성된 세 소절이다. 시간제한이 없고 틀리면 해당 소절 (`evidence/022/chorus-retry.png`)을 다시 들려준다. **Space / Repeat**는 다시 듣기, **Esc / Back**은 돌아가기다. 소절을 마칠 때마다 저장한다. 세 소절을 맞히면 샘에 작은 무지개가 걸리고 섬 사이를 날 때 성 위로 큰 무지개가 보인다. **Space / Play again**으로 다시 연주해도 보상이 유지된다. 첫 비행 지점과 수정으로 향하는 길은 그대로다. 동전이나 고리 추적 중에는 지도에서 Main Quest를 골라 연주 버튼을 다시 표시할 수 있다.

### 플레이 검증

- 로컬 공개 빌드를 Chrome 158에서 실행했다. 키보드 (`evidence/022/chorus.json`)·마우스 (`evidence/022/mouse-chorus.json`)는 1280×720, 터치 에뮬레이션은 390×844 (`evidence/022/phone-chorus.json`)·320×568 (`evidence/022/tiny-chorus.json`)·844×390 (`evidence/022/wide-chorus.json`)·568×320 (`evidence/022/short-chorus.json`)으로 검사했다. 여섯 번 모두 수정 전 (`evidence/022/old-chorus-shore.png`)과 같은 동전 4개를 유지했다. 각 플레이에서 첫 소절을 음소거하고 일부러 틀린 다음 자동 반복과 수동 다시 듣기를 확인했다. 한 소절을 마친 후 새로고침해 두 번째부터 이어서 끝냈다. 다시 연주하고 저장을 불러온 다음 Windward Point를 거쳐 돌아오는 비행에서 보상을 확인했다.
- 화면에서 불이 들어온 버튼 순서를 읽어 그대로 입력했다. 첫 소절의 음소거 중에는 개구리 기본음이 예약되지 않았다. 음소거가 풀린 새로고침 뒤 Web Audio의 기본음 예약 순서가 두 번째 소절 494·392·587 Hz, 세 번째 587·392·494·587 Hz로 화면과 일치했다. 직접 입력한 답에서도 같은 음 순서를 확인했다.
- 잘린 음표 (`evidence/022/first-chorus-restored.png`)와 무지개 중첩 (`evidence/022/first-phone-chorus-finish.png`)을 확인하고 카메라와 두 무지개의 표시 조건을 조정했다. 작은 가로 화면 (`evidence/022/short-chorus-restored.png`)과 세로 화면 (`evidence/022/phone-chorus-finish.png`)에서 다시 확인했다. 개구리까지 확장한 터치 영역이 숫자 잘림으로 집계되던 검사를 고쳤다. 숫자 글자 경계와 개구리의 터치 위치를 따로 검사했다. 진입·시범·입력·이어하기·마지막 소절·완료까지 총 36개 시점에서 조작부 겹침과 잘림, 버튼 중심 가림이 없었다.
- 로직 55건이 통과했다. 시간 간격 4종의 시각·음 신호 순서, 소절별 오답과 무제한 대기, 모든 착지점에서 연주 미작동, 저장 형식 6의 이전 기록 복구와 7의 진행도 범위를 포함했다.
- 기본 완주 (`evidence/022/browser.json`)에서 363프레임 동안 비행 5회와 수정 3개로 성문에 도착해 재시작했다. 낙하 복귀, 구름고래 (`evidence/022/watch.json`), 여우 (`evidence/022/resume-phone-bloom.json`), 연 (`evidence/022/kite.json`), 새 동료 (`evidence/022/phone-explore.json`), 발판 (`evidence/022/passage.json`), 고리 (`evidence/022/phone-pins.json`), 저장 복구 (`evidence/022/resume.json`), 잠긴 성문 (`evidence/022/phone-seals.json`), 열린 성문 (`evidence/022/phone-threshold.json`)을 다시 확인했다. PC (`evidence/022/finale.json`)와 터치 (`evidence/022/phone-finale.json`)에서 각 3회 연속 완주해 동전 30개·고리 8개를 유지했다. 보관한 브라우저 검사에서 페이지·콘솔 오류가 없었다.

이 폴더에서 `node build.mjs`, `node --test test.mjs`, `node browser.mjs`, `node chorus.mjs`로 재현한다. 마지막 명령에 `--mouse`, `--phone`, `--tiny`, `--wide`, `--short`를 각각 붙여 나머지 다섯 플레이를 검사한다. 브라우저의 프레임 시계와 입력을 제어했다. 보상과 진행도는 게임을 조작해 얻었다.

### 기본 조작

WASD·방향키·왼쪽 스틱으로 이동하고 드래그·Q/E로 시점을 돌린다. Space·터치 ↑로 점프하고 길게 누르면 활공한다. 금빛 화살표에서 이동을 놓고 점프하면 수정으로 뛴다. F·목표 표식을 짧게 누르면 바라보고 길게 누르면 발판·동전·성문까지 걷는다. 비행 중 A/D·←/→·스틱으로 고리를 겨냥한다. Tab·Map은 지도, C는 동전 추적, R은 복귀, M은 음소거, Esc·P는 일시정지, 완주 후 Enter는 계속 탐험이다. 망원경과 풍차 섬의 연은 각각 근처에서 Enter로 시작한다. 꽃나무 섬의 꽃봉오리 세 송이를 피우면 흰 여우가 동행한다.

### 공개 용량과 제한사항

공개 파일 **6개 합계 197,385바이트**다. 최대 단일 파일은 **game.js 120,656바이트**다. game.css 34,497바이트, index.html 6,150바이트, lilita-one.woff2 10,672바이트, nunito.woff2 16,520바이트, fonts.txt 8,890바이트다. 초기 요청 5개 합계는 188,495바이트다. HTML·CSS·JS를 로컬 gzip으로 압축하고 글꼴을 합산한 추정치는 93,057바이트로 21차보다 3,216바이트 늘었다. 개구리와 연꽃은 복셀로 그리고 소리는 브라우저에서 합성한다. 추가 요청은 없다. 배포와 실제 전송량 측정은 하지 않았다.

WebGL 2가 필요하다. 한 브라우저의 같은 출처에 한 여정을 저장한다. 저장이 차단되면 새로고침할 때 진행이 사라진다. 합창 순서는 고정이며 연주를 중단하면 현재 소절 처음부터 다시 시작한다. 실물 휴대폰·다른 브라우저·스피커 출력은 미검증이다.

## 21차 · 풍차 섬에서 연으로 별 모으기 · 2026-12-12 KST

[게임 실행](../../../public/games/03/index.html) · [20차 첫 비행](progress/020.webp) · [21차 첫 비행](progress/021.webp) · [연 날리기](evidence/021/kite-sky.webp) · 별 다섯 개 (`evidence/021/kite-finish.png`) · 다른 섬에서 본 보상 (`evidence/021/kite-reward.png`) · [회차별 기록](../../03/progress/turns.jsonl)

출발 섬의 오른쪽 발판으로 Goldleaf Mill에 간다. 밀밭 입구 (`evidence/021/kite-field.png`)에서 빨간 연에 다가가 **Enter / Fly a kite**를 누른다. **WASD·방향키 또는 드래그**로 연을 움직여 떠다니는 별 다섯 개를 모은다. 시간 제한은 없다. **Esc / Back**으로 돌아가고 완료한 뒤에는 **Space / Fly again**으로 다시 시작한다. 섬의 동전이나 고리를 추적하는 동안에는 지도에서 Main Quest를 선택하면 연 날리기 안내가 다시 보인다.

연을 당기면 종이 날개가 기울고 양옆 리본이 늦게 따라온다. 연줄은 여행자가 오른손에 든 얼레에서 이어진다. 밀 이삭은 줄기 밑동에서 멀수록 바람에 크게 흔들린다. 별을 하나씩 저장하고 다섯 개를 모두 모은 여정에서는 풍차 옆 하늘에 연이 계속 떠 있다. 다시 날리기를 눌러도 이 보상은 유지된다. 이 놀이는 수정과 성문을 여는 조건에 영향을 주지 않는다.

### 플레이 검증

- Chrome 158의 로컬 공개 빌드에서 1280×720 키보드 (`evidence/021/kite.json`), 마우스 (`evidence/021/mouse-kite.json`), 터치 390×844 (`evidence/021/phone-kite.json`), 320×568 (`evidence/021/tiny-kite.json`), 844×390 (`evidence/021/wide-kite.json`), 568×320 (`evidence/021/short-kite.json`)으로 별을 다섯 개씩 30개 모았다. 키보드에서 WASD와 방향키를 번갈아 썼다. 터치에서는 스틱으로 걸어간 뒤 화면을 드래그했다. 터치 플레이 (`evidence/021/phone-kite-sky.png`) · 작은 가로 화면 (`evidence/021/short-kite-sky.png`)
- 여섯 차례 모두 두 개 수집 (`evidence/021/kite-two.png`) 후 나가서 새로고침하고 두 개부터 이어서 (`evidence/021/kite-restored.png`) 남은 세 개를 모았다. 다시 날리기로 화면의 별을 초기화하고 밀밭으로 복귀했다. 일반 동전 2개를 유지했다. 다시 불러온 뒤 출발 섬을 거쳐 Sunwell Ruins로 비행해도 보상 기록이 남았다.
- 변경 전 밀밭 (`evidence/021/old-kite-field.png`)에서 같은 두 동전을 주울 수 있었다. 소나무가 오른쪽 별을 가린 초기 화면 (`evidence/021/first-kite-sky.png`)을 보고 나무와 충돌 범위를 함께 옮겼다. 비행 중 화면 끝에서 잘린 연 (`evidence/021/first-kite-reward.png`)의 위치도 조정했다. 밀밭 버튼·시작·이어하기·완료까지 총 24개 시점에서 표시된 조작부와 안내의 겹침, 잘림, 버튼 중심점 가림을 검사해 모두 통과했다.
- 로직 테스트 52건이 통과했다. 별 수집 조합 32가지, 이전 저장 형식 호환, 화면 비율 5종과 시간 간격 4종에서 첫 별을 다르게 선택한 100개 경우를 포함한다. 가만히 있을 때 자동 수집이 없고 같은 별을 두 번 세지 않는지도 검사했다.
- 완주·재시작·낙하 복귀 (`evidence/021/browser.json`), 구름고래 (`evidence/021/watch.json`), 흰 여우 (`evidence/021/resume-phone-bloom.json`), 새 동료 (`evidence/021/phone-explore.json`), 발판 (`evidence/021/phone-passage.json`), 고리 (`evidence/021/phone-pins.json`), 잠긴 성문 (`evidence/021/phone-seals.json`), 열린 성문 (`evidence/021/phone-threshold.json`), 저장 복구 (`evidence/021/resume.json`)를 재검사했다. PC (`evidence/021/finale.json`)와 터치 화면 (`evidence/021/phone-finale.json`)에서 각각 3회 연속 완주해 동전 30개·고리 8개를 유지했다. 최종 검사에서 페이지·콘솔 오류가 기록되지 않았다.

이 폴더에서 `node build.mjs`, `node --test test.mjs`, `node browser.mjs`, `node kite.mjs`로 재현한다. 마지막 명령에 `--mouse`, `--phone`, `--tiny`, `--wide`, `--short`를 하나씩 붙여 나머지 다섯 플레이를 검사한다. 프레임 시계와 입력을 제어한 브라우저에서 촬영했고 게임 상태는 플레이로 얻었다.

### 기본 조작

WASD·방향키·왼쪽 스틱으로 이동하고 드래그·Q/E로 둘러본다. Space·터치 ↑는 점프, 길게 누르면 활공이다. 신전의 금빛 화살표 앞에서 이동을 놓고 점프하면 수정으로 뛴다. F·목표 표식을 짧게 누르면 바라보고 길게 누르면 발판·동전·성문까지 걷는다. 비행 중 A/D·←/→·스틱으로 고리를 겨냥한다. 잠긴 성문에서는 표시된 숫자키나 터치로 수정을 선택한다. Tab·Map은 지도, C는 동전 추적, R은 복귀, M은 음소거, Esc·P는 일시정지, 완주 후 Enter는 계속 탐험이다. 망원경에서는 Enter로 관찰하고 Space로 고래를 부른다. Blossom Grove에서 큰 꽃 세 송이를 피우면 여우가 점프를 따라 한다.

### 공개 용량과 제한사항

공개 파일 **6개 합계 189,602바이트**다. 가장 큰 파일은 **game.js 114,525바이트**다. game.css 33,107바이트, index.html 5,888바이트, lilita-one.woff2 10,672바이트, nunito.woff2 16,520바이트, fonts.txt 8,890바이트다. 초기 요청 5개는 180,712바이트다. HTML·CSS·JS에 로컬 gzip을 적용하고 글꼴을 합산한 추정치는 89,841바이트로 20차보다 3,331바이트 늘었다. 별과 연은 게임에서 그린다. 배포와 실제 전송량 측정은 하지 않았다.

WebGL 2가 필요하다. 같은 출처의 브라우저에 한 여정만 저장한다. 저장이 차단되면 새로고침할 때 기록이 사라진다. 연 날리기에는 고정된 구도와 조작용 바람 모형을 사용한다. 풍차 위 연은 현재 시야 방향에 따라 화면 밖에 있을 수 있다. 터치는 Chrome 에뮬레이션으로 검사했으며 실물 휴대폰·다른 브라우저·스피커 출력은 미검증이다.

## 20차 · 꽃나무 섬의 등불과 흰 여우 · 2026-12-12 KST

[게임 실행](../../../public/games/03/index.html) · [19차 첫 비행](progress/019.webp) · [20차 첫 비행](progress/020.webp) · 도착 전후 비교용 원본 (`evidence/020/old-bloom-arrival.png`) · 꽃봉오리와 나비 (`evidence/020/bloom-arrival.png`) · [여우와 점프](evidence/020/bloom-hop.webp) · 등불이 켜진 정원 (`evidence/020/bloom-together.png`) · [회차별 기록](../../03/progress/turns.jsonl)

Windward Point에서 왼쪽 발판으로 날아가면 Blossom Grove에 도착한다. 나비가 맴도는 커다란 분홍 꽃봉오리에 걸어가면 꽃이 피고 나무에 등불이 걸린다. 한 송이 (`evidence/020/bloom-south.png`)를 피우면 나비와 분홍 꽃잎이 다음 꽃까지 길을 보여 준다. 세 나무를 모두 밝히면 흰 여우가 나타난다. 섬에서 여우와 함께 달리거나 **Space / 터치 ↑**로 뛰면 여우가 뒤따라 뛰고 머리 위에 하트가 뜬다. 변경 전 (`evidence/020/old-bloom-pair.png`)과 변경 후 (`evidence/020/bloom-pair.png`)는 같은 위치에서 찍었다.

꽃 찾기는 선택 사항이며 수정·동전이나 고리 수집 조건을 바꾸지 않는다. 피운 꽃을 하나씩 저장한다. 여우는 이 섬 안에서만 따라오고 다음 방문에 다시 나타난다. 동전이나 고리 추적, 발판 길 안내 중에는 해당 경로를 우선 표시한다.

### 플레이 검증

- Chrome 158에서 1280×720 키보드 (`evidence/020/bloom.json`), 터치 스틱 390×844 (`evidence/020/phone-bloom.json`), 320×568 (`evidence/020/tiny-bloom.json`), 844×390 (`evidence/020/wide-bloom.json`), 568×320 (`evidence/020/short-bloom.json`)으로 출발 섬에서 직접 비행했다. 다섯 화면 모두 남쪽·서쪽·북쪽 순으로 꽃 세 송이를 피웠다. 수정 없이 여우를 만나 함께 점프 (`evidence/020/phone-bloom-hop.png`)한 다음 섬 안을 이동했다. 새로고침 후 동전 4개를 유지하고 여우와 재회 (`evidence/020/bloom-reunion.png`)했다.
- PC (`evidence/020/resume-bloom.json`)와 터치 (`evidence/020/resume-phone-bloom.json`)에서는 동전과 수정이 없는 꽃 한 송이 상태 (`evidence/020/resume-phone-bloom-partial.png`)로도 저장 후 이어갔다. 이미 피운 꽃을 다시 지나도 수가 늘지 않았고 남은 두 송이를 피워 여우를 만났다. Chrome이 취소 불가능한 터치 이벤트에 대해 경고한 기록 (`evidence/020/blocked-resume-phone-bloom.json`)을 바탕으로 스틱과 관찰 버튼의 입력 처리를 수정했다.
- 기본 5종의 꽃 진행 안내 15개와 추가 15종의 안내 45개에서 잘림과 지정한 조작부와의 겹침을 확인했다. 1170×970 및 1280×1024에서 지도 버튼을 가리던 안내 (`evidence/020/blocked-resume-bloom-north-1170.png`)를 오른쪽으로 옮겼다 (`evidence/020/resume-bloom-north-1170.png`). 최종 60개 시점 모두 통과했다. 세로 화면 (`evidence/020/phone-bloom-together.png`)에서는 여우를 위한 시야를 넓혔다.
- 로직 테스트 49건이 통과했다. 여섯 가지 개화 순서를 이동 시뮬레이션으로 확인했고 서쪽부터 시작할 때는 남쪽 나무 바깥으로 돌아갔다. 이전 저장 데이터 호환, 꽃 진행도 8종과 고래 발견 여부의 조합 16가지, 섬을 떠날 때 여우의 동행 종료와 귀환도 검사했다.
- 기본 완주·재시작·낙하 복구 (`evidence/020/browser.json`), 새 동료 (`evidence/020/phone-explore.json`), 저장 복구 (`evidence/020/resume.json`), 망원경 (`evidence/020/phone-watch.json`), 발판 (`evidence/020/phone-passage.json`), 고리 (`evidence/020/phone-pins.json`), 잠긴 성문 (`evidence/020/phone-seals.json`)도 재검사했다. PC (`evidence/020/finale.json`)와 터치 화면 (`evidence/020/phone-finale.json`)에서 각각 3회 연속 완주해 동전 30개와 고리 8개를 유지했다. 최종 브라우저 실행에서 기록한 페이지·콘솔 오류는 없었다.

이 폴더에서 `node build.mjs`, `node --test test.mjs`, `node browser.mjs`, `node bloom.mjs`로 재현한다. 마지막 명령에 `--phone`, `--tiny`, `--wide`, `--short`를 각각 붙여 터치를 검사한다. `node bloom.mjs --resume`과 `node bloom.mjs --resume --phone`은 중간 저장과 화면 크기 변경을 추가 검사한다. 프레임 시계와 입력을 제어해 공개 빌드를 플레이했다.

### 조작

WASD·방향키·왼쪽 스틱으로 이동하고 드래그·Q/E로 둘러본다. Space·터치 ↑는 점프, 길게 누르면 활공이다. 신전의 금빛 화살표 앞에서는 이동을 놓고 점프한다. F·표식을 짧게 누르면 대상을 바라보고 길게 누르면 발판·동전·성문까지 걷는다. 비행 중 A/D·←/→·스틱으로 고리를 겨냥한다. 잠긴 성문에서는 표시된 숫자키나 터치로 수정을 선택한다. Tab·Map은 지도, C는 동전 추적, R은 복귀, M은 음소거, Esc·P는 일시정지, 완주 후 Enter는 계속 탐험이다. 망원경에서 Enter로 관찰, Space로 고래 부르기, Esc로 돌아간다.

### 공개 용량과 제한사항

공개 파일 **6개 합계 181,502바이트**다. 가장 큰 **game.js 107,719바이트**, game.css 31,968바이트, index.html 5,733바이트, lilita-one.woff2 10,672바이트, nunito.woff2 16,520바이트, fonts.txt 8,890바이트다. 초기 로컬 요청 5개는 172,612바이트다. HTML·CSS·JS에 로컬 gzip을 적용하고 글꼴을 합산한 추정치는 86,510바이트로 19차보다 2,999바이트 늘었다. 새 그림·영상·음원 파일은 없다. 실제 배포와 전송량 측정은 하지 않았다.

WebGL 2가 필요하다. 같은 출처의 브라우저 저장 공간에 한 여정만 저장한다. 저장을 차단하면 새로고침 때 기록이 사라진다. 여우는 신전과 꽃 옆에서 잠시 가려질 수 있다. 터치는 Chrome 에뮬레이션으로 검사했으며 실물 휴대폰, 다른 브라우저와 스피커 출력은 미검증이다.

## 19차 · 출발 섬 동쪽의 구름고래 가족 · 2026-12-12 KST

[게임 실행](../../../public/games/03/index.html) · [18차 첫 비행](progress/018.webp) · [19차 첫 비행](progress/019.webp) · 황동 망원경 (`evidence/019/watch-shore.png`) · [고래 가족](evidence/019/watch-view.webp) · 새끼 고래의 도약 (`evidence/019/watch-call.png`) · 지도에 남은 발견 (`evidence/019/phone-watch-map.png`) · [회차별 기록](../../03/progress/turns.jsonl)

첫 비행 때 성 왼쪽 하늘로 푸른 고래가 지나간다. 출발지 Windward Point에서 오른쪽 앞 동전을 따라 동쪽 절벽에 가면 금빛 별이 반짝이는 망원경이 있다. 시야를 가리던 나무와 충돌 범위를 함께 옮겼다. 같은 자리의 이전 화면 (`evidence/019/old-phone-watch-shore.png`)과 현재 화면 (`evidence/019/phone-watch-shore.png`)에서 차이를 볼 수 있다.

망원경 가까이에서 **Enter / Use telescope**를 누르면 풍차 너머로 구름고래 가족이 나타난다. **Space / Call the calf**로 부르면 새끼가 별빛을 흩뿌리며 뛰어오른다. **Esc / Back**으로 돌아간다. 관찰 중에는 플레이 시간이 멈춘다. 첫 관찰을 저장하고 이후 **Map → Cloudwhales**에서 다시 볼 수 있다. 동전·항로·고리 추적 중에는 안내에 집중할 수 있도록 망원경 버튼이 뜨지 않는다. 지도에서 Main Quest로 돌아오면 된다. 이 발견은 완주 조건에 영향을 주지 않는다.

### 플레이 검증

- Chrome 158에서 키보드·마우스 1280×720 (`evidence/019/watch.json`), 터치 에뮬레이션 390×844 (`evidence/019/phone-watch.json`), 320×568 (`evidence/019/tiny-watch.json`), 844×390 (`evidence/019/wide-watch.json`), 568×320 (`evidence/019/short-watch.json`)으로 각각 동전 하나를 주운 뒤 절벽으로 걸어갔다. 첫 방문 전에는 지도에 버튼이 없었다. 다섯 화면 모두 관찰, 부르기, 복귀, 새로고침, Continue, 지도에서 다시 보기, 지도 복귀까지 통과했고 동전을 유지했다. 네 버튼씩 총 20회 중심점 입력 가능 여부와 잘림, 지정된 조작부와의 겹침을 검사했다.
- 시야를 돌린 직후 터치가 클릭으로 이어지지 않던 기록 (`evidence/019/first-phone-watch.json`)을 확인해 손을 떼면 버튼이 반응하도록 고쳤다. 작은 가로 화면 (`evidence/019/short-watch-call.png`)과 세로 화면 (`evidence/019/phone-watch-call.png`)에서는 도약 높이와 어미 위치도 조정했다.
- 로직 테스트 46건이 통과했다. 수집품이 없어도 관찰 기록을 저장하고, 이전 저장을 읽고, 새 게임에서 기록을 초기화하는 경우를 포함한다. 기본 완주 (`evidence/019/browser.json`)는 비행 5회·수정 3개·동전 8개 후 재시작까지 성공했다. PC 저장 (`evidence/019/resume.json`)과 터치 저장 (`evidence/019/phone-resume.json`), 발판 (`evidence/019/phone-passage.json`), 고리 (`evidence/019/phone-pins.json`), 잠긴 성문 (`evidence/019/phone-seals.json`), 열린 성문 (`evidence/019/phone-threshold.json`)을 재검사했다. 터치 저장은 Chrome이 차단한 임시 로컬 포트 1719를 재할당해 확인했다. PC (`evidence/019/finale.json`)와 터치 (`evidence/019/phone-finale.json`)에서 각각 3회 연속 완주해 동전 30개와 고리 8개를 유지했다.

재현 명령은 이 폴더에서 `node build.mjs`, `node --test test.mjs`, `node browser.mjs`, `node watch.mjs` 순서다. 마지막 명령에 `--phone`, `--tiny`, `--wide`, `--short`를 각각 붙이면 나머지 네 화면을 검사한다. 브라우저 재생은 프레임 시계를 제어하고 키보드·화면 입력을 사용했다.

### 기본 조작

WASD·방향키·왼쪽 스틱으로 이동하고 드래그·Q/E로 둘러본다. Space·터치 ↑는 점프, 길게 누르면 활공이다. 신전 앞 금빛 화살표에서 이동을 놓고 한 번 누르면 수정까지 뛴다. F·목표 표식을 짧게 누르면 바라보고 길게 누르면 발판·동전·성문을 따라 걷는다. 비행 중 A/D·←/→·스틱으로 고리를 겨냥한다. 잠긴 성문에서는 표시된 숫자키나 터치로 부족한 수정을 고른다. Tab·Map은 지도, C는 동전 추적, R은 복귀, M은 음소거, Esc·P는 일시정지, 완주 후 Enter는 계속 탐험이다.

### 공개 용량과 제한사항

공개 파일 **6개 합계 174,620바이트**, 최대 파일은 **game.js 100,993바이트**다. game.css 31,812바이트, index.html 5,733바이트, lilita-one.woff2 10,672바이트, nunito.woff2 16,520바이트, fonts.txt 8,890바이트다. 고래와 망원경은 복셀로 그린다. 초기 로컬 요청 5개는 165,730바이트다. HTML·CSS·JS를 로컬 gzip으로 압축하고 글꼴을 합산한 추정치는 83,511바이트로 18차보다 3,012바이트 늘었다. 배포와 실제 전송량 측정은 하지 않았다.

WebGL 2가 필요하다. 저장은 같은 브라우저의 같은 출처에서 한 여정만 유지한다. 브라우저 저장이 차단되면 탭을 닫거나 새로고침할 때 기록이 사라진다. 실물 휴대폰·다른 브라우저·스피커 출력은 미검증이다.

## 18차 · 잠긴 성문에서 부족한 수정 선택 · 2026-12-12 KST

[게임 실행](../../../public/games/03/index.html) · [17차 첫 비행](progress/017.webp) · [18차 첫 비행](progress/018.webp) · 변경 전 성문 (`evidence/018/old-seals-0-door.png`) · [세 곳 중 선택](evidence/018/seals-0-door.webp) · 두 곳 중 선택 (`evidence/018/seals-1-door.png`) · 마지막 수정 (`evidence/018/phone-seals-3-door.png`)

세 수정을 다 모으기 전에 성문으로 가면 황금 자물쇠가 보인다. 문 앞에 서면 아직 얻지 못한 수정과 섬 이름이 성문 위 홈과 같은 순서로 나타난다. 화면에 표시된 숫자키, 클릭, 터치로 고르면 해당 섬으로 가는 바람 발판을 바라본다. F나 섬 이름을 길게 눌러 출발할 수 있다. 선택 후 성문에서 3m 넘게 멀어졌다가 돌아오면 다시 고를 수 있다. 지도에서 동전·고리·다른 섬을 추적하는 동안은 선택창이 뜨지 않는다. 잠금 효과음은 문 앞에 머무는 동안 한 번만 울리도록 했다.

### 플레이 검증

- 변경 전 PC (`evidence/018/old-seals.json`)와 터치 (`evidence/018/old-phone-seals.json`) 등 다섯 화면에서 이미 추천 섬으로 돌아갈 수 있었다. 당시에는 경고가 수정 홈을 가리고 (`evidence/018/old-phone-seals-3-door.png`) 남은 수정을 직접 고르는 기능이 없었다.
- Chrome 158에서 1280×720 키보드·마우스 (`evidence/018/seals.json`), 터치로만 조작한 390×844 (`evidence/018/phone-seals.json`), 320×568 (`evidence/018/tiny-seals.json`), 844×390 (`evidence/018/wide-seals.json`), 568×320 (`evidence/018/short-seals.json`)으로 각각 수정 0~2개의 보유 조합 7가지를 플레이했다. 35회 모두 표시된 수정이 실제 부족한 수정과 일치했다. 선택한 섬으로 비행해 해당 수정 안내를 확인했다. 보유 조합별로 선택 가능한 12가지 경로를 모두 포함한다.
- 문 앞, 2.4초 대기 후, 선택 후, 귀환 착륙 후 총 140개 시점에서 선택 버튼·목표 문구와 지정된 조작부·알림 간 겹침을 검사했다. 작은 가로 화면의 수정 전 (`evidence/018/blocked-short-seals-0-door.png`)과 수정 후 (`evidence/018/short-seals-0-door.png`)를 비교했다. 추가 검사한 화면 15종 중 터치 3종 (`evidence/018/overlap-phone-seals.json`)과 PC 1종 (`evidence/018/overlap-seals.json`)의 겹침도 고쳤다. 최종 검사에서 140개 시점과 추가 15종 모두 통과했다. 태블릿 이전 (`evidence/018/overlap-phone-seals-0-size-768.png`) · 태블릿 이후 (`evidence/018/phone-seals-0-size-768.png`) · 480×320 (`evidence/018/phone-seals-0-size-480.png`)
- 귀환 발판을 바라볼 때 성벽 뒤쪽이 보이던 장면 (`evidence/018/blocked-phone-seals-0-route.png`)과 같은 위치에서 경로가 보이는지 (`evidence/018/phone-seals-0-route.png`) 확인했다. 카메라가 성 안쪽에 들어갈 때만 시야를 막는 성벽을 숨긴다.
- 로직 테스트 44건을 통과했다. 기본 완주·재시작·추락 복귀 (`evidence/018/browser.json`), 저장 복구 (`evidence/018/resume.json`), 발판 안내 (`evidence/018/phone-passage.json`), PC 고리 (`evidence/018/pins.json`)와 터치 고리 (`evidence/018/phone-pins.json`) 재도전, PC (`evidence/018/threshold.json`)와 터치 (`evidence/018/phone-threshold.json`)에서 세 방향으로 열린 성문 진입도 다시 확인했다. PC 엔딩 (`evidence/018/finale.json`)과 모바일 화면 엔딩 (`evidence/018/phone-finale.json`)에서 각각 연속 3회 완주 후 동전 30개·고리 8개를 유지했다. 최종 검사에서 페이지·콘솔 오류와 외부 요청은 없었다.

이 폴더에서 `node build.mjs`, `node --test test.mjs`, `node browser.mjs`, `node threshold.mjs --locked`로 재현한다. 마지막 명령에 `--phone`, `--tiny`, `--wide`, `--short`를 각각 붙여 터치를 확인한다. 프레임 시계와 표준 입력을 제어하고 수정은 플레이로 수집했다. [회차별 기록](../../03/progress/turns.jsonl)에 실제 브라우저 PNG를 연결했다.

### 조작

WASD·방향키 또는 왼쪽 스틱으로 이동하고 드래그·Q/E로 둘러본다. Space·터치 ↑는 점프, 길게 누르면 활공이다. 신전의 금빛 화살표 앞에서는 이동을 놓고 한 번 눌러 수정까지 뛴다. 잠긴 문에서는 표시된 1~3 또는 클릭·터치로 목적지를 고른다. F·표식을 짧게 누르면 목표를 향하고 발판·동전·열린 성문 안내 중 길게 누르면 따라 걷는다. 비행 중 A/D·←/→·스틱으로 고리를 겨냥한다. Tab·Map은 지도, C는 동전 추적, R은 복귀, M은 음소거, Esc·P는 일시정지, 완주 후 Enter는 계속 탐험이다.

### 공개 용량과 제한사항

공개 파일 **6개 합계 166,959바이트**, 최대 파일은 **game.js 95,495바이트**다. game.css 29,999바이트, index.html 5,383바이트, lilita-one.woff2 10,672바이트, nunito.woff2 16,520바이트, fonts.txt 8,890바이트다. 초기 요청 5개는 158,069바이트다. HTML·CSS·JS를 로컬 gzip으로 압축하고 글꼴을 더한 추정치는 이전 회차보다 1,504바이트 늘어난 80,499바이트다. 배포와 실제 전송량 측정은 하지 않았다.

WebGL 2와 같은 사이트·브라우저의 localStorage 한 슬롯을 사용한다. 잠긴 문에서 고른 귀환 경로는 현재 방문에만 적용되며 저장하지 않는다. 모바일은 Chrome 터치 에뮬레이션으로 검사했고 실기기와 타 브라우저는 미검증이다. 성벽을 숨길 때 바닥 경계선이 보이고, 가까운 나뭇잎이나 울타리에 점 무늬가 남을 수 있다.

## 17차 · 세 방향에서 성문 찾아가기 · 2026-12-12 KST

[게임 실행](../../../public/games/03/index.html) · [16차 첫 비행](progress/016.webp) · [17차 첫 비행](progress/017.webp) · 이전 성문 (`evidence/017/old-threshold-1-landing.png`) · [새 성문](evidence/017/threshold-1-landing.webp) · 측면 착륙 (`evidence/017/phone-threshold-2-landing.png`)

수정 세 개를 모아 Crownspire에 내리면 화면 아래에 성문 버튼이 남는다. 다른 곳을 보다가 F나 버튼을 짧게 누르면 성문 쪽으로 돌아선다. 0.23초 이상 누르고 있으면 금색 마름모를 따라 걷고, 손을 떼거나 직접 움직이면 안내가 멈춘다. 다른 목표를 추적하는 동안에는 안내 경로가 성문을 우회한다. 기존 완주 반경 0.89m는 유지했다.

열린 성문 안에 세 수정의 색을 담은 왕관과 별빛을 복셀로 만들었다. 왕관은 도착 방향을 향해 돌아가고, 낮은 화면에서는 카메라가 조금 위를 향해 문장과 퀘스트 문구 사이를 띄운다. 성문의 왕관은 장식이다. 여행자가 쓰는 Sky Crown은 기존대로 동전 30개 보상이다.

### 플레이 검증

- Chrome 158에서 Sunwell Ruins, Blossom Grove, Goldleaf Mill을 각각 출발해 성에 도착했다. 변경 전 PC (`evidence/017/old-threshold.json`)와 변경 전 휴대폰 화면 (`evidence/017/old-phone-threshold.json`)을 포함한 5개 화면에서 15회 모두 착륙 후 성문 표식이 사라졌다. 당시에도 직진으로 15회 모두 완주했다.
- 최종 빌드에서 1280×720 키보드 (`evidence/017/threshold.json`)와 터치 스틱·버튼·드래그로 조작한 390×844 (`evidence/017/phone-threshold.json`), 320×568 (`evidence/017/tiny-threshold.json`), 844×390 (`evidence/017/wide-threshold.json`), 568×320 (`evidence/017/short-threshold.json`)을 검사했다. 시선을 돌리고 (`evidence/017/phone-threshold-2-away.png`) 120ms 누르면 다시 성문이 보였다 (`evidence/017/phone-threshold-2-lined.png`). 540ms 걷다가 (`evidence/017/phone-threshold-2-walk.png`) 손을 떼고 1.38초 기다렸을 때 모두 완주 전이었고, 다시 길게 눌러 15회 모두 엔딩에 도달했다. 각 5개 시점, 총 75개 표본에서 성문 버튼 잘림과 지정한 알림·조작부와의 겹침은 없었다.
- PC 직접 이동 (`evidence/017/manual-threshold.json`)과 터치 직진 (`evidence/017/manual-phone-threshold.json`) 등 같은 5개 화면에서 방향 전환이나 안내 없이도 15회 모두 완주했다. 작은 가로 화면 (`evidence/017/short-threshold-1-walk.png`)과 작은 세로 화면 (`evidence/017/tiny-threshold-1-landing.png`)에서 상단 수정과 목표 문구를 함께 확인했다.
- 로직 테스트 42건이 통과했다. 세 착륙점, 성 앞 동전 5곳, 성 뒤편 3곳에서 성문까지 걷기와 안내 해제, 수정이 부족할 때 진입 차단을 포함한다. 수정 하나로 도착한 닫힌 문 (`evidence/017/locked.png`)과 363프레임 완주·재시작·추락 복귀 (`evidence/017/browser.json`)도 확인했다.
- PC (`evidence/017/passage.json`)와 터치 (`evidence/017/phone-passage.json`)에서 발판 안내와 세 수정 수집을 다시 확인했다. PC 고리 (`evidence/017/pins.json`)와 터치 고리 (`evidence/017/phone-pins.json`)에서 놓친 고리를 재도전해 8개를 모았다. PC 엔딩 (`evidence/017/finale.json`)과 세로 화면 엔딩 (`evidence/017/phone-finale.json`)은 각각 3회 연속 완주 후 동전 30개·고리 8개를 유지하고 탐험으로 복귀했다. 최종 검사에서 페이지·콘솔 오류와 외부 요청은 없었다.

이 폴더에서 `node build.mjs`, `node --test test.mjs`, `node browser.mjs`, `node threshold.mjs`로 재현한다. `threshold.mjs`에 `--phone`, `--tiny`, `--wide`, `--short` 중 하나를 붙이면 터치로 실행한다. 직접 직진은 `--straight`를 추가한다. 게임 상태를 주입하지 않고 브라우저에서 프레임 시계와 입력을 제어했다. [회차별 기록](../../03/progress/turns.jsonl)에 원본 PNG를 연결했다.

### 조작

WASD·방향키 또는 왼쪽 스틱으로 이동하고 드래그·Q/E로 둘러본다. Space·터치 ↑로 점프하고 길게 눌러 활공한다. 신전 앞 금빛 화살표가 나타나면 이동을 놓고 한 번 눌러 수정까지 뛴다. F·표식을 짧게 누르면 목표를 향하고, 발판·동전·열린 성문 안내 중 길게 누르면 따라 걷는다. 비행 중에는 A/D·←/→·스틱으로 고리를 겨냥한다. Tab·Map은 지도, C는 동전 추적, R은 복귀, M은 음소거, Esc·P는 일시정지, 완주 후 Enter는 계속 탐험이다.

### 공개 용량과 제한사항

공개 파일은 **6개 합계 161,750바이트**, 최대 파일은 **game.js 92,973바이트**다. game.css 27,397바이트, index.html 5,298바이트, lilita-one.woff2 10,672바이트, nunito.woff2 16,520바이트, fonts.txt 8,890바이트다. 이전보다 2,899바이트 늘었다. 초기 요청 5개는 152,860바이트이며 HTML·CSS·JS를 로컬 gzip으로 압축하고 글꼴을 더한 추정치는 78,995바이트다. 배포와 실제 전송량 측정은 하지 않았다.

WebGL 2가 필요하고 저장은 같은 사이트·브라우저의 localStorage 한 슬롯이다. 휴대폰은 Chrome 터치 에뮬레이션으로 검사했으며 실기기·타 브라우저는 미검증이다. 가까운 나뭇잎의 가장자리에 점 무늬가 보일 수 있다. 잠긴 성문에 바짝 다가가면 경고 문구가 위쪽 수정 홈 일부를 가릴 수 있다.

## 16차 · 다음 섬으로 가는 발판 안내 · 2026-12-12 KST

[게임 실행](../../../public/games/03/index.html) · [15차 첫 비행](progress/015.webp) · [16차 첫 비행](progress/016.webp) · 첫 수정 뒤 갈림길 (`evidence/016/passage-fork.png`) · [경유지에서 풍차 섬으로](evidence/016/passage-transfer-walk.webp)

섬 이름 표식이나 F를 짧게 누르면 바람 발판을 바라본다. 0.23초 이상 누르고 있으면 여행자가 금빛 화살표를 따라 걷는다. 동전을 주워도 길 안내가 이어지며, 손을 떼거나 직접 이동·점프하면 멈춘다. 카메라는 제단을 돌아가는 동안 발판을 바라본다. 나무와 깃발이 시야를 가릴 때는 화면에서 여행자가 실제로 있는 위치를 기준으로 앞쪽 물체의 일부를 숨긴다.

### 플레이 검증

- Chrome 158에서 기존 PC (`evidence/016/old-passage.json`)와 기존 터치 (`evidence/016/old-phone-passage.json`) 모두 첫 수정 뒤 섬 이름이나 F를 45프레임 동안 눌러도 움직이지 않았다. 시점을 돌린 이전 화면 (`evidence/016/old-passage-tap.png`)과 수정 후 화면 (`evidence/016/passage-tap.png`)에서 발판이 보이는 범위를 비교했다. 세로 화면 (`evidence/016/phone-passage-tap.png`)에서도 신전 기둥을 피해 발판과 여행자를 함께 볼 수 있다.
- 1280×720 키보드 (`evidence/016/passage.json`)와 터치 스틱·버튼만 사용한 390×844 (`evidence/016/phone-passage.json`), 320×568 (`evidence/016/tiny-passage.json`), 844×390 (`evidence/016/wide-passage.json`), 568×320 (`evidence/016/short-passage.json`)에서 각각 세 수정을 모아 성에 도착했다. 첫 수정 뒤 120ms 눌렀을 때 이륙하지 않았고, 길게 눌렀을 때는 동전이 3개에서 4개로 늘고 16프레임 안에 Blossom Grove로 이륙했다. 이어 Sunwell Ruins, Goldleaf Mill, Crownspire로 가는 발판까지 길 안내를 썼다. 성문 앞 (`evidence/016/phone-passage-gate.png`)에서는 직접 걸어 들어갔다. 다섯 화면에서 각 20개 시점의 표식·안내와 지정된 조작 버튼·알림 간 겹침은 없었다.
- 구현 중 나뭇잎에 가린 장면 (`evidence/016/blocked-phone-passage-back-walk.png`)과 신전 깃발에 가린 장면 (`evidence/016/blocked-phone-passage-transfer-walk.png`)을 보존했다. 최종 빌드의 꽃나무 아래 (`evidence/016/phone-passage-back-walk.png`)와 신전 경유 구간 (`evidence/016/phone-passage-transfer-walk.png`)에서 여행자를 확인했다.
- 로직 테스트 40건이 통과했다. 출발점·착륙 지점·신전에서 발판까지 65개 경로, 길 안내 중 이동·점프·목표 변경과 해제를 검사했다. 기존 완주·재시작 (`evidence/016/browser.json`), 첫 착륙과 점프 (`evidence/016/phone-approach.json`), 고리 조종 18회 (`evidence/016/wing-check.json`), 추천 항로 (`evidence/016/auto.json`), PC 고리 재도전 (`evidence/016/pins.json`)과 터치 재도전 (`evidence/016/phone-pins.json`), PC (`evidence/016/finale.json`)와 모바일 (`evidence/016/phone-finale.json`) 각각 3회 연속 엔딩을 확인했다. 최종 실행에서 페이지·콘솔 오류와 외부 요청은 없었다.

이 폴더에서 `node build.mjs`, `node --test test.mjs`, `node browser.mjs`, `node passage.mjs`로 재현한다. `passage.mjs`에 `--phone`, `--tiny`, `--wide`, `--short` 중 하나를 붙이면 해당 크기의 터치 조작으로 실행한다. [회차별 기록](../../03/progress/turns.jsonl)에 고정 구도와 상세 장면을 연결했다.

### 조작

WASD·방향키 또는 왼쪽 스틱으로 이동하고 드래그·Q/E로 둘러본다. Space·터치 ↑로 점프하고 길게 눌러 활공한다. 금빛 화살표가 수정을 가리킬 때 이동을 놓고 한 번 누르면 수정까지 뛴다. F·표식을 짧게 누르면 목표를 향하고, 발판·동전 안내 중 길게 누르면 따라 걷는다. 비행 중에는 A/D·←/→·스틱으로 고리를 겨냥한다. Tab·Map은 지도, C는 동전 추적, R은 복귀, M은 음소거, Esc·P는 일시정지, 완주 후 Enter는 계속 탐험이다.

### 공개 용량과 제한사항

공개 파일 **6개 합계 158,851바이트**, 최대 파일은 **game.js 91,075바이트**다. game.css 26,396바이트, index.html 5,298바이트, lilita-one.woff2 10,672바이트, nunito.woff2 16,520바이트, fonts.txt 8,890바이트다. 이전 회차보다 2,043바이트 늘었다. 초기 요청 5개는 149,961바이트이고, HTML·CSS·JS에 로컬 gzip을 적용한 글꼴 포함 추정치는 77,958바이트다. 배포와 실제 전송량 측정은 하지 않았다.

WebGL 2가 필요하다. 저장은 같은 사이트와 브라우저의 localStorage 한 슬롯이다. 휴대폰은 Chrome 터치 에뮬레이션으로 검증했고 실기기와 타 브라우저는 미검증이다. 가까운 물체를 가릴 때 가장자리에 작은 점 무늬가 보일 수 있다. 성문에 가까워지면 표식이 사라져 마지막 진입 방향은 직접 맞춰야 한다.

## 15차 · 첫 착륙과 세 신전의 점프 · 2026-12-12 KST

[게임 실행](../../../public/games/03/index.html) · [14차 첫 비행](progress/014.webp) · [15차 첫 비행](progress/015.webp) · 변경 전 착륙 (`evidence/015/old-approach-56.png`) · [변경 후 착륙](evidence/015/approach-56.webp) · 수정 획득 (`evidence/015/approach-68.png`)

첫 착륙 시 신전 아치와 붉은 성의 깃발까지 보이도록 카메라가 좁아지는 시점을 늦췄다. 세 신전에서 아직 얻지 않은 수정을 향해 3.65m 안에 서면 금빛 화살표와 **Leap to crystal**이 나타난다. 이동 입력을 놓고 Space 또는 터치 ↑를 한 번 누르면 기존 점프 궤적으로 신전에 오른다. 착륙 직전의 점프를 최대 0.16초 기억하고 중간에 방향을 입력하면 직접 조종으로 돌아간다. 기둥이나 나무로 진입로가 막히거나 동전·고리를 추적 중일 때는 점프 보조가 켜지지 않는다.

### 플레이 검증

- Chrome 158에서 변경 전 키보드 (`evidence/015/old-approach.json`)와 터치 (`evidence/015/old-phone-approach.json`) 모두 첫 착륙 뒤 점프만 누르면 제자리 점프 (`evidence/015/old-approach-62.png`)로 끝났다. 변경 후 1280×720 (`evidence/015/approach.json`), 390×844 (`evidence/015/phone-approach.json`), 320×568 (`evidence/015/tiny-approach.json`), 844×390 (`evidence/015/wide-approach.json`), 568×320 (`evidence/015/short-approach.json`)에서 네 가지 입력을 각각 비교했다. 착륙 후, 착륙 한 프레임 전, 고리 획득 직후 (`evidence/015/phone-approach-ring.png`)의 15회는 1/3과 저장값을 확인했다. 착륙 여섯 프레임 전의 5회는 0/3을 유지했다. 재생 간격은 60ms다.
- PC 키보드 (`evidence/015/shrines.json`)와 터치 스틱·↑만 사용한 세로 (`evidence/015/phone-shrines.json`), 작은 세로 (`evidence/015/tiny-shrines.json`), 가로 (`evidence/015/wide-shrines.json`), 작은 가로 (`evidence/015/short-shrines.json`)에서 각각 382프레임에 걸쳐 세 수정을 모으고 성에 들어갔다. 15번의 신전 접근에서 점프 안내와 조작 버튼·동료 안내·저장 알림의 겹침은 없었다. 겹치던 동료 안내 (`evidence/015/old-phone-shrines-2.png`)를 분리하고 Rose (`evidence/015/phone-shrines-2.png`)와 Amber (`evidence/015/phone-shrines-3.png`)에서 확인했다.
- 첫 비행 49번째 인덱스에서 깃발과 목적지 안내가 겹치던 세로 화면 (`evidence/015/old-phone-vista-49.png`)과 가로 화면 (`evidence/015/old-wide-vista-49.png`)에 각각 51px (`evidence/015/phone-vista-49.png`)과 36px (`evidence/015/wide-vista-49.png`)의 여백이 생겼다. PC (`evidence/015/vista.json`), 세로 (`evidence/015/phone-vista.json`), 가로 (`evidence/015/wide-vista.json`)의 42~56 프레임에서 안내 하단부터 화면 중앙의 첫 붉은 픽셀까지 최소 간격은 순서대로 18px, 25px, 21px였다.
- 기존 방향 점프 완주·재시작 (`evidence/015/browser.json`), 9개 화면의 고리 조종 18회 (`evidence/015/wing-check.json`), 고리 8개 수집과 복원 (`evidence/015/phone-wind.json`), PC (`evidence/015/finale.json`)와 모바일 (`evidence/015/phone-finale.json`) 3회 연속 엔딩을 확인했다. 페이지·콘솔 오류와 외부 요청은 없었다. 로직 테스트 38건이 통과했다. 신전 주변 864개 위치 중 진입이 막힌 64개에서는 보조를 표시하지 않았고, 표시된 800개에서는 각 수정을 한 번씩 획득했다.

이 폴더에서 `node build.mjs`, `node --test test.mjs`, `node browser.mjs`, `node approach.mjs`, `node approach.mjs --tour`로 재현한다. 두 가지 접근 테스트는 각각 `--phone`, `--tiny`, `--wide`, `--short`를 지원한다. 카메라 비교에는 `node skyflight.mjs`와 그 명령의 `--phone`, `--wide` 변형을 사용했다. 회차별 화면과 기록은 [진행 로그](../../03/progress/turns.jsonl)에 있다.

### 조작

WASD·방향키 또는 왼쪽 스틱으로 이동하고 드래그·Q/E로 둘러본다. Space 또는 터치 ↑로 점프하고 길게 눌러 활공한다. 금빛 화살표가 수정을 가리킬 때 이동 입력을 놓고 한 번 누르면 수정까지 뛴다. 파란 발판에서 자동 이륙하면 A/D·←/→ 또는 스틱으로 고리를 겨냥한다. F 또는 표식은 목표 바라보기, 동전·고리 추적 중 길게 누르면 경로 따라가기다. Tab·Map은 지도, C는 동전 추적, R은 복귀, M은 음소거, Esc·P는 일시정지, 완주 후 Enter는 계속 탐험이다.

### 공개 용량과 제한사항

공개 파일 **6개 합계 156,808바이트**, 최대 파일은 **game.js 90,194바이트**다. game.css 25,234바이트, index.html 5,298바이트, lilita-one.woff2 10,672바이트, nunito.woff2 16,520바이트, fonts.txt 8,890바이트다. 14차보다 2,394바이트 증가했다. 초기 요청 5개는 147,918바이트이며 HTML·CSS·JS를 로컬에서 gzip으로 압축한 글꼴 포함 추정치는 77,267바이트다. Cloudflare 배포와 실제 전송량 측정은 하지 않았다.

WebGL 2가 필요하며 저장은 같은 브라우저와 사이트의 localStorage 한 슬롯이다. 모바일은 Chrome 터치 에뮬레이션에서 검증했고 실기기와 타 브라우저는 미검증이다. 점프 보조는 수정이 주 목표일 때 정면 약 ±27.5도 안에서 동작한다. 첫 수정 획득 직후 다음 발판을 찾을 때 시야가 어떻게 바뀌는지 다음에 살펴본다.

## 14차 · 비행 방향과 고리 통과 피드백 · 2026-12-12 KST

[게임 실행](../../../public/games/03/index.html) · [13차 첫 비행](progress/013.webp) · [14차 첫 비행](progress/014.webp) · 회전 중 정렬 (`evidence/014/wind-bank.png`) · [첫 고리 통과](evidence/014/wind-caught-1.webp) · 무지개 날개 (`evidence/014/wind-prism.png`)

비행 중 하단 눈금의 흰 마름모는 여행자의 좌우 위치, 원은 고리의 위치다. 실제 통과 판정과 같은 범위에 들어오면 고리와 눈금이 민트색으로 변하고 **On course**가 표시된다. 이때 손을 놓아도 방향이 유지된다. 고리를 통과하면 금빛 조각과 별이 퍼지고 체크 표시와 함께 수집 수가 올라간다. 지도에서 추적하던 고리를 놓치면 반대편에서 재도전하는 안내 (`evidence/014/phone-pins-retry.png`)가 나온다.

날개를 여덟 쌍의 깃털로 만들고 이륙·착륙 때 펼치고 접는 동작과 기울기에 맞춰 날개 끝의 궤적을 조정했다. 고리 하나마다 한 쌍씩 색이 들어오고 모두 모으면 완주 무대 (`evidence/014/finale-8.png`)에서도 여덟 색이 보인다. 세로 화면에서는 펼쳐진 날개의 실제 정점 위치를 계산해 양옆이 잘리지 않게 시야를 넓힌다.

### 브라우저와 로직 검증

- Chrome 158에서 변경 전 키보드 (`evidence/014/old-wind.json`)와 변경 전 터치 (`evidence/014/old-phone-wind.json`)의 첫 비행을 확인했다. 고리와 정렬한 뒤에도 (`evidence/014/old-wind-pass.png`) 왼쪽으로 조종하라는 문구가 유지됐다. 수정 후 키보드 (`evidence/014/wind.json`)와 터치 스틱 (`evidence/014/phone-wind.json`)으로 각각 12회 비행해 8개 모두 통과 전에 정렬 안내, 통과 시 체크와 수집 수, 저장 복원과 초기화를 확인했다. 수정 전 통과 순간 (`evidence/014/old-wind-caught-1.png`)과 [수정 후](evidence/014/wind-caught-1.webp)를 비교할 수 있다.
- 입력 비교 18회 (`evidence/014/wing-check.json`)에서 화면 크기 9종에 같은 키 입력을 재생했다. 정렬 후 키를 놓은 9회는 전부 1/8, 반대로 움직인 9회는 전부 0/8이었다. 각 비행에서 6개 시점을 검사했다. 320×568에서 여행자를 덮던 안내 (`evidence/014/overlap-line-320-release-45.png`)는 스틱과 점프 버튼 사이 (`evidence/014/line-320-release-45.png`)로 옮겼다. 568×320의 알림 겹침 (`evidence/014/overlap-line-568-release-46.png`)을 수정 (`evidence/014/line-568-release-46.png`)하고, 세로 화면에서 잘리던 날개 (`evidence/014/clip-phone-wind-caught-8.png`)를 같은 장면 (`evidence/014/phone-wind-caught-8.png`)에서 다시 확인했다.
- 기본 완주와 재시작 (`evidence/014/browser.json`), PC 고리 재도전 (`evidence/014/pins.json`), 터치 고리 재도전 (`evidence/014/phone-pins.json`), PC 3회 완주 (`evidence/014/finale.json`), 모바일 3회 완주 (`evidence/014/phone-finale.json`), 지도 크기 10종 (`evidence/014/layout.json`)을 검증했다. 최종 실행에서 페이지와 콘솔 오류가 없었다.
- 로직 테스트 35건을 통과했다. 16개 비행 방향의 수집 경계와 재도전 안내, 216가지 세로 화면 투영 조건에서 여행자와 날개 정점의 좌우 여백 4% 이상을 검사했다. 이 폴더에서 `node build.mjs`, `node --test test.mjs`, `node wing-check.mjs`, `node wind-play.mjs`, `node wind-play.mjs --phone`, `node browser.mjs`로 재현한다. 경로 및 완주 검증은 `rings.mjs`와 `finale.mjs`를 Node로 실행하며 각각 `--phone`을 지원한다.

### 조작

WASD·방향키로 이동하고 드래그·Q/E로 시점을 바꾼다. Space 또는 터치 ↑는 점프, 길게 누르면 활공이다. 파란 발판에서 자동 이륙하면 A/D, ←/→ 또는 터치 스틱으로 조종한다. Tab 또는 Map에서 고리를 선택하거나 Hunt Rings로 추천 경로를 시작한다. C는 동전 안내, F는 목표 바라보기, 안내 중 F나 표식을 길게 누르면 길을 따라간다. R은 복귀, M은 음소거, Esc/P는 일시정지다. 완주 후 Enter로 계속 탐험한다.

### 공개 용량과 제한사항

공개 파일 **6개 합계 154,414바이트**, 최대 파일은 **game.js 89,282바이트**다. game.css 23,752바이트, index.html 5,298바이트, lilita-one.woff2 10,672바이트, nunito.woff2 16,520바이트, fonts.txt 8,890바이트다. 초기 요청 5개는 145,524바이트이며, HTML·CSS·JS에 로컬 gzip을 적용한 글꼴 포함 추정치는 76,537바이트다. 13차보다 1,474바이트 늘었다. 외부 파일 요청과 배포는 없었다.

WebGL 2가 필요하다. 저장은 같은 브라우저와 사이트의 localStorage 한 슬롯이다. 휴대폰 검증은 Chrome 에뮬레이션이며 실물 기기와 다른 브라우저는 미검증이다. 터치 스틱 검증은 첫 접근과 고리 조종에 실제 터치 이벤트를 보냈고 발판 사이에서는 키를 사용했다. 첫 비행 후반 착륙 직전 (`evidence/014/phone-vista-49.png`)에는 멀리 있는 성의 첨탑 일부가 목적지 표시 뒤를 지난다.

## 13차 · 지도에서 바람 고리 선택과 추천 항로 · 2026-12-12 KST

[실행 파일](../../../public/games/03/index.html) · [첫 비행 원본](progress/013.webp) · 기존 지도 (`evidence/013/old-ring-map.png`) · [경유지가 있는 고리 선택](evidence/013/pins-transfer.webp) · 세로 화면 (`evidence/013/phone-pins-transfer.png`)

지도에서 금색 별이 있는 고리를 누르면 그 고리를 지나는 발판까지 안내한다. 경유지가 있으면 화살표, 움직이는 금색 점선, 섬 이름으로 순서를 보여 준다. 수집한 고리는 청록색 체크로 바뀐다. **Hunt Rings**는 남은 고리를 전부 모으는 데 필요한 비행 횟수가 가장 적은 경로를 계산한다. 한 고리를 통과할 때마다 다음 구간을 안내하고 놓친 고리는 반대편에서 재도전 (`evidence/013/pins-miss.png`)할 수 있다. 여덟 번째에 무지개 날개를 얻으면 원래 목표 안내로 돌아간다. 고리를 직접 선택하면 해당 고리에 먼저 도달하는 경로를 우선한다.

### 조작

**Tab 또는 Map**으로 지도를 열어 원하는 고리나 **Hunt Rings**를 선택한다. 발판 안내 (`evidence/013/pins-pad-0.png`)가 뜨면 **F**를 길게 누르거나 화면의 섬 이름 표식 (`evidence/013/phone-pins-pad-2.png`)을 길게 눌러 발판까지 이동한다. 이륙 뒤에는 A/D, ←/→ 또는 터치 스틱으로 직접 고리를 통과한다. 지도에서 **Main Quest**를 누르면 안내를 해제한다. 섬을 누르면 동전 추적으로 전환한다.

WASD·방향키로 이동하고 드래그·Q/E로 시점을 바꾼다. Space 또는 터치 ↑는 점프, 길게 누르면 활공이다. C는 동전 안내, 짧게 누른 F는 목표 바라보기, R은 복귀, M은 음소거, Esc/P는 일시정지다. 완주 후 Enter 또는 Keep Exploring으로 수집품을 유지하고 탐험을 이어간다.

### 검증

- Chrome 158에서 동전 30개를 모은 직후 같은 좌표를 눌러 비교했다. 기존 PC (`evidence/013/old-ring-map.json`)와 터치 (`evidence/013/old-phone-ring-map.json`)에서는 지도가 그대로 열려 있었다. 변경 후 PC (`evidence/013/pins.json`)와 터치 (`evidence/013/phone-pins.json`)에서 Blossom Grove 항로가 선택됐다. 이어 Sunwell Ruins에서 Goldleaf Mill을 거쳐 Crownspire로 가는 고리를 지정해 새로고침 후 경로 복원, Main Quest 해제, 재지정, 고리를 놓친 뒤 반대 방향 수집까지 검증했다. 양쪽 모두 10회 비행 후 동전 30개와 고리 8개 (`evidence/013/pins-map-8.png`)가 남았다.
- 새 게임에서 키보드 (`evidence/013/auto.json`)와 터치 표식·스틱 (`evidence/013/phone-auto.json`)으로 각각 9회 비행해 8개를 모았다. 4개 수집 (`evidence/013/auto-map-4.png`)과 마지막 고리 안내 (`evidence/013/phone-auto-map-7.png`)도 확인했다. 추천 경로는 비행 횟수를 기준으로 한다. 걷는 거리나 실제 소요 시간까지 최적화하지는 않는다.
- 화면 크기 10종 (`evidence/013/layout.json`)에서 고리 선택 80회 (`evidence/013/ring-layout.json`)가 모두 성공했다. 세로 3종에서 보였던 선택 표시와 섬 이름의 겹침을 수정한 뒤 320×568 (`evidence/013/ring-layout-320-1.png`), 568×320 (`evidence/013/ring-layout-568-0.png`) 등을 다시 검사했다.
- 기본 완주와 재시작 (`evidence/013/browser.json`), PC 재완주 (`evidence/013/finale.json`), 모바일 재완주 (`evidence/013/phone-finale.json`), 기존 지도 (`evidence/013/atlas.json`), 터치 지도 (`evidence/013/phone-atlas.json`), 저장 복원 (`evidence/013/phone-resume.json`), 기존 스틱 조종 (`evidence/013/phone-wind.json`)을 확인했다. 고리 경로 재생에서 페이지와 콘솔 오류가 없었다. 변경 전과 같은 조작으로 다시 촬영한 첫 비행은 12차와 SHA-256이 같다.
- 로직 테스트 33건이 통과했다. 5개 섬과 수집 조합 256종을 곱한 1,280개 상태에서 추천 구간을 완성 상태부터 역방향으로 계산한 최소 비행 횟수와 대조했다. 출발점과 착륙점에서 각 발판으로 가는 길, 지정한 고리 8개 양방향 재도전, 이전 저장 형식 2종 호환도 검사했다. 재현 명령은 이 폴더에서 `node build.mjs`, `node --test test.mjs`, `node rings.mjs`, `node rings.mjs --auto`, `node ring-layout.mjs`, `node browser.mjs`다. 두 rings 명령 모두 `--phone`을 추가할 수 있다.

### 공개 용량과 제한사항

공개 파일 **6개 합계 150,450바이트**, 최대 파일 **game.js 86,930바이트**다. game.css 22,179바이트, index.html 5,259바이트, lilita-one.woff2 10,672바이트, nunito.woff2 16,520바이트, fonts.txt 8,890바이트다. 초기 요청 5개는 141,560바이트이고 HTML·CSS·JS를 로컬 gzip으로 계산한 글꼴 포함 추정치는 75,063바이트로 12차보다 1,401바이트 늘었다. 외부 요청과 배포는 없었다.

WebGL 2가 필요하다. 저장은 같은 사이트와 브라우저의 localStorage 한 슬롯을 사용한다. 모바일 검증은 Chrome 터치 에뮬레이션으로 진행했다. 동전 30개까지 도달하는 사전 이동은 키 입력을 재생했다. 이후 고리 선택과 발판 접근, 비행 조종에는 모바일에서 터치 입력을 사용했다. 실물 휴대폰과 다른 브라우저는 미검증이다.

## 12차 · 완주 무대와 탐험 재개 · 2026-12-12 KST

[게임 실행](../../../public/games/03/index.html) · [첫 비행 원본](progress/012.webp) · 기존 결과창 (`evidence/012/old-finale-8.png`) · [완주 무대](evidence/012/finale-8.webp) · 기존 세로 화면 (`evidence/012/old-phone-finale-8.png`) · 새 세로 화면 (`evidence/012/phone-finale-8.png`)

성문에 도착하면 여행자가 세 크리스털 아래서 손을 흔든다. 함께 찾은 Pip과 Sunny, 동전 30개의 왕관, 바람 고리 8개의 무지개 날개가 실제 수집 상태에 따라 등장한다. 기록판은 가로 화면에서 오른쪽에, 세로 화면에서 무대 아래에 놓인다. 기존 성과 풍차의 3D 모델을 재사용하고, 완주할 때만 무대를 만든다. 이번 변경은 성문 통과 이후에 보인다. 고정 구도의 첫 비행은 최종 빌드에서 다시 촬영했고 11차와 SHA-256이 같다.

### 플레이와 검증

- 완료 직후 **Enter** 또는 **Keep Exploring**으로 수집품을 유지한 채 지도를 연다. 전부 모은 뒤에도 계속 탐험할 수 있다. **Play Again**은 저장된 여정을 지우고 새 게임을 시작한다. **Title Screen**은 시작 화면으로 돌아간다.
- Chrome 158에서 PC (`evidence/012/finale.json`)와 휴대폰 에뮬레이션 (`evidence/012/phone-finale.json`)으로 각각 1,271프레임의 입력을 재생했다. 각 여정의 첫 완주 (`evidence/012/finale-4.png`)는 동전 19개와 고리 4개, 두 번째 (`evidence/012/finale-5.png`)는 30개와 5개, [세 번째](evidence/012/finale-8.webp)는 30개와 8개였다. 세 번 모두 기본 선택이 Keep Exploring이었고 마지막에도 지도에서 30/30과 8/8을 유지했다. 시작 프레임 (`evidence/012/finale-8-start.png`)부터 17프레임이 지난 뒤에도 결과 기록은 그대로였고 연출 영상은 변했다.
- 320×568 (`evidence/012/phone-finale-layout-320.png`), 480×320 (`evidence/012/phone-finale-layout-480.png`), 568×320 (`evidence/012/phone-finale-layout-568.png`), 768×1024 (`evidence/012/finale-layout-768.png`) 등 17개 크기에서 제목은 한 줄이고, 기록판은 화면 안에 있으며 각 버튼 중앙이 입력을 받는 위치인지 검사했다. 실제 여정의 이동은 키 입력, PC의 탐험 재개는 Enter 및 클릭, 모바일의 재개와 섬 선택은 터치로 검증했다.
- 동행 없이 완주 (`evidence/012/victory.png`)와 재시작 (`evidence/012/browser.json`), 동행 새 2마리 (`evidence/012/explore.json`), 지도와 재완주 (`evidence/012/atlas.json`), 터치 지도 (`evidence/012/phone-atlas.json`), PC 저장 복원 (`evidence/012/resume.json`), 모바일 저장 복원 (`evidence/012/phone-resume.json`), 터치 스틱으로 고리 8개 수집 (`evidence/012/phone-wind.json`), 스틱 직후 지도 탭 6회 (`evidence/012/tap.json`)를 점검했다. 완주 재생에서 페이지와 콘솔 오류가 없었다. 로직 테스트 29건이 통과했다.
- 이 폴더에서 `node build.mjs`, `node --test test.mjs`, `node finale.mjs`, `node finale.mjs --phone`, `node browser.mjs`로 주요 검증을 재현한다. 별도 검사는 `atlas.mjs`, `explore.mjs`, `resume.mjs`, `wind-play.mjs --phone`, `tap.mjs`를 Node로 실행한다.

### 조작

WASD·방향키로 이동하고 드래그·Q/E로 시점을 바꾼다. Space를 눌러 점프하고 길게 눌러 활공한다. 파란 발판에서 자동 이륙하면 A/D 또는 ←/→로 고리를 향해 조종한다. Tab이나 Map은 지도, C는 동전 안내, F는 목표 바라보기다. 동전 안내 중 F나 동전 표식을 길게 누르면 길을 따라간다. R은 복귀, M은 음소거, Esc/P는 일시정지다. 터치에서는 스틱과 화면 드래그, ↑를 쓴다.

### 공개 파일과 제한사항

공개 파일 **6개 합계 146,054바이트**, 최대 파일은 **game.js 84,538바이트**다. game.css 20,234바이트, index.html 5,200바이트, lilita-one.woff2 10,672바이트, nunito.woff2 16,520바이트, fonts.txt 8,890바이트다. 초기 요청 5개는 137,164바이트이며 HTML·CSS·JS에 로컬 gzip을 적용한 글꼴 포함 추정치는 73,662바이트다. 지난번 대비 추정 전송량이 2,525바이트 늘었다. 외부 요청은 없었으며 배포하지 않았다.

WebGL 2가 필요하다. 저장은 같은 브라우저와 사이트의 localStorage 한 슬롯이다. 차단 환경에서는 현재 세션에서만 진행 상황이 유지된다. 실물 모바일과 다른 브라우저는 검증하지 않았다. 고정 시간 간격의 입력 재생으로 확인했으며 실제 기기에서의 프레임률은 측정하지 않았다.

## 11차 · 착륙 시야와 터치 스틱 입력 · 2026-12-12 KST

[게임 실행](../../../public/games/03/index.html) · [10차 첫 비행](progress/010.webp) · [11차 첫 비행](progress/011.webp) · 풍차섬 접근 전후 중 이전 화면 (`evidence/011/old-arrival-216.png`) · [수정 후 풍차섬 접근](evidence/011/arrival-216.webp)

Goldleaf Mill 귀환 발판 위를 덮던 소나무를 옮겼다. Windward Point의 참나무와 덤불, Blossom Grove의 벚나무도 착륙 경로에서 벗어나도록 배치했다. 세 나무의 화면상 위치와 실제 충돌 좌표는 같은 값을 사용한다. 밀밭 사이로 돌아오는 길을 내고 풍차 입구에는 해바라기와 등불을 더했다. 하강할 때는 날개 궤적이 짧아지고 카메라에 너무 가까운 불꽃이 작아진다.

### 브라우저 검증

Chrome 158에서 같은 키 입력으로 PC (`evidence/011/arrival.json`)와 세로 화면 (`evidence/011/phone-arrival.json`)에서 각각 12번 착륙했다. 수치 비교는 고정된 화면 중앙 영역에서 짙은 녹색으로 분류한 픽셀의 비율이다. 해당 영역에 들어온 다른 식물과 배경도 포함하므로 여행자의 가시성은 별도로 화면을 대조했다.

| 구간 | 수정 전 | 수정 후 |
| --- | --- | --- |
| 풍차섬 착륙 직전 · PC | 78.84% (`evidence/011/old-arrival-216.png`) | [2.18%](evidence/011/arrival-216.webp) |
| 풍차섬 착륙 직후 · PC | 61.76% (`evidence/011/old-arrival-218.png`) | 2.97% (`evidence/011/arrival-218.png`) |
| 풍차섬 착륙 직후 · 세로 | 60.77% (`evidence/011/old-phone-arrival-218.png`) | 3.11% (`evidence/011/phone-arrival-218.png`) |
| 출발 섬 복귀 · 세로 | 59.67% (`evidence/011/old-phone-arrival-155.png`) | 20.64% (`evidence/011/phone-arrival-155.png`) |
| 성에서 벚꽃 숲으로 · 세로 | 벚나무가 가리던 신전 (`evidence/011/old-phone-arrival-373.png`) | 분홍 크리스털 확인 (`evidence/011/phone-arrival-373.png`) |
| 성에서 풍차섬으로 · 세로 | 밀밭 (`evidence/011/old-phone-arrival-487.png`) | 착륙 지점과 길 (`evidence/011/phone-arrival-487.png`) |

- Chrome 터치 에뮬레이션에서 스틱을 빠르게 밀었다 놓고 즉시 지도 버튼을 탭했다. 수정 전 (`evidence/011/old-tap.json`)에는 6회 모두 클릭이 전달되지 않았다. 스틱에서 브라우저 기본 터치 처리를 막은 뒤 6회 모두 열렸다 (`evidence/011/tap.json`). 버튼 밖으로 끌거나 입력을 취소하면 열리지 않았다.
- 기존 테스트에서 스틱을 놓기 전에 넣었던 145밀리초 대기를 제거했다. 터치 스틱 (`evidence/011/phone-wind.json`)과 키보드 (`evidence/011/wind.json`) 모두 고리 8개를 모아 무지개 날개를 얻고, 복원과 초기화를 확인했다. 기본 완주와 재시작 (`evidence/011/browser.json`), 동전 30개 재완주 (`evidence/011/atlas.json`), 터치 환경 재완주 (`evidence/011/phone-atlas.json`), 저장 복원 (`evidence/011/resume.json`), 지도 크기 10종 (`evidence/011/layout.json`)도 확인했다. 최종 재생에서 페이지·콘솔 오류는 없었다.
- 이동한 나무의 위치와 충돌 일치, 발판 및 접근 경로와의 간격을 포함한 로직 테스트 28건이 통과했다. 이 폴더에서 `node --test test.mjs`, `node landing.mjs`, `node tap.mjs`, `node browser.mjs`, `node wind-play.mjs`, `node atlas.mjs`, `node resume.mjs`, `node layout.mjs`로 재현한다. landing, wind-play, atlas, resume에는 `--phone` 옵션이 있다.

### 조작

WASD·방향키로 이동하고 드래그·Q/E로 시점을 바꾼다. Space를 눌러 점프하고 길게 눌러 활공한다. 파란 발판에서 이륙한 뒤 A/D 또는 ←/→로 바람 고리를 향해 조종한다. Tab 또는 Map은 지도, C는 동전 안내, F는 목표 바라보기, 안내 중 F나 동전 표식 길게 누르기는 따라가기다. R은 복귀, M은 음소거, Esc/P는 일시정지다. 터치에서는 스틱과 화면 드래그, 오른쪽 ↑를 사용한다.

### 공개 파일과 제한사항

공개 파일 **6개 합계 139,347바이트**, 최대 파일 **game.js 80,832바이트**다. game.css 17,246바이트, index.html 5,187바이트, lilita-one.woff2 10,672바이트, nunito.woff2 16,520바이트, fonts.txt 8,890바이트다. 초기 요청 5개 합계는 130,457바이트다. 글꼴 이외의 초기 파일에 로컬 gzip을 적용하면 글꼴 포함 71,137바이트다. 배포하지 않았다.

WebGL 2가 필요하다. 저장은 같은 브라우저와 사이트의 localStorage 한 슬롯을 사용한다. 실물 모바일과 다른 브라우저는 미검증이다. 고리 조종과 지도 탭에는 터치 이벤트를 사용했으며 착륙 비교용 경로는 키 입력을 재생했다. 수동 시점의 모든 방향에서 나무나 건물이 시야를 가리지 않는다고 보장할 수는 없다.

## 10차 · 바람 고리 8개와 무지개 날개 · 2026-12-12 KST

[게임 실행](../../../public/games/03/index.html) · [9차](progress/009.webp) · [10차 첫 비행](progress/010.webp) · 왼쪽 조종 (`evidence/010/wind-bank.png`) · 첫 고리 통과 (`evidence/010/wind-caught-1.png`) · [모든 고리 수집 후 같은 항로](evidence/010/wind-prism.webp)

비행 중 상체와 양 날개가 좌우로 기울고 날개 끝의 빛이 실제 비행 경로를 따라간다. 항로마다 황금색 바람 고리가 하나 있다. 어느 방향으로 통과해도 같은 항로의 고리는 한 번만 기록된다. 고리를 놓쳐도 기존 지점으로 자동 착륙하고 크리스털 수집과 완주를 계속할 수 있다. 날개 끝부터 색이 차오르며 8개를 모으면 **Prism Wings**와 무지개 비행 궤적을 얻는다. Sky Atlas (`evidence/010/wind-half.png`)에서는 남은 항로에 금색 고리가 보이고, 완료하면 청록색 체크 표시 (`evidence/010/wind-full.png`)로 바뀐다.

### 조작

- 파란 발판에서 이륙한 뒤 고리 쪽으로 **A/D 또는 ←/→**를 누른다. 터치에서는 왼쪽 스틱 (`evidence/010/phone-wind-bank.png`)을 해당 방향으로 민다. 항로 끝에서 원래 착륙 지점으로 돌아온다.
- WASD·방향키로 이동하고 드래그·Q/E로 시점을 돌린다. Space로 점프하고 길게 눌러 활공한다. 터치에서는 스틱과 드래그, ↑ 버튼을 사용한다.
- Tab 또는 Map으로 지도를 연다. C로 동전 안내를 전환하고 F로 목표를 바라본다. 안내 중 F나 동전 표식을 길게 누르면 따라간다. R은 복귀, M은 음소거, Esc/P는 일시정지다. 동전 30개 수집 후에도 고리가 남아 있으면 Keep Exploring (`evidence/010/phone-end-30.png`)으로 계속 탐험할 수 있다.

### 브라우저 검증

- Chrome 158에서 키보드 (`evidence/010/wind.json`)와 390×844 터치 에뮬레이션 (`evidence/010/phone-wind.json`)으로 각각 653프레임, 12회 비행을 재생했다. 서로 다른 항로의 고리 8개를 얻고 무지개 날개 (`evidence/010/phone-wind-prism.png`)로 출발 섬에서 다시 비행했다. 두 환경에서 새로고침 후 8개 복원 (`evidence/010/wind-resume.png`), 새 게임 0개를 확인했다. 모바일에서 첫 발판 접근과 고리 8개 조종은 실제 터치 이벤트로, 나머지 육상 이동은 키 입력으로 재생했다.
- 기본 완주 (`evidence/010/browser.json`)는 비행 5회와 크리스털 3개를 거쳐 재시작까지 통과했다. 데스크톱 (`evidence/010/atlas.json`)과 터치 환경 (`evidence/010/phone-atlas.json`)에서 고리 없이 동전 19개로 완주하고 30개로 재완주했다. 저장 복원 (`evidence/010/resume.json`)과 터치 환경 복원 (`evidence/010/phone-resume.json`)도 확인했다. 최종 브라우저 재생에서 페이지·콘솔 오류가 없었다.
- 화면 크기 10종 (`evidence/010/layout.json`)에서 지도 버튼을 확인하고 작은 세로 (`evidence/010/atlas-320w.png`)와 가로 (`evidence/010/atlas-568w.png`) 화면을 검토했다. 좌우 조종·반대 입력·미입력·중복 수집에 대한 비행 방향 16종의 착륙과 9차 저장 데이터 호환을 포함해 로직 테스트 27건이 통과했다.
- 재현 명령은 `node --test test.mjs`, `node wind-play.mjs`, `node browser.mjs`, `node atlas.mjs`, `node resume.mjs`, `node layout.mjs`, `node skyflight.mjs`다. wind-play, atlas, resume, skyflight에 `--phone`을 붙여 세로 화면을 확인한다.

### 공개 파일과 제한사항

공개 파일 **6개 합계 138,060바이트**, 최대 파일 **game.js 79,545바이트**다. game.css 17,246바이트, index.html 5,187바이트, lilita-one.woff2 10,672바이트, nunito.woff2 16,520바이트, fonts.txt 8,890바이트다. 초기 5개 요청은 129,170바이트다. 글꼴은 그대로 두고 나머지 초기 파일에 로컬 gzip을 적용하면 합계 70,608바이트다. 추가 외부 요청이나 배포는 없었다.

WebGL 2와 같은 사이트의 브라우저 저장 공간을 사용한다. 저장은 한 슬롯이며 기기 간 동기화가 없다. 비행 중에는 좌우로만 움직이고 자동 착륙한다. 초기에 터치 스틱을 순간적으로 튕기는 재생에서 바로 다음 지도 탭이 클릭으로 이어지지 않았다. 스틱을 실제 시간 145밀리초 이상 유지한 최종 재생에서는 지도와 초기화 조작까지 통과했다. 실물 모바일과 다른 브라우저는 미검증이다. Goldleaf Mill에 도착할 때 일부 시점에서 나무가 화면을 크게 가린다.

## 9차 · 첫 비행에서 보이는 성과 구름 · 2026-12-12 KST

[게임 실행](../../../public/games/03/index.html) · [8차](progress/008.webp) · [9차 같은 순간 1280×720](progress/009.webp) · 출발 전 (`evidence/009/play.png`) · 상승 중 (`evidence/009/glide-37.png`) · 착륙 직전 (`evidence/009/glide-49.png`)

Windward Point에서 북쪽을 바라보면 첫 비행의 출발과 상승 구간에 성의 깃발까지 보인다. 시야각과 카메라 높이는 화면 크기와 비행 위치에 맞추고, 착륙 직전에는 신전과 착지 표식으로 시선을 돌린다. 세로 화면에서는 여행자의 몸을 가리던 이동 안내를 터치 스틱 바로 위로 내렸다. 구름의 윗면과 밑면에 다른 색을 입히고 멀리 보이는 바위섬 두 곳에 침엽수와 폭포를 배치했다. 이 바위섬들은 배경으로만 쓰인다.

### 브라우저 검증

Chrome 158에서 같은 입력과 프레임 간격으로 촬영했다. 아래 값은 각 스크린샷 중앙에서 처음 보이는 붉은 픽셀의 높이에서 목적지 안내 하단의 높이를 뺀 값이다. 첫 비행의 41번 프레임은 이미지로 깃발 위치를 대조했다.

| 화면 | 이전 | 9차 | 41번 프레임 간격 | 출발부터 정점까지 9개 표본의 최소 간격 |
| --- | --- | --- | ---: | ---: |
| 1280×720 | 지붕 잘림 (`evidence/009/old-vista-41.png`) | [첫 비행](progress/009.webp) | 22 px | 18 px (`evidence/009/vista.json`) |
| 390×844 | 첨탑과 표지 겹침 (`evidence/009/old-phone-vista-41.png`) | 세로 (`evidence/009/phone-vista-41.png`) | 33 px | 30 px (`evidence/009/phone-vista.json`) |
| 844×390 | 지붕 잘림 (`evidence/009/old-wide-vista-41.png`) | 가로 (`evidence/009/wide-vista-41.png`) | 22 px | 21 px (`evidence/009/wide-vista.json`) |

- 세로 화면 출발 (`evidence/009/phone-vista-11.png`)에서는 이동 안내가 y=699부터 표시된다. 지도 화면 10종 (`evidence/009/layout.json`)에서 선택 버튼의 가림이 없었다.
- 기본 경로 (`evidence/009/browser.json`)에서 비행 5회, 크리스털 3개, 동전 8개로 완주하고 재시작했다. 낙하 후 동전 유지, 성문 잠금, 터치 점프와 일시정지를 확인했다. 데스크톱 (`evidence/009/atlas.json`)과 터치 에뮬레이션 (`evidence/009/phone-atlas.json`)에서 각각 1,038프레임 동안 첫 완주 후 탐험을 이어 동전 30개로 왕관을 얻고 재완주했다. 새 탭 복원도 확인했다. 페이지·콘솔 오류가 없었다.
- 저장 (`evidence/009/resume.json`)과 터치 환경 복원 (`evidence/009/phone-resume.json`)에서 비행 중 새로고침 후 동전 11개와 크리스털 2개가 유지됐다. 동전 추적 (`evidence/009/phone-trail.json`)으로 Sunny를 깨웠다. 로직 테스트 25건이 통과했다.
- 이 폴더에서 `node skyflight.mjs`를 실행한다. 세로와 가로 화면은 각각 `--phone`, `--wide`를 붙인다. 그 밖의 검증은 `node --test test.mjs`, `node browser.mjs`, `node atlas.mjs`, `node resume.mjs`, `node trail.mjs`, `node layout.mjs`를 사용한다.

### 조작

WASD 또는 방향키로 이동하고 파란 발판을 밟으면 자동으로 비행한다. 드래그·Q/E로 시점을 바꾸고 Space로 점프하거나 길게 눌러 활공한다. Tab 또는 Map으로 지도를 연다. C는 동전 안내, F는 목표 바라보기, 동전 추적 중 F 또는 표식 길게 누르기는 따라가기다. R은 복귀, M은 음소거, Esc/P는 일시정지다. 터치는 스틱·화면 드래그·↑를 사용한다. 저장된 게임은 Continue로 이어간다.

### 공개 파일과 제한사항

공개 파일 **6개 합계 134,037바이트**, 최대 파일 **game.js 76,015바이트**다. game.css 16,856바이트, index.html 5,084바이트, lilita-one.woff2 10,672바이트, nunito.woff2 16,520바이트, fonts.txt 8,890바이트다. 초기 요청은 로컬 파일 5개, 합계 125,147바이트다. 글꼴을 제외한 초기 파일의 gzip 압축을 가정한 전송량은 글꼴 포함 68,916바이트다. 배포하지 않았다.

WebGL 2가 필요하다. 착륙 직전이나 수동으로 카메라를 돌렸을 때는 성의 상단이 화면에서 벗어날 수 있다. 하강 중에는 붉은 픽셀이 다른 물체일 수 있어 간격 검증에서 제외했다. 저장은 같은 브라우저와 사이트의 localStorage 한 슬롯이며 기기 간 동기화가 없다. 모바일은 Chrome 에뮬레이션에서 키 입력으로 이동하고 터치로 메뉴와 점프를 검증했다. 실물 기기와 다른 브라우저는 미검증이다.

## 8차 · 자동 저장과 마지막 착륙 지점에서 이어하기 · 2026-12-12 KST

[게임 실행](../../../public/games/03/index.html) · [7차](progress/007.webp) · [같은 구도 1280×720](progress/008.webp) · 착륙 직전 (`evidence/008/glide-49.png`) · 이어하기 화면 (`evidence/008/after-refresh.png`) · 왕관과 두 동행 새 (`evidence/008/crown-title.png`)

비행 중에 보이는 날개 표식 한 쌍과 원은 실제 착륙 지점을 나타낸다. 착륙과 수집, 목적지 변경, 일시정지 시 이 브라우저의 저장 공간에 진행 상황을 기록한다. 플레이 도중에는 12초 간격으로 경과 시간도 갱신한다. 이동 중 브라우저를 나가면 마지막으로 안전하게 착륙한 섬에서 이어간다. 제목 화면에서 섬 이름과 수집 개수를 확인할 수 있고, 모은 새와 왕관도 여행자 옆에 나타난다.

### 조작

**Continue**로 이어가고 **New Game**을 선택한 뒤 새 게임 시작을 확정 (`evidence/008/replace-confirm.png`)하면 기존 기록이 초기화된다. 완주 결과의 **Play Again**은 즉시 새 게임을 시작한다. WASD 또는 방향키로 이동하고 드래그·Q/E로 시점을 바꾼다. Space로 점프·활공한다. Tab 또는 Map으로 지도 열기, C로 동전 안내 전환, F로 방향 맞추기, 동전 안내 중 F나 표식을 길게 눌러 이동하기, R로 복귀, M으로 음소거, Esc/P로 일시정지한다. 터치에서는 스틱·화면 드래그·오른쪽 ↑ 버튼을 이용한다.

### 브라우저 검증

- 기존 버전 (`evidence/008/old-resume.json`)은 벚꽃 숲에서 비행 중 (`evidence/008/interrupted.png`) 새로고침하면 동전 11개와 크리스털 2개가 사라졌다. 수정 후 데스크톱 (`evidence/008/resume.json`)과 390×844 터치 에뮬레이션 (`evidence/008/phone-resume.json`)에서 [Pip과 수집 상태](evidence/008/restored.webp)를 복원했다. 새 게임을 취소하면 기록이 남았고 확정하면 초기화됐다. 탭을 닫고 다시 열어도 Windward Point 목적지가 유지됐다.
- Chrome 158에서 기본 완주와 재시작 (`evidence/008/browser.json`)을 확인했다. 데스크톱 (`evidence/008/atlas.json`)과 모바일 에뮬레이션 (`evidence/008/phone-atlas.json`)에서 19개로 완주한 뒤 30개를 모두 모아 재완주했다. 같은 브라우저의 별도 탭에서 성, 왕관, 새 두 마리와 크리스털 세 개 (`evidence/008/phone-crown-resumed.png`)를 확인했다. 페이지 오류와 콘솔 오류는 없었다.
- 저장 공간 접근을 차단한 Chrome에서는 Session only (`evidence/008/session-only.png`)가 표시됐다. 제목 화면에서 돌아오면 동전 3개가 유지됐고 새로고침하면 초기화됐다. 로직 테스트 25건이 통과했다. 착륙 경로 16개와 초기 지점, 동전 30개 각각의 복구, 손상된 기록과 저장 용량 초과를 포함한다. 화면 크기 10종 (`evidence/008/layout.json`)의 지도 조작부도 확인했다.
- 이 폴더에서 `node --test test.mjs`, `node browser.mjs`, `node resume.mjs`, `node atlas.mjs`, `node layout.mjs`로 재현한다. resume과 atlas에는 `--phone` 옵션이 있다.

### 공개 파일과 제한사항

공개 파일 6개 합계는 **132,372바이트**이고 최대 파일은 **game.js 74,690바이트**다. game.css 16,516바이트, index.html 5,084바이트, lilita-one.woff2 10,672바이트, nunito.woff2 16,520바이트, fonts.txt 8,890바이트다. 초기 요청 5개는 123,482바이트이며 로컬 gzip 계산값은 68,149바이트다. 배포하지 않았다.

WebGL 2가 필요하다. 저장은 같은 사이트와 브라우저 프로필의 localStorage 한 슬롯을 사용한다. 기기 간 동기화가 없고, 여러 탭에서 동시에 플레이하면 마지막 저장이 앞선 기록을 덮어쓸 수 있다. 사이트 데이터 삭제 또는 저장 차단 시 영구 보존되지 않는다. 실물 모바일과 다른 브라우저는 미검증이며 모바일 테스트의 이동은 키 입력을 재생했다.

## 7차 · 다섯 섬의 지도와 하늘 왕관 · 2026-12-12 KST

[게임 실행](../../../public/games/03/index.html) · [이전 비행](progress/006.webp) · [같은 구도 1280×720](progress/007.webp) · [Sky Atlas](evidence/007/atlas-19.webp) · 왕관 획득 (`evidence/007/journey-958.png`) · 성으로 돌아가는 비행 (`evidence/007/journey-1008.png`)

**Sky Atlas**는 실제 게임의 섬 모델과 발판 연결 정보를 재사용한다. 섬별 동전 수와 남은 동전 위치, 현재 위치, 비행 경로를 보여 준다. 목적지를 선택하면 필요한 환승 발판을 안내하고 도착 후 해당 섬의 동전 길을 표시한다. 다섯 섬 모두에서 이용할 수 있다. 성문을 통과한 뒤에도 동전이 남아 있으면 **Keep Exploring**으로 체크포인트에서 수집을 이어갈 수 있다. 동전 30개를 모두 모으면 여행자가 **Sky Crown**을 쓴다.

### 조작

Tab 또는 Map으로 지도를 열고 섬 이름을 누른다. Esc나 ×로 닫고 Main Quest로 기본 목표에 복귀한다. C는 현재 섬의 동전 안내를 전환한다. F 또는 표식을 짧게 눌러 방향을 맞추고, 동전 안내 중에는 길게 눌러 한 개까지 이동한다. WASD·방향키로 이동, 드래그·Q/E로 시점 조절, Space로 점프·활공, R로 복귀, M으로 음소거, Esc/P로 일시정지한다. 터치에서는 스틱과 오른쪽 ↑ 버튼을 이용한다.
### 검증

Chrome 158에서 기본 경로 (`evidence/007/browser.json`)로 크리스털 3개, 동전 8개로 완주하고 재시작했다. 데스크톱 (`evidence/007/atlas.json`)과 390×844 터치 에뮬레이션 (`evidence/007/phone-atlas.json`)에서 각각 1,038프레임의 입력을 재생했다. 첫 완주 시 19개 (`evidence/007/end-19.png`)에서 성, 출발 섬, 중앙 유적을 선택해 30개 수집 (`evidence/007/atlas-complete.png`)과 재완주 (`evidence/007/end-30.png`), 새 게임 초기화를 확인했다. 페이지·콘솔 오류는 없었다. 모바일 지도 선택은 터치로, 이동은 키 입력으로 검증했다.
### 화면 점검

화면 크기 10종 (`evidence/007/layout.json`)에서 지도 열기·닫기와 섬 버튼의 중심 좌표, 상단 조작부 간격과 하단 겹침을 확인했다. 320×568 (`evidence/007/atlas-320w.png`) · 568×320 (`evidence/007/atlas-568w.png`) · 390×844 (`evidence/007/phone-atlas-19.png`)
### 재현

`node --test test.mjs` 21건 통과. 브라우저 테스트는 `node browser.mjs`, `node atlas.mjs`, `node atlas.mjs --phone`, `node layout.mjs`를 사용한다.
### 용량

공개 파일 6개 **125,640바이트**, 최대 파일 **game.js 70,495바이트**. 나머지는 game.css 14,351바이트, index.html 4,712바이트, lilita-one.woff2 10,672바이트, nunito.woff2 16,520바이트, fonts.txt 8,890바이트다. 초기 5개 요청은 116,750바이트, 로컬 gzip 계산값은 65,747바이트다. 배포하지 않았다.
### 제한

WebGL 2가 필요하다. 실물 모바일과 다른 브라우저는 미검증이다. 섬 사이의 발판까지는 직접 이동하고 높은 단상은 점프로 넘어야 한다. 이어하기와 왕관은 현재 게임에만 적용되며 새로고침하면 초기화된다.

## 6차 · 동전까지 이어지는 금빛 길과 근접 시야 · 2026-12-12 KST

[게임 실행](../../../public/games/03/index.html) · [5차 비행](progress/005.webp) · [6차 같은 구도 1280×720](progress/006.webp) · 풍차 앞 길 안내 (`evidence/006/mill-facing.png`) · 세로 화면 (`evidence/006/phone-bend-1-22.png`) · 완주 (`evidence/006/explorer-end.png`)

Blossom Grove와 Goldleaf Mill에 섬의 지형과 충돌 범위를 바탕으로 동전까지 이어지는 금빛 길을 표시했다. 풍차, 나무, 새 둥지, 단상 윗단과 발판을 돌아간다. 화면의 거리는 굽은 길의 길이다. 카메라가 벽 앞으로 급히 당겨지지 않도록 거리를 제한하고, 여행자 앞을 가리는 물체 일부에 점무늬 투명 효과를 적용했다. 중앙 유적의 분홍색과 주황색 깃발, 바닥의 표식은 각각 벚꽃 숲과 풍차 방향이다.

### 조작

WASD 또는 방향키로 이동하고 드래그나 Q/E로 시점을 돌린다. Space로 점프하고 길게 눌러 활공한다. F 또는 목표 표식을 누르면 다음 목표를 바라본다. C 또는 새 버튼으로 동전 안내를 켠 상태에서 **F 또는 동전 표식을 길게 누르면 한 개까지 길을 따라 걷는다**. 누르기를 멈추거나 이동·점프·시점 조작으로 취소할 수 있다. R로 체크포인트 복귀, M으로 음소거, Esc/P로 일시정지한다. 터치에서는 왼쪽 스틱과 화면 드래그, 오른쪽 ↑ 버튼을 사용한다.

### 검증과 한계

- 변경 전 Chrome에서 풍차 앞 (`evidence/006/old-mill-facing.png`)에서 F로 목표를 바라보고 앞으로 걸었을 때 시야가 가려졌고 (`evidence/006/old-bend-0-16.png`) 동전 17개를 보유한 채 추락 후 복귀 (`evidence/006/old-trail.json`)했다. 같은 위치에서 새 안내를 사용하면 [풍차를 돌아](evidence/006/bend-0-16.webp) 18개와 19개를 차례로 달성하고 Sunny가 합류 (`evidence/006/trail-end.png`)했다. 키보드 (`evidence/006/trail.json`)와 390×844의 표식 길게 누르기 (`evidence/006/phone-trail.json`)를 각각 검증했다.
- Chrome 158의 기본 경로 (`evidence/006/browser.json`)에서 5회 비행, 동전 8개와 크리스털 3개, 성문 진입과 재시작을 확인했다. 탐험 경로 (`evidence/006/explore.json`)와 세로 화면 (`evidence/006/phone-explore.json`)에서는 동전 19개와 새 두 마리로 완주하고 재시작했다. 브라우저 페이지·콘솔 오류는 0건이었다.
- `node --test test.mjs`에서 18건이 통과했다. 두 섬의 지상 출발 위치와 목표 동전을 조합한 4,095개 표본을 게임 물리 코드로 재생해 추락·발판 발동 없이 수집을 확인했다. 브라우저 검증은 `node browser.mjs`, `node explore.mjs`, `node trail.mjs`로 재현한다. 뒤의 두 명령은 `--phone`을 지원한다.
- 동전 길 안내는 새가 잠든 두 섬의 지상 이동에 한정된다. 가림 처리 경계에서 점무늬가 보일 수 있다. WebGL 2가 필요하며 실물 모바일, 다른 브라우저와 음향은 미검증이다. 모바일은 터치 에뮬레이션이며 풍차 앞까지는 키 입력을 재생했다.

공개 파일 6개는 **115,878바이트**, 최대 파일은 **game.js 65,612바이트**다. game.css 10,428바이트, index.html 3,756바이트, lilita-one.woff2 10,672바이트, nunito.woff2 16,520바이트, fonts.txt 8,890바이트다. 최초 요청 5개는 압축 전 106,988바이트로 로컬 gzip 계산값은 62,544바이트다. 배포하지 않았다.

## 5차 · 벚꽃 숲의 Pip과 풍차의 Sunny · 2026-12-12 KST

[게임 실행](../../../public/games/03/index.html) · [이전 비행](progress/004.webp) · [같은 구도 1280×720](progress/005.webp) · Pip 합류 (`evidence/005/pip.png`) · Sunny 합류 (`evidence/005/sunny.png`) · [함께 비행](evidence/005/companions.webp) · 완주 화면 (`evidence/005/explorer-end.png`)

Blossom Grove에서 동전 7개를 모으면 분홍색 Pip이, Goldleaf Mill에서 7개를 모으면 노란색 Sunny가 둥지에서 깨어난다. 새들은 여행자를 따라다니고 활공할 때 양옆으로 퍼진다. 추락해도 동행하며 새 게임을 시작하면 초기화된다. 성문은 이전처럼 크리스털 3개만 있으면 열린다.

- WASD 또는 방향키로 이동하고 드래그나 Q/E로 시점을 돌린다. Space를 짧게 눌러 점프하고 길게 눌러 활공한다. C 또는 새 버튼으로 현재 섬의 가까운 동전 안내 (`evidence/005/coins-east.png`)를 켜고 끈다. F 또는 목표 이름으로 시점을 맞춘다. R은 체크포인트 복귀, M은 음소거, Esc/P는 일시정지다. 터치에서는 왼쪽 스틱과 화면 드래그, 오른쪽 ↑ 버튼을 쓴다.
- Chrome 158에서 기본 경로 (`evidence/005/browser.json`)로 5회 비행하고 동전 8개, 크리스털 3개로 완주한 뒤 재시작했다. 탐험 경로 (`evidence/005/explore.json`)는 544프레임의 키 입력으로 동전 19개와 크리스털 3개를 모았다. C와 마우스 클릭으로 동전 안내를 켰고, 두 섬에서 각각 7개를 모아 새 두 마리가 합류했다. 완주 기록과 재시작을 확인했다. 로직 테스트 16건이 통과했다.
- 390×844 터치 에뮬레이션 (`evidence/005/phone-explore.json`)에서 두 섬의 안내 버튼 (`evidence/005/phone-coins-west.png`)을 탭하고 동행 표시 (`evidence/005/phone-sunny.png`)와 비행 구도 (`evidence/005/phone-companions.png`)를 확인했다. 이동은 키 입력으로 재생했다. 세 실행 모두 페이지·콘솔 오류가 없었다. 재현 명령은 `node browser.mjs`, `node explore.mjs`, `node explore.mjs --phone`이다.
- 공개 파일 6개 합계는 **110,236바이트**다. 최대 파일은 **game.js 59,970바이트**이며 game.css 10,428바이트, index.html 3,756바이트, lilita-one.woff2 10,672바이트, nunito.woff2 16,520바이트, fonts.txt 8,890바이트다. 초기 요청은 5개 101,346바이트로 로컬 gzip 계산값은 59,973바이트다. 배포하지 않았다.
- WebGL 2가 필요하다. 실물 모바일, 다른 브라우저와 새의 지저귐 청취는 미검증이다. 동전 표시는 직선거리 기준으로, 풍차나 단상은 직접 돌아가야 한다. 새들은 장식용 동행 캐릭터로 장애물과 충돌하지 않는다. 새로고침 시 진행 상황은 초기화된다.

## 4차 · 세 크리스털과 성문 개방 · 2026-12-12 KST

[게임 실행](../../../public/games/03/index.html) · [3차](progress/003.webp) · [현재 비행](progress/004.webp) · 유적 (`evidence/004/seal-68.png`) · 벚꽃 숲 (`evidence/004/seal-139.png`) · 풍차 (`evidence/004/seal-286.png`) · 검증 기록 (`evidence/004/browser.json`)

Azure, Rose, Amber 크리스털을 얻으면 해당 단상과 유적 아치, 성문 위의 장식, 화면 왼쪽 위의 같은 색 칸이 켜진다. 단상에는 각각 나침반, 꽃, 해 문양을 새겼다. 세 개를 모은 뒤 성에 접근하면 양쪽 문이 열리고 빛이 길을 안내한다. 착륙 동선에서 덤불을 옮기고 카메라 각도를 조정했다. 마지막 판정은 성문 중심에서 0.89m 이내다.

- Chrome 158에서 [한 개만 보유한 상태](evidence/004/one-crystal.webp)와 잠금 안내 (`evidence/004/locked.png`)를 확인했다. 세 개를 모두 모은 경로에서는 열리는 도중 (`evidence/004/seal-331.png`)과 열린 입구 (`evidence/004/seal-342.png`)를 확인했다. 크리스털별 표시, 완주·재시작, 추락 후 동전 보존과 390×844 터치 에뮬레이션을 재검증했다. 로직 테스트 13건이 통과했다.
- 이동은 WASD 또는 방향키, 카메라는 드래그 또는 Q/E, 점프·활공은 Space다. F 또는 목표 이름으로 시점 정렬, R로 복귀, Esc로 일시정지한다. 좁은 화면에서는 숫자 대신 채워지는 세 칸으로 수집 상태를 표시한다. WebGL 2가 필요하며 실물 모바일과 다른 브라우저는 미검증이다.
- 공개 파일 6개 합계는 **104,166바이트**, 최대는 **game.js 55,403바이트**다. game.css 9,385바이트, index.html 3,296바이트이며 글꼴과 라이선스는 그대로다. 최초 요청 5개는 95,276바이트, 로컬 gzip 계산값은 57,515바이트다.

## 3차 · 샘과 폭포, 절벽의 변화 · 2026-12-12 KST

[게임](../../../public/games/03/index.html) · [이전 비행](progress/002.webp) · [같은 비행 시점](progress/003.webp) · [샘을 걷는 장면](evidence/003/stream.webp) · 추락 후 복귀 (`evidence/003/return.png`) · 검증 기록 (`evidence/003/browser.json`)

유적, 벚꽃 숲, 풍차에 각각 한 곳, 성에 두 곳씩 총 다섯 샘을 만들었다. 물길이 지형의 마지막 칸에서 떨어지고 절벽 높이에 따라 물줄기의 속도가 달라진다. 수면의 잔물결, 폭포 가장자리의 흰 거품, 얕은 물을 걸을 때 생기는 파문과 물방울을 추가했다. 절벽에는 지층, 돌출된 돌과 꽃 덩굴을 넣었다. 물은 셰이더와 입자로 표현하며 수영이나 물살에 의한 이동은 없다.

Chrome에서 기존 완주 경로를 재생해 크리스털 3개와 동전 8개, 성문 진입과 재시작을 재확인했다. 별도 경로로 유적의 샘을 건너 폭포 아래로 떨어졌을 때 동전 4개를 보유한 채 복귀했다. 390×844 터치 에뮬레이션을 포함해 페이지·콘솔 오류가 없었다. 실물 기기에서의 화면과 물소리 청취는 확인하지 않았다. 로직 테스트 11건 통과. 폭포와 지면의 접점, 회전된 발판 16개 각각의 25×25 표본 지점에 물길이 침범하지 않는지 검사했다.

기존 조작을 유지한다. WASD 또는 방향키로 이동, 드래그나 Q/E로 시점 변경, Space로 점프·활공, F 또는 목표 이름으로 시점 정렬, R로 복귀, Esc로 일시정지한다. 터치에서는 스틱과 오른쪽 ↑ 버튼을 이용한다.

공개 파일 6개 합계는 **97,178바이트**이고 최대 단일 파일은 **game.js 50,417바이트**다. 나머지 파일 크기는 2차와 같다. 최초 요청은 5개 88,288바이트, 로컬 gzip 계산값은 54,734바이트다.

## 2차 · 비행 시야와 환승 안내 · 2026-12-12 KST

[현재 게임](../../../public/games/03/index.html) · [이전 비행](progress/001.webp) · [변경 후 같은 시점](progress/002.webp) · [착륙](evidence/002/landing.webp) · 환승 발판 (`evidence/002/navigation-198.png`) · 실행 기록 (`evidence/002/browser.json`)

같은 첫 비행 입력과 1280×720 해상도, 41번 프레임을 유지한 채 비행 궤적에 맞춰 시야를 넓히고 높였다. 이제 중앙 크리스털과 양쪽 섬이 함께 보인다. 날개 끝에 비행 궤적을 따라가는 빛줄기를 넣고 발판에 닿은 위치에서 바로 이륙하도록 바꿨다.

새 안내는 현재 섬에서 실제 이용 가능한 발판을 금색으로 표시하고 도착할 섬의 이름을 띄운다. **F 또는 화면의 목표 이름 클릭·탭**으로 다음 발판이나 섬 안의 목표를 바라볼 수 있다. 기본 이동, 점프, 활공과 일시정지는 아래 1차 조작과 같다. 경유지가 필요한 벚꽃 숲과 풍차 사이에서는 중앙 유적을 안내한다. 도보 구간의 작은 장애물을 우회하는 길은 직접 선택한다.

Chrome 158에서 다섯 번 비행해 크리스털 3개와 동전 8개를 모아 완주하고 재시작했다. 각 크리스털 획득 뒤 안내가 Blossom Grove, Sunwell Ruins, Crownspire 순으로 바뀌는 것을 확인했다. 키보드와 마우스로 목표를 다시 화면 중앙에 맞추는 두 테스트가 통과했다. 390×844 터치 에뮬레이션에서 도움말·시작·점프·일시정지를 다시 확인했다. 로직 테스트 9건이 모두 통과했고, 경로 검사는 다섯 섬과 여덟 수집 상태의 40가지 조합을 포함한다. 사용자 지정 카메라 각도에 따라 목표물이 잠시 가려질 수 있다. 실물 모바일 및 다른 브라우저는 아직 검증하지 않았다.

공개 파일은 6개로 총 **92,417바이트**다. 최대 단일 파일은 **game.js 45,656바이트**다. game.css 7,541바이트, index.html 3,138바이트, 글꼴 2개와 고지는 1차와 같다. 첫 요청 5개는 압축 전 83,527바이트이며 로컬 gzip 계산값은 52,433바이트다.

## 1차 플레이 버전 · 2026-12-12 KST

[실행 파일](../../../public/games/03/index.html)에서 Play 또는 Enter로 시작한다. 공용 메뉴나 서버 API 없이 상대 경로만 사용한다. 공개 폴더에 게임용 자산과 글꼴 라이선스를 포함했다. 합본 인덱스 수정, 배포, 스테이징, 커밋, 푸시는 하지 않았다.

초록 부유섬 다섯 개와 16개 바람 발판으로 이어진 3인칭 탐험 게임이다. 출발 섬 Windward Point에서 하늘색 화살표 발판을 밟아 이동한다. Sunwell Ruins, Blossom Grove, Goldleaf Mill의 단상으로 점프해 각각 크리스털을 얻은 뒤 Crownspire 성문에 닿으면 완주한다. 동전 30개는 선택 수집 요소다. 추락 시 수집 상태를 유지한 채 마지막 착륙 지점으로 돌아간다.

### 조작

| 기능 | 데스크톱 | 터치 |
|---|---|---|
| 이동 | WASD 또는 방향키 | 왼쪽 스틱 |
| 둘러보기 | 화면 드래그 또는 Q / E | 화면 드래그 |
| 점프와 활공 | Space를 짧게 누르거나 계속 누르기 | 오른쪽 ↑ 버튼을 짧게 누르거나 계속 누르기 |
| 목표 바라보기, 착륙 지점 복귀 | F, R | 시점은 드래그, 추락하면 자동 복귀 |
| 일시정지, 소리 | Esc 또는 P, M | 화면 위 버튼 |

### 첫 검증

- Node.js에서 `node --test test.mjs` 6건 모두 통과. 왕복 발판 16개와 착륙 위치, 동전 30개의 배치, 성문 잠금, 추락 복귀, 활공, 시작부터 완주까지의 이동 경로를 확인했다.
- Playwright로 로컬 HTTP 경로 `/games/03/`에서 실제 Chrome 158.0.8127.108의 공개 번들을 실행했다. 1280×720에서 프레임 간격을 60ms로 고정하고 키 입력을 재생했다. 게임 상태나 좌표를 주입하지 않았다. 중앙 유적 → 벚꽃 숲 → 중앙 유적 → 풍차 → 성 순서로 5회 이동했다. 크리스털 3개와 동전 8개 수집, 완주 화면, 재시작 시 두 수치 초기화, 일시정지를 확인했다. 외부 URL 요청 및 콘솔·페이지 오류는 0건이었다.
- 390×844 터치 에뮬레이션에서 도움말, 시작, 점프 탭, 일시정지를 확인했다. 풍차를 뒤로 1.3m 옮겨 세 번째 크리스털 획득 시 날개가 여행자를 가리던 문제를 줄였다.
- 브라우저 출력 (`evidence/001/browser.json`) · 타이틀 (`evidence/001/menu.png`) · 시작 (`evidence/001/play.png`) · 풍차 (`evidence/001/crystal-3.png`) · 완주 (`evidence/001/victory.png`) · 터치 (`evidence/001/touch.png`)
- 비교용 원본은 [첫 비행](progress/001.webp)이다. `browser.mjs`의 데스크톱 입력 재생 중 0부터 세어 41번 프레임에서 저장했다. 후속 비교를 위해 같은 출발 지점과 카메라 경로를 유지한다.

### 공개 파일 용량

| 파일 | 바이트 |
|---|---:|
| game.js | 43,538 |
| nunito.woff2 | 16,520 |
| lilita-one.woff2 | 10,672 |
| fonts.txt | 8,890 |
| game.css | 6,740 |
| index.html | 3,086 |
| **6개 합계** | **89,446** |

최대 파일은 game.js 43,538바이트다. 첫 실행 요청은 라이선스를 제외한 5개 파일, 압축 전 80,556바이트다. HTML, CSS, JS에 로컬 gzip을 적용하고 WOFF2를 합한 계산값은 51,184바이트다. 실제 Cloudflare 전송량은 측정하지 않았다.

### 구현과 재현

게임 실행에는 설치 과정이 필요 없다. 개발 재현은 이 폴더에서 Node.js와 Chrome을 사용해 `npm ci`, `npm run build`, `npm test`, `npm run browser` 순으로 진행한다. `npm start`는 127.0.0.1의 8303 포트에서 이 게임만 제공한다. 테스트 생성 파일은 .cache에 저장하므로 보관용 증빙을 덮어쓰지 않는다.

WebGL 2 기반 렌더러, 복셀 메시, 로고, 캐릭터, 효과음은 직접 구현했다. 지형과 장식은 정해진 시드로 생성한다. Lilita One 및 Nunito는 Fontsource 패키지에서 가져온 로컬 라틴 WOFF2 글꼴로, [OFL 고지](../../../public/games/03/fonts.txt)를 동봉했다.

### 제한 및 다음 점검

WebGL 2가 필요하다. 실물 모바일 기기와 Safari, Firefox는 검증하지 않았다. 발판으로 이동하는 중에는 착륙 경로가 고정되며, 점프 후 수동 활공할 때 방향을 조작할 수 있다. 진행 상황은 새로고침하면 초기화된다. 수목과 회전 날개는 단순화한 충돌 범위를 사용해 일부 카메라 각도에서 캐릭터를 가릴 수 있다. 다음 비교에서는 비행 시 목표물 시야와 착륙 후 다음 섬에 대한 안내를 우선 확인한다.
