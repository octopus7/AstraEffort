# Xeno Siege · Astra Arcade 02

> 이 보관본의 PNG 원본 링크는 같은 해상도의 WebP를 엽니다. 촬영한 PC에서는 [원본 PNG로 비교](../../REVIEW.html?originals#02-1-latest)할 수 있습니다.

## 36차 · 세로 화면의 지면 경고와 홍보 영상 원본 · 2026-12-13 KST

[게임 실행](../../../public/games/02/index.html) · [실제 지구 전투 1280×720](progress/036.webp) · [회차 기록](../../02/progress/turns.jsonl) · 전후 비교와 영상 검사 (`evidence/round36/comparison.json`) · 공개 파일별 용량과 SHA-256 (`evidence/round36-files.json`)

### 세로 화면에서 위험 범위 읽기

세로 터치 화면에서 조작부의 실제 윗선을 재고 지면 공격이 예고될 때 카메라가 부드럽게 물러나 해병의 발과 경고 원을 내려다보도록 했다. 버튼은 아래로 옮기고 조작 중에는 그대로 둔다. 세로 높이 670px 미만에서는 원형 경고와 보스 표시가 함께 뜰 때 상단 표시도 줄여 여왕의 얼굴을 드러냈다. 기존 우림의 젖은 뿌리, 이끼와 흙의 결, 모성의 맥동하는 섬유막과 광택을 유지했다. 가로 화면과 PC의 전투 구도는 유지했다.

| 세로 터치 화면 | 고대우림 매복 · 35차 → 36차 | 생체 모성 핵 공격 · 35차 → 36차 |
|---|---|---|
| 320×568 전 (`evidence/round36/before-320x568.json`) · 후 (`evidence/round36/after-320x568.json`) | 24.74% → 0.58% | 20.71% → 0.00% |
| 390×844 전 (`evidence/round36/before-390x844.json`) · 후 (`evidence/round36/after-390x844.json`) | [16.85%](evidence/round36/before-viridia-390x844.webp) → [0.13%](evidence/round36/after-viridia-390x844.webp) | [14.24%](evidence/round36/before-hiveworld-390x844.webp) → [0.02%](evidence/round36/after-hiveworld-390x844.webp) |
| 768×1024 전 (`evidence/round36/before-768x1024.json`) · 후 (`evidence/round36/after-768x1024.json`) | 15.51% → 0.06% | 15.17% → 0.00% |

[비교 도구](../../02/portrait36.mjs)는 Chrome에서 같은 터치 입력과 65ms 간격을 사용했다. 사진은 같은 시점의 서로 다른 카메라 구도이며 우림 31번째, 모성 181번째 단계다. 경고 원에 고르게 놓은 지면 표본 1,257개를 실제 WebGL 행렬로 투영했다. 표는 경고가 활성화된 동안 화면 안에 들어온 표본 중 네 개의 원형 조작 영역과 겹친 비율이다. 반투명도나 실제 손가락이 가리는 면적은 반영하지 않았다. 여섯 경로에서 경고 중 153쌍을 포함한 총 372쌍의 체력·탄수·처치 수·경고 문구가 일치했다. 전부 체력 100으로 회피하고 일시정지 후 다시 시작했을 때 체력 100, 탄수 28을 확인했다. 320×568 화면 (`evidence/round36/after-hiveworld-320x568.png`)처럼 작은 기기에서는 카메라가 움직이는 초반에 경고와 조작 영역이 잠시 겹칠 수 있다.

### 플레이와 공개 파일 확인

- Chrome 158.0.8127.108에서 지구 → 달 → 고대우림 → 생체 모성 → 콜로니 내부의 11웨이브와 84기를 모두 완료했다. PC (`evidence/round36/desktop/log.txt`) 47,600점, 가로 터치 (`evidence/round36/touch-568x320/report.json`) 45,700점, 세로 터치 (`evidence/round36/touch-390x844/report.json`) 47,150점이다. 패배 후 재도전과 결말 후 새 캠페인도 확인했다.
- 자동 검사 64개 (`evidence/round36/tests.txt`) 전부 통과. 개별 임무 15건 (`evidence/round36/maps/report.json`)에서 진입·사격·일시정지·재개·재시작을 확인했다. 초기 진입 4경로 (`evidence/round36/open/report.json`), 다섯 전장 첫 지면 공격 무피해 회피 (`evidence/round36/hazards-timing.json`), 모성 재질 4종의 맥동 328단계 (`evidence/round36/heartbeat.json`)를 확인했다. 여왕 공격 때 맥동이 2.25배 빨라지고 격파 후 꺼졌다.
- **조작** · WASD 또는 방향키로 이동, 마우스 조준과 왼쪽 버튼 연사, F 길게 눌러 자동 사격, Space 돌진, E 펄스, R 재장전. 터치는 왼쪽 패드로 이동하고 오른쪽 사격·DASH·PULSE를 누르거나 사격에서 원하는 버튼으로 손가락을 옮긴다. P·Esc 또는 일시정지 버튼으로 재개·재시작을 선택한다. Continue는 완료한 임무 다음 전장부터 이어진다.
- **공개 파일** · 03시 37분 KST 빌드. 15개 총 973,807바이트, 최대 game.js 629,629바이트. 35차에서 game.js와 style.css만 바뀌고 합계 508바이트 증가했다. 파일별 gzip 레벨 9 합계 504,702바이트로 213바이트 증가했다. 데이터 절약 모드에서 시작 전 고유 파일 8개의 합은 235,565바이트다. 영상, 음원, 촬영 도구는 공개 폴더 밖에 있다. 이전 35회 대표 화면을 포함한 62개 PNG의 SHA-256이 기존 기록과 일치했다.
- **한계** · WebGL 2 환경에서 시험했다. 터치는 Chrome 에뮬레이션이며 실제 휴대전화의 입력 지연·발열·프레임률, Safari·Firefox, 배포 서버 성능은 미검증이다. 배포하지 않았다.

### 합본 편집 소스

각각 **1920×1080, 30fps 고정, 5.000초, 150프레임**의 독립 무음 MP4다. H.264 libx264 CRF 14, yuv420p, BT.709로 인코딩했다. 메뉴·조작 UI·자막·로고·페이드 없이 지면 경고와 공격 효과를 남겼다. 컷별 시각은 해당 파일 시작을 0초로 표시했다.

| 파일 | 구도와 동작 | 타이밍 | 바이트 |
|---|---|---|---:|
| 1 · 지구 (`.cache/promo/shot1.mp4`) | 노을 진 다리에서 해병을 오른쪽에 두고 괴수 무리가 접근할 때 카메라가 올라간다. | 0.067초 첫 사격, 3.833초 펄스 | 16,194,396 |
| 2 · 고대우림 (`.cache/promo/shot2.mp4`) | 젖은 뿌리 위를 따라가며 위험 원과 왼쪽 돌진을 위에서 잡고 다시 내려온다. | 0.933초 경고, 2.133초 돌진, 2.600초 가시, 3.633초 펄스 | 23,301,312 |
| 3 · 생체 모성 (`.cache/promo/shot3.mp4`) | 분홍색 섬유막 위의 세 갈래 경로를 드러내고 여왕 얼굴로 다가간다. | 1.267초 경고, 1.533초 돌진, 2.000초 발사, 3.967초 재경고, 4.700초 발사 | 21,645,242 |

[효과음 미리듣기 MP3](promo/sfx.mp3) · 효과별 프레임과 시각 (`.cache/promo/sfx.json`) · 48kHz 모노 PCM 16비트, 총 18초, 피크 −11.07dBFS. 촬영 중 기록한 이벤트에 맞춰 원래 게임의 Web Audio 음원을 오프라인에서 재생성했다. 음악과 최종 믹스는 포함하지 않았다. WAV의 **0초, 6초, 12초**를 각각 컷 1·2·3의 첫 프레임에 맞춘다. 각 5초 뒤에는 잔향을 위한 1초 여유가 있다.

[촬영](../../02/reel36.mjs)과 [카메라 경로·입력](../../02/reel-rig.mjs)은 작업용 번들에만 적용한다. Chrome에서 실제 게임을 1/30초씩 진행해 WebGL 장면과 효과를 매 프레임 PNG로 FFmpeg에 직접 전달했다. 촬영 카메라는 일반 플레이 카메라와 다르다. 여왕전은 1웨이브를 진행해 도달했다. 각 MP4의 0·75·149번 프레임을 디코딩해 구도를 직접 확인했다. ffprobe로 영상 트랙 1개, 해상도, 시간, 프레임별 표시 시각을 검사하고 FFmpeg로 디코딩한 프레임의 해시가 각 컷에서 150개 모두 다름을 확인했다. 오프라인 촬영 속도는 게임의 실시간 성능을 나타내지 않는다.

작업 디렉터리에서 출력 이름이 비어 있을 때 `node reel36.mjs 1 render`의 번호를 1·2·3으로 바꾸어 각 컷을 만들 수 있다. 세 컷의 기록이 준비되면 [node sfx36.mjs](../../02/sfx36.mjs)로 음원을 생성한다. 기존 원본을 보존한 상태에서 [node verify36.mjs](../../02/verify36.mjs)로 다시 검사할 수 있다.

## 최종 결과 · 35차 플레이 버전 · 2026-12-13 KST

[게임 실행](../../../public/games/02/index.html) · [35차 지구 첫 사격](progress/035.webp) · [회차별 원본 기록](../../02/progress/turns.jsonl) · 공개 파일과 크기 (`evidence/round35-files.json`) · 전후 수치와 SHA-256 (`evidence/round35/comparison.json`)

**다섯 전장, 11웨이브, 괴수 84기**를 상대하는 영어 1인용 3인칭 방어전이다. 해병은 지구의 마지막 대피선을 지키고 달에서 침공 신호를 추적한다. 고대우림 관문을 열고 생체 모성의 지휘망을 끊은 뒤 피난민이 있는 콜로니로 돌아온다. PC, 가로 터치, 세로 터치에서 모두 결말 **Haven Saved**까지 플레이했다. 공개 파일은 02:58 KST에 빌드했다.

| 실제 플레이 화면과 촬영 회차 | 웨이브 · 적 | 각 전장의 목표 |
|---|---|---|
| [지구 · Earth / Breakwater · 35차](progress/035.webp) | 2 · 14 | 해 질 녘 해안 교량에서 낙하 포자를 피하며 대피선 이륙을 엄호한다. |
| 달 · Moon / Tranquility Base · 29차 (`evidence/round29/moon.png`) | 2 · 15 | 달 기지에서 추적 빔을 피하거나 펄스로 끊고 중계기를 회수한다. |
| [고대우림 · Viridia / Ancient Rainforest · 35차](evidence/round35/after-viridia-37.webp) | 2 · 17 | 젖은 뿌리 사이로 솟는 가시와 랩터 매복을 피하고 봉인 17개를 밝힌다. |
| [생체 모성 · Hiveworld / The Living Core · 34차](evidence/round34/after-hiveworld-193.webp) | 2 · 15 | 맥동하는 섬유막 위의 세 갈래 경로와 핵 공격을 피하며 Brood Queen을 쓰러뜨린다. |
| [콜로니 · Colony / Haven Interior · 29차](evidence/round29/colony.webp) | 3 · 23 | 에너지 장벽의 녹색 통로를 이용하거나 펄스로 돌파해 Hive Regent를 격파한다. |

**시작과 조작** · Start Campaign으로 시작한다. Mission Select에서는 다섯 곳을 개별 실행할 수 있다. WASD·방향키로 이동하고 마우스로 조준하며 왼쪽 버튼을 누르면 연사한다. F를 길게 누르면 자동 조준과 연사가 켜진다. Space는 돌진, E는 펄스, R은 재장전이다. 터치는 왼쪽 패드로 움직이며 오른쪽 사격·DASH·PULSE를 쓴다. P·Esc 또는 일시정지 버튼에서 재개하거나 같은 임무를 다시 시작한다. 패배 후 Try Again, 승리 후 Next Mission, 결말 후 New Campaign을 선택한다.

**이어하기** · 캠페인에서 임무를 마치면 점수와 다음 임무를 저장한다. Continue 또는 Enter로 다음 임무 첫 웨이브에 복귀한다. 개별 임무 결과는 캠페인과 분리된다. New Campaign에서 Start Over를 선택해 지구 임무를 새로 마치면 체크포인트를 교체하며 최고 점수는 남는다.

### 35차 개선과 전후 비교

[우림의 같은 구도 이전](evidence/round35/before-viridia-d-17.webp) · [이후](evidence/round35/after-viridia-d-17.webp) · [매복 회피 이전](evidence/round34/after-viridia-37.webp) · [이후](evidence/round35/after-viridia-37.webp)

- **잎맥과 빗방울** · 가까운 잎에 일직선으로 반복되던 무늬를 양쪽으로 갈라지는 잎맥과 빗방울로 바꿨다. [잎의 양쪽에 다른 좌표](../../02/src/rainforest.js)를 주고 잎맥의 그늘, 빛 받는 가장자리, 물방울 광택을 [384×192 무늬 한 장](../../02/src/film.js)에 나눠 담았다. 우림을 그릴 때 만들어 공유한다. [자동 검사](../../02/organic.test.mjs)에서 좌우 각각 17,409개 삼각형이 중앙 잎맥을 공유하며 반대편으로 넘어가지 않았다.
- **젖은 뿌리·흙·이끼** · [큰 뿌리](../../02/src/organic.js)에 결을 따라 갈라진 껍질과 군데군데 솟은 연두색 이끼를 표현했다. [바닥](../../02/src/surface.js)에는 따뜻한 갈색 흙 알갱이와 이끼 군락을 나눠 배치했다. 뿌리 양쪽의 색 변화로 반사 방향을 구하고, 한 픽셀보다 작은 요철은 반사광을 넓혀 지나치게 번쩍이지 않게 했다.
- **세부 대비** · [같은 조작](../../02/side33.mjs)으로 오른쪽 이동 중 17번째 단계에서 처음 사격했다. 1280×720 원본의 오른쪽 뿌리와 잎 영역에서 가로·세로로 2픽셀 떨어진 두 점의 평균 밝기 차이는 뿌리 8.63 → 14.97, 잎 7.80 → 13.45였다. 주변 무늬와 외곽선도 포함한 국소 수치다. 이전 (`evidence/round35/before-side.json`)과 이후 (`evidence/round35/after-side.json`) 모두 그리기 호출 177회, 제출 삼각형 178,970개, 체력 100, 첫 사격 뒤 잔탄 27, 재시작 뒤 28이었다.
- **이동 중 밝기 변화** · PC Chrome에서 [우림 바닥의 같은 3,648곳을 추적](../../02/drift34.mjs)했다. D를 누르고 20ms 간격으로 40시점을 관찰해 각 해상도에서 138,624개 표본을 얻었다. 앞뒤 두 시점의 평균과 비교해 밝기가 0~255 중 8단계 넘게 달라지는 횟수를 셌다.

| 화면과 기록 | 개선 전 | 개선 후 | 감소율 | 인접 표본의 평균 밝기 차이 |
|---|---:|---:|---:|---:|
| 568×320 전 (`evidence/round35/before-568-motion.json`) · 후 (`evidence/round35/after-568-motion.json`) | 12,009 | 5,515 | 54.1% | 6.66 → 6.63 |
| 1280×720 전 (`evidence/round35/before-1280-motion.json`) · 후 (`evidence/round35/after-1280-motion.json`) | 7,127 | 5,331 | 25.2% | 9.66 → 10.48 |

### 최종 브라우저 검사

- **조작 및 위험 표시** · [가로·세로 터치로 양쪽 가장자리까지 사격 후 돌진](../../02/edges33.mjs)했다. 우림과 모성 8경로에서 변경 전 (`evidence/round35/before-edges.json`)과 변경 후 (`evidence/round35/after-edges.json`) 504쌍의 체력·잔탄·처치 수·관찰한 경고가 같았고 체력은 모두 100이었다. 우림 진입 4회와 이탈 4회에 매번 잎 무늬 하나를 올리고 해제하는 WebGL 호출을 확인했다.
- **매복 표시** · PC (`evidence/round35/after-1280-right.json`), 가로 터치 (`evidence/round35/after-568-right.json`), 세로 터치 (`evidence/round35/after-390-right.json`)의 123개 시점에서 34차와 체력·처치 수·경고 문구가 같았다. 매복 경계와 주변의 밝기 차이 중앙값은 차례로 151 → 151, 146 → 144.5, 158 → 158이었다. 다섯 전장 첫 지면 공격 (`evidence/round35/hazards-timing.json`)을 모두 체력 100으로 피했다. 생체 모성 (`evidence/round35/heartbeat.json`)은 328개 시점 모두 네 셰이더의 맥동 위상이 일치했다. 여왕 약화 시 2.25배 가속과 처치 후 소등을 확인했다.
- **완주와 재시작** · Chrome 158.0.8127.108에서 PC 47,600점 (`evidence/round35/desktop/log.txt`), 가로 터치 45,700점 (`evidence/round35/touch-568x320/report.json`), 세로 터치 47,150점 (`evidence/round35/touch-390x844/report.json`)으로 각각 5개 임무를 마치고 새 캠페인을 열었다. PC 패배 후 재도전과 터치 새로고침 뒤 최고 점수 유지를 확인했다. 전장별 15건 (`evidence/round35/maps/report.json`)에서 임무 선택, 첫 사격, 일시정지, 안내 전환, 재개와 재시작을 확인했다. 외부 요청, 요청 실패와 브라우저 오류는 없었다.
- **저장** · 탭을 닫고 열어 이어하기 (`evidence/round35/checkpoint/report.json`)에서 우림 진행 도중 종료하면 13,050점으로 우림 첫 웨이브에 복귀했다. 단독 임무 후에도 이어하기가 유지됐다. 지구 재도전 점수는 4,700점에서 5,500점으로 교체됐고 해당 검사에서 얻은 최고점 45,100점은 유지됐다. 저장소 접근 거부와 용량 초과 (`evidence/round35/storage/report.json`) 모두 Session Only를 표시하고 현재 탭에서만 이어졌다.
- **초기 진입과 배포 용량** · 데이터 절약, 느린 표지, AVIF 대체, 로컬 파일 실행 (`evidence/round35/open/report.json`) 4가지를 확인했다. 데이터 절약 모드에서는 출격 전 게임 코드 요청을 미뤘다. 중복을 뺀 초기 8개 파일의 원본 합은 235,525바이트다. 공개 파일 15개 (`evidence/round35-files.json`)는 총 **973,299바이트**로 가장 큰 **game.js 629,161바이트**만 2,024바이트 늘었다. 파일별 gzip 9단계 합은 **504,489바이트**로 722바이트 증가했다. 추가 배포 이미지가 없다. 자동 검사 62개 (`evidence/round35/tests.txt`)를 통과했다. [최종 대조 도구](../../02/forest-report.mjs)로 앞선 대표 원본 34장의 SHA-256과 공개 파일 15개를 확인했다.
- **작업 범위** · [개발 원본](../../02/src/game.js), [빌드 도구](../../02/build.mjs), 테스트 및 원본 증빙 (`evidence/round35/comparison.json`)은 work/02에 있다. public/games/02는 상대 경로로 독립 실행한다. [라이선스](../../../public/games/02/licenses.txt)에 Three.js와 글꼴 고지를 포함했다. 공용 인덱스, 공용 표지, 다른 게임은 변경하지 않았다. 스테이징, 커밋, 푸시, 업로드와 배포는 하지 않았다.

### 남은 한계

WebGL 2가 필요하며 각 전장은 전방을 보며 정해진 범위 안에서 싸우는 구조다. 같은 브라우저와 사이트에 캠페인 하나를 저장한다. 진행 중인 웨이브, 체력과 탄약은 복원하지 않는다. 우림의 가는 지면 뿌리와 빗방울, 모성의 내부 발광은 재질 효과다. 좁은 세로 화면에서 하단 터치 버튼이 매복 원 내부를 일부 가리며 상단 경고와 남은 시간은 계속 보인다. 가로 터치의 매복 경계 밝기 차이는 1.5단계 낮아졌다. 밝기 표본과 그리기 호출 수로 체감 성능을 단정할 수 없다. 브라우저 시계를 조절하고 터치를 에뮬레이션했다. 실제 휴대전화의 프레임 속도·발열·입력 지연, Safari, Firefox, Cloudflare 전송량은 측정하지 않았다.

---

## 34차 플레이 버전 · 2026-12-13 KST

[게임 실행](../../../public/games/02/index.html) · [지구 첫 사격](progress/034.webp) · [회차 기록](../../02/progress/turns.jsonl) · 비교 수치와 원본 해시 (`evidence/round34/comparison.json`)

**우림의 매복 범위와 모성의 공격 경로가 바닥의 결 위에서도 보이도록 다듬었다.** 33차에서 확인한 젖은 뿌리와 생체막의 광택은 살리고, 공격이 예고된 짧은 시간에만 해당 위치의 반사를 낮췄다. 경고가 사라지면 약 0.17초에 걸쳐 밝기를 되돌린다. 주변 조명과 캐릭터의 재질, 공격 범위와 시점은 유지했다.

| 전장 | 1280×720 실제 Chrome 화면 | 적용 내역 |
|---|---|---|
| 고대우림 | [이전](evidence/round34/before-viridia-37.webp) · [이후](evidence/round34/after-viridia-37.webp) | 매복 원에 잎맥과 발톱 자국 세 줄을 새겼다. 젖은 뿌리와 이끼 위에서도 경계가 보이도록 가장자리에 밝은 띠와 짙은 테를 둘렀다. [솟아나는 가시](../../02/src/warning.js)에 나무껍질 결을 더했다. |
| 생체 모성 | [이전](evidence/round34/before-hiveworld-193.webp) · [이후](evidence/round34/after-hiveworld-193.webp) | [공격 원](../../02/src/strike.js)에는 가는 혈관과 여왕의 눈을, [세 갈래 공격 경로](../../02/src/hive.js)에는 금빛 중심선과 짙은 테를 넣었다. [바닥 섬유의 위치](../../02/src/surface.js)를 고정하고 화면에서 작아지는 잔결과 광택을 부드럽게 처리했다. 맥과 빛의 박동은 계속된다. |

**조작과 진행** · 지구, 달, 고대우림, 생체 모성, 콜로니 내부를 순서대로 진행하거나 임무를 따로 고를 수 있다. WASD·방향키로 이동하고 마우스 왼쪽 버튼으로 사격한다. F를 길게 누르면 자동 조준하며 연사한다. Space는 돌진, E는 펄스, R은 재장전이다. 터치에서는 왼쪽 패드로 이동하며 사격·DASH·PULSE를 쓴다. P·Esc 또는 일시정지 버튼에서 재개·재시작할 수 있다.

### 34차 검증

[동일한 조작을 반복한 Chrome 검사](../../02/warning34.mjs)에서 지면 경고선과 양옆의 밝기 차이를 측정했다. 표의 값은 HUD를 합성하기 전 화면에서 경고선의 밝은 부분과 양옆 평균의 차이를 구한 중앙값이다. RGB 가중 밝기 척도는 0~255다. 사람의 인지율은 측정하지 않았다.

| 화면과 원본 로그 | 우림 매복 원 | 모성 핵 공격 원 | 여왕의 세 갈래 경로 |
|---|---:|---:|---:|
| PC 1280×720 전 (`evidence/round34/before-1280-right.json`) · 후 (`evidence/round34/after-1280-right.json`) | 17 → 151 | 96 → 140 | 102 → 191 |
| 가로 터치 568×320 전 (`evidence/round34/before-568-right.json`) · 후 (`evidence/round34/after-568-right.json`) | 17 → 146 | 72 → 128 | 74 → 136 |
| 세로 터치 390×844 전 (`evidence/round34/before-390-right.json`) · 후 (`evidence/round34/after-390-right.json`) | 16 → 158 | 86 → 141 | 84 → 163 |

- **이동 중 섬유 결** · [모성에서 옆으로 걸으며](../../02/drift34.mjs) PC 브라우저의 두 화면 크기별로 바닥의 같은 3,648곳을 20ms 간격으로 40회 추적했다. 앞뒤 두 시점의 평균보다 밝기가 8단계 넘게 달라진 횟수는 각 138,624개 표본 중 568×320에서 10,632 (`evidence/round34/before-568-motion.json`) → 4,038 (`evidence/round34/after-568-motion.json`)회로 62.0%, 1280×720에서 5,136 (`evidence/round34/before-1280-motion.json`) → 4,009 (`evidence/round34/after-1280-motion.json`)회로 21.9% 줄었다. 작은 화면에서 인접 표본 간 평균 밝기 차이도 8.57에서 7.09로 줄어 잔결이 조금 부드러워졌다.
- **전투 판정** · 8경로 480쌍에서 체력, 처치 수와 관찰한 경고 문구가 같았다. 모성에서 사격을 유지해 일제 공격을 맞으면 전후 모두 체력 82, 가로 터치에서 펄스를 사용하면 (`evidence/round34/after-568-react.json`) 이전과 같이 (`evidence/round34/before-568-react.json`) 100이었다. 일시정지와 재시작 후 체력 100·잔탄 28을 확인했다. 479쌍의 그리기 호출 수가 같았고 PC 모성 222번째 단계 한 쌍에서만 133회에서 134회로 늘었다. 다섯 전장의 첫 지면 공격 (`evidence/round34/hazards-timing.json`)을 가로 터치에서 모두 체력 100으로 피했다. 모성의 네 셰이더 (`evidence/round34/heartbeat.json`)는 328개 시점에서 맥동 위상이 일치했고 여왕 약화 시 2.25배 가속, 처치 후 소등을 확인했다.
- **완주** · PC 47,600점 (`evidence/round34/desktop/log.txt`), 가로 터치 45,700점 (`evidence/round34/touch-568x320/report.json`), 세로 터치 47,150점 (`evidence/round34/touch-390x844/report.json`)으로 각각 11웨이브·84기를 마치고 새 캠페인을 시작했다. PC 패배 후 재도전, 터치 새로고침 후 최고 점수 유지, 개별 임무 15건 (`evidence/round34/maps/report.json`), 초기 진입 4가지 (`evidence/round34/open/report.json`), 자동 검사 60개 (`evidence/round34/tests.txt`)를 통과했다.
- **공개 파일** · 15개 합계 971,275바이트 (`evidence/round34-files.json`)다. 가장 큰 **game.js 627,137바이트**만 4,283바이트 증가했다. 파일별 gzip 9단계 합은 503,767바이트로 1,598바이트 늘었다. 새 이미지 파일과 외부 요청은 없다. [비교 도구](../../02/warning-report.mjs)로 이전 대표 PNG 33장의 SHA-256과 현재 공개 파일을 대조했다. 공용 파일 변경, 스테이징, 커밋, 푸시, 업로드와 배포는 하지 않았다.
- **한계와 후속 기준** · Chrome 158.0.8127.108에서 시간을 단계별로 진행했다. 터치 조작은 에뮬레이션으로 검증했다. 실제 휴대전화의 프레임 속도와 발열, 다른 브라우저와 호스팅 전송량은 미측정이다. WebGL 2가 필요하다. 우림의 젖은 뿌리·흙·이끼·잎맥과 모성의 섬유막·맥동·광택이 구분되고 전장 조명, 위험 경계, 캐릭터 윤곽이 선명해야 한다. 다음 점검 대상은 가까운 잎과 뿌리를 옆으로 지날 때 잔결의 깜빡임, 좁은 화면에서 하단 조작부가 경고 문양을 가리는 범위다.

---

## 33차 플레이 버전 · 2026-12-13 KST

[게임 실행](../../../public/games/02/index.html) · [지구 첫 사격](progress/033.webp) · [회차 기록](../../02/progress/turns.jsonl) · 비교 수치와 원본 해시 (`evidence/round33/comparison.json`)

**전장 가장자리에서 잘 보이는 큰 뿌리와 알주머니를 다듬었다.** 오른쪽으로 이동해 사격해 보니 우림의 밑동은 원통 끝이 드러났고 모성의 알주머니는 매끈한 구슬처럼 보였다. 이번에는 가까이 다가가도 두 재질의 차이가 보이도록 만들었다.

| 전장 | 실제 Chrome 화면 | 적용 내역 |
|---|---|---|
| 고대우림 | [이전](evidence/round33/before-viridia-d-17.webp) · [이후](evidence/round33/after-viridia-d-17.webp) | [땅에 그린 뿌리 경로](../../02/src/roots.js)를 [나무 밑동](../../02/src/rainforest.js)까지 이어 입체로 휘었다. 껍질의 갈라진 결을 굽은 방향에 맞췄다. 젖은 능선과 이끼가 붙은 면의 광택을 달리하고 가까운 잎에 잔맥과 반사를 더했다. 먼 나무와 뒤쪽은 단순화했다. |
| 생체 모성 | [이전](evidence/round33/before-hiveworld-d-17.webp) · [이후](evidence/round33/after-hiveworld-d-17.webp) | [알주머니 60개](../../02/src/hive.js)가 전장에 들어갈 때 한 번 만드는 [512×256 무늬](../../02/src/film.js)를 공유한다. 표면의 가는 맥, 빛을 받는 테두리, 작은 기포를 세 색상 채널에 나눠 담았다. [안쪽의 자홍빛](../../02/src/organic.js)은 여왕의 박동을 따르고 바깥 막은 시점에 따라 반짝인다. 벽 갑각의 섬유 결도 선명하게 했다. |

**조작과 진행** · 지구, 달, 고대우림, 생체 모성, 콜로니 내부를 차례로 진행하거나 임무를 개별 선택한다. WASD·방향키로 이동하며 마우스 왼쪽 버튼으로 사격한다. F를 누르고 있으면 자동 조준과 연사가 켜진다. Space는 돌진, E는 펄스, R은 재장전이다. 터치에서는 왼쪽 패드로 이동하고 오른쪽의 사격·DASH·PULSE를 사용한다. P·Esc 또는 일시정지 버튼에서 재개·재시작할 수 있다.

### 33차 검증

- **같은 입력의 전후 화면** · Chrome 158.0.8127.108에서 [D로 이동하며 17번째 단계에 F를 누른 장면](../../02/side33.mjs)을 1280×720으로 촬영했다. 이전 (`evidence/round33/before-side.json`)과 이후 (`evidence/round33/after-side.json`) 모두 체력 100, 첫 사격 후 잔탄 27, 재시작 후 28이었다. WebGL 그리기 호출은 우림 177회, 모성 140회로 각각 같았다. 제출된 삼각형은 우림에서 179,762개에서 178,970개로 792개 줄고 모성은 84,122개를 유지했다. 수치는 측정 장면의 그림자 등을 포함한다.
- [두 손가락 조작](../../02/edges33.mjs)으로 568×320과 390×844에서 두 전장의 좌우 가장자리까지 사격하며 이동한 뒤 반대 방향으로 돌진했다. 변경 전 (`evidence/round33/before-edges.json`)과 변경 후 (`evidence/round33/after-edges.json`) 8경로, **504쌍**의 체력·잔탄·처치 수와 관찰한 공격 경고가 같았고 모두 체력 100이었다. 모성 진입 4회에 매번 새 무늬 1개가 WebGL에 올라갔고 홈으로 나갈 때마다 해당 텍스처 삭제 호출을 확인했다.
- [기하 검사](../../02/organic.test.mjs)에서 입체 뿌리 정점 4,622개의 중앙선과의 최소 거리는 10.306m였다. 이동 한계 7.6m에 지면 공격 반경 2.6m를 더한 10.2m 바깥이다. 모성 전투 기록 (`evidence/round33/heartbeat.json`)에서 328개 시점 모두 네 셰이더의 맥동 위상이 일치했다. 여왕 약화 시 2.25배 가속과 처치 뒤 소등도 확인했다. 다섯 전장의 첫 지면 공격 (`evidence/round33/hazards-timing.json`)을 가로 터치에서 모두 체력 100으로 피했다.
- PC 47,600점 (`evidence/round33/desktop/log.txt`), 가로 터치 45,700점 (`evidence/round33/touch-568x320/report.json`), 세로 터치 47,150점 (`evidence/round33/touch-390x844/report.json`)으로 각각 11웨이브와 84기를 마치고 새 캠페인을 시작했다. PC 패배 후 재도전과 터치 새로고침 후 최고 점수 유지, 개별 임무 15건 (`evidence/round33/maps/report.json`), 초기 진입 4가지 (`evidence/round33/open/report.json`), 자동 검사 57개 (`evidence/round33/tests.txt`)를 통과했다.
- **공개 파일** · 15개 합계 966,992바이트 (`evidence/round33-files.json`)다. 가장 큰 **game.js 622,854바이트**만 5,468바이트 늘었다. 파일별 gzip 9단계 합은 502,169바이트로 2,106바이트 증가했다. 새 배포 이미지와 외부 요청은 없다. [비교 도구](../../02/edge-report.mjs)로 앞선 대표 PNG 32장의 SHA-256을 대조했다. 공용 파일 변경, 스테이징, 커밋, 푸시와 배포는 하지 않았다.
- **한계와 후속 기준** · 사격 반동이 무작위여서 원본을 수정하지 않고 헬멧과 괴수 얼굴의 위치를 비교했다. 표본의 가로·세로 차이는 각 축 최대 3픽셀이었다. 지면의 가는 뿌리는 평면이며 가장자리의 입체 뿌리에는 별도 충돌이 없다. 알주머니 안쪽의 빛은 셰이더로 표현했다. WebGL 2가 필요하며 단계별 시간을 적용한 Chrome과 터치 에뮬레이션을 사용했다. 실제 휴대전화 발열·프레임 속도, 다른 브라우저와 호스팅 전송량은 미측정이다. 다음에는 밝은 모성 바닥을 비스듬히 가로지를 때 섬유 결이 깜빡이는지, 경고선과 시각적으로 겹치는지 살핀다. 우림의 젖은 뿌리·흙·이끼·잎맥, 모성의 섬유막·맥동·광택을 구분하면서 전장 조명과 캐릭터 실루엣을 유지한다.

---

## 32차 플레이 버전 · 2026-12-13 KST

[게임 실행](../../../public/games/02/index.html) · [지구 첫 사격 원본](progress/032.webp) · [회차 기록](../../02/progress/turns.jsonl) · 비교 수치와 원본 해시 (`evidence/round32/comparison.json`)

**우림의 젖은 뿌리와 모성의 맥동하는 섬유막을 구분하기 쉽게 바꿨다.** 새 이미지 파일 없이 기존 지면과 나무, 갑각에 결을 더했다. 위험 표시와 해병·괴수에는 이전 조명과 재질을 유지했다.

| 전장 | 동일 구도 원본 | 적용 내역 |
|---|---|---|
| 고대우림 Viridia | [개선 전](evidence/round32/materials/before-viridia.webp) · [개선 후](evidence/round32/materials/after-viridia.webp) | [기존 1792² 지면](../../02/src/glade.js)의 픽셀을 이동 지역에 집중했다. [뿌리](../../02/src/roots.js)는 갈수록 가늘어지고, 옆으로 갈라진 가지와 돌출부에 젖은 광택이 맺힌다. 흙이 드러난 곳과 이끼, 낙엽을 나누고 [넓은 잎](../../02/src/rainforest.js)에 잎맥 좌표를 넣었다. 중앙 이동로는 밝은 이끼와 잔결을 줄였다. |
| 생체 모성 Hiveworld | [개선 전](evidence/round32/materials/before-hiveworld.webp) · [개선 후](evidence/round32/materials/after-hiveworld.webp) | [생체막](../../02/src/hive.js)의 섬유가 비늘마다 다른 방향으로 휘어지고, [표면](../../02/src/surface.js)의 굴곡과 시야에 따라 광택이 달라진다. 벽에서 뻗은 굵은 맥과 가지, [갑각과 알주머니](../../02/src/organic.js)에 같은 맥동을 전달한다. 여왕 체력이 절반 아래로 떨어지면 박동이 빨라지고 쓰러지면 발광이 사라진다. |

**회피 직후 펄스 결과** · 480×320에서 처치 수와 가산점이 두 프레임만 보이던 문제를 고쳤다. [왼쪽 위 표시](../../02/src/hud.js)는 좁은 화면에서 구역명 자리를 잠깐 사용한다. [방전 효과](../../02/src/impact.js)는 펄스를 사용한 지점에서 처치된 위치까지 최대 0.36초간 이어진다. 480×320 이전 (`evidence/round32/before-evade-480.png`) · 이후 (`evidence/round32/after-evade-480.png`) · PC 5기 동시 처치 (`evidence/round32/after-crowd-1280.png`). 이 세 장은 재질 작업에 앞서 지구에서 촬영했다. 최종 공개 파일로 같은 입력을 다시 검증했다.

**조작과 진행** · WASD 또는 방향키로 이동하고 마우스 왼쪽 버튼으로 사격한다. F를 누르고 있으면 자동 조준과 연사가 작동한다. Space로 돌진하고 E로 펄스를 발동하며 R로 재장전한다. 터치는 왼쪽 이동 패드와 오른쪽 사격·DASH·PULSE를 사용한다. P나 Esc, 화면의 일시정지 버튼에서 재개와 재시작을 선택할 수 있다. 지구 방어선, 달 기지, 고대우림, 생체 모성, 콜로니 내부를 차례로 진행하거나 임무를 개별 선택한다.

### 32차 검증

- **동일 구도** · Chrome 158.0.8127.108에서 [전장 선택과 첫 자동 사격](../../02/materials32.mjs)을 같은 시간 간격으로 재생했다. 재질 변경 전 (`evidence/round32/materials/before-1280.json`)과 변경 후 (`evidence/round32/materials/after-1280.json`)의 1280×720 화면에서 WebGL 그리기 호출은 우림 176회, 모성 139회로 각각 같았다. 두 전장 모두 일시정지·재개 시 체력 100과 잔탄 27을 유지했고 재시작 후 28로 복구됐다.
- [이미지 비교](../../02/pulse-report.mjs)에서 해병 헬멧과 괴수 얼굴 내부 각 한 구역의 RGB는 두 전장의 전후 모두 일치했다. 아래쪽 지면 표본 111,872픽셀 중 한 채널이라도 16단계 이상 달라진 비율은 우림 81.1%, 모성 51.8%였다. 이 비율은 변화 범위만 나타낸다. 발사 순간의 불꽃과 반투명 효과는 장면마다 일부 다르다.
- [모성 전투](../../02/heartbeat32.mjs)에서 WebGL로 전달한 328개 시점 (`evidence/round32/final/heartbeat.json`)의 맥동 값이 매번 네 셰이더에서 일치했다. 65ms당 0.26에서 0.585라디안으로 2.25배 빨라진 구간이 47개였다. 285번째 단계에서 발광 계수가 0이 됐고 임무를 완료했다. 568×320 터치 검사 (`evidence/round32/final/hazards-timing.json`)에서 다섯 전장의 첫 지면 경고를 보고 사격에서 돌진으로 손가락을 밀어 모두 체력 100을 유지했다. 우림의 랩터 매복 원과 모성의 주황색 핵 공격 원도 화면에서 확인했다.
- [펄스 비교](../../02/pulse-space.mjs)에서 8개 화면 크기로 회피 직후 (`evidence/round32/final-evade.json`)와 무리 속 (`evidence/round32/final-crowd.json`) 두 상황을 재현했다. 이전 회피 (`evidence/round32/before-evade.json`)와 이전 무리 (`evidence/round32/before-crowd.json`) 대비 처치 수와 가산점이 함께 그려진 표본은 287/304에서 304/304로 늘었다. 16경로 모두 첫 펄스 프레임에서 자동 조준 원이 표시됐고 재시작 후 이전 결과가 남지 않았다. 비교한 352쌍의 체력, 처치 수와 자동 조준 표시 여부가 일치했다. 펄스 방전이 보이는 세 번째 프레임은 각 경로에서 그리기 호출이 1회 늘었다.
- PC 47,600점 (`evidence/round32/final/desktop/log.txt`), 가로 터치 45,700점 (`evidence/round32/final/touch-568x320/report.json`), 세로 터치 47,150점 (`evidence/round32/final/touch-390x844/report.json`)으로 각각 11웨이브와 84기를 마치고 새 캠페인을 시작했다. PC 패배 후 재도전과 터치 새로고침 후 점수 유지, 개별 임무 15건 (`evidence/round32/final/maps/report.json`), 초기 진입 4가지 (`evidence/round32/final/open/report.json`), 자동 검사 54개 (`evidence/round32/final/tests.txt`)를 통과했다.
- **배포 크기** · 공개 파일 15개 (`evidence/round32-files.json`) 합계 **961,524바이트**, 최대 **game.js 617,386바이트**다. 31차와 비교해 이 파일만 13,132바이트 늘었다. 펄스 적용 시점 (`evidence/round32/pulse-files.json`) 이후 재질 변경분은 11,232바이트다. 파일별 gzip 9단계 합계는 500,063바이트로 31차보다 5,312바이트 늘었다. 새 외부 자산이나 요청은 없다. 이전 대표 PNG 31장의 SHA-256을 확인했다. 공용 파일 변경, 스테이징, 커밋, 푸시, 배포는 하지 않았다.

### 후속 작업 기준

**전장 텍스처 품질을 우선한다.** 고대우림의 젖은 뿌리, 흙·이끼와 잎맥의 결, 생체 모성의 유기적 섬유막과 맥동하는 맥의 결·광택이 근거리와 이동 중에도 뚜렷이 구분되어야 한다. 전장 조명, 위험 표시와 캐릭터 실루엣을 선명하게 유지한다. 다음 비교에서는 측면 이동 중 굵은 뿌리가 나무와 만나는 부분, 비스듬한 각도에서 모성의 섬유가 깜빡이는지, 연속 경고와 맥이 동시에 보이는 순간을 우선 확인한다.

**한계** · 지면의 뿌리와 맥은 표면 표현이므로 별도 높이와 충돌이 없다. 새 재질은 셰이더 연산과 진입 시 텍스처 생성 작업을 늘린다. 동일한 그리기 호출 수로 실시간 성능을 판단할 수 없다. WebGL 2가 필요하며, 검증에는 단계별 시간을 적용한 Chrome과 터치 에뮬레이션을 썼다. 실제 휴대전화의 손가락 가림·발열·프레임 속도, Safari·Firefox와 호스팅 전송량은 측정하지 않았다.

---

## 31차 플레이 버전 · 2026-12-13 KST

[게임 실행](../../../public/games/02/index.html) · [지구 첫 사격](progress/031.webp) · [PC 돌진](evidence/round31/1280x720-evade.webp) · [가로 터치 개선 전](evidence/round30/touch-evade.webp) · [개선 후](evidence/round31/568x320-evade.webp) · [회차 기록](../../02/progress/turns.jsonl)

**돌진 중에도 방금 피한 괴수와 다음 공격자가 함께 보이도록 시야를 넓혔다.** 이전에는 해병과 카메라가 동시에 옆으로 이동해 괴수가 터치 패드 아래로 밀렸다. 이제 [카메라](../../02/src/camera.js)가 이동의 일부만 먼저 따라가고, 착지 후 0.71초 동안 원래 어깨 구도로 돌아온다. 세로 화면은 더 뒤에서 보고, 이동 패드가 가까운 왼쪽은 카메라 이동량을 따로 조정했다. [추진광](../../02/src/impact.js)과 [바닥에 남는 빛](../../02/src/contact.js)은 해병이 돌진한 거리에 맞춰 짧게 남는다. 벽에 닿거나 콜로니의 안전 통로에서 일찍 멈춘 경우에도 실제 착지점에서 끝난다.

**조작** · PC에서는 이동 방향과 Space를 함께 누르면 해당 방향으로 돌진한다. 첫 지구 근접 경고에서 이동키 없이 Space를 누르거나 터치의 DASH를 누르면 안내 방향으로 피한다. 직후 다른 괴수가 다가와 PULSE NOW가 뜨면 E 또는 PULSE로 밀어낼 수 있다. 기존 버튼의 위치·크기, 피해 판정과 대기 시간은 유지했다.

### 31차 검증

- Chrome 158.0.8127.108에서 [동일한 입력](../../02/dash-follow.mjs)으로 오른쪽 이전 (`evidence/round31/before-right.json`)과 이후 (`evidence/round31/after-right.json`), 왼쪽 이전 (`evidence/round31/before-left.json`)과 이후 (`evidence/round31/after-left.json`)를 비교했다. 8개 화면 크기에서 양방향 16경로, 총 432쌍의 체력과 경고 문구가 같았다. 돌진 전 58단계와 복귀 후 73단계의 헬멧 중심 위치도 각 경로에서 일치했다.
- 비교 결과 (`evidence/round31/comparison.json`) · 59단계에 돌진해 62단계까지 총 64개 시점에서 WebGL에 전달한 행렬로 공격자의 두 눈 중심을 화면에 투영했다. 어느 한 눈이라도 조작 원 안에 들어간 시점은 **11 → 0**, 화면 밖으로 나간 시점은 **3 → 0**이었다. 같은 오른쪽 회피 62단계에서 568×320은 이동 패드 안쪽 31.8픽셀에서 바깥쪽 56.1픽셀로, 480×320은 안쪽 36.8픽셀에서 바깥쪽 21.7픽셀로 옮겨졌다. 390×844에서는 왼쪽 눈의 가로 좌표가 −99.0에서 51.3픽셀로 바뀌었다. 회피를 마친 해병의 체력은 16경로 모두 100이었다.
- 오른쪽 회피 후 펄스 (`evidence/round31/react-right.json`)와 왼쪽 회피 후 펄스 (`evidence/round31/react-left.json`) · 480×320, 568×320, 390×844, 1280×720에서 다음 PULSE NOW를 보고 즉시 입력한 8건 모두 3기 처치 후 체력 100을 유지했다. 390×844에서 오른쪽으로 피한 뒤 추가 입력 없이 기다린 대조군은 이전과 이후 모두 다음 공격을 받아 체력이 86이 됐다.
- 두 손가락 시험 (`evidence/round31/pads/report.json`) · 가로 4종에서 지구·달·고대우림·생체 모성·콜로니를 순서대로 플레이했다. [해병의 갑옷 정점](../../02/pad-view.mjs)과 이동 패드 간격은 1,420프레임에서 최소 25.9픽셀이었다. 자동 조준 원이 그려진 708프레임에서 조작 버튼과의 간격은 최소 5.0픽셀이었다. 568×320 지면 공격 (`evidence/round31/hazards-timing.json`)에서 낙하 포자, 중계기 조준, 랩터 매복, 생체 핵과 콜로니 갑판 경고에 맞춰 사격 버튼에서 돌진으로 손가락을 밀었다. 다섯 번 모두 체력 100을 유지했다.
- PC 47,600점 (`evidence/round31/desktop/log.txt`), 가로 터치 45,700점 (`evidence/round31/touch-568x320/report.json`), 세로 터치 47,150점 (`evidence/round31/touch-390x844/report.json`)으로 각각 11웨이브와 84기를 마치고 새 캠페인을 시작했다. PC 패배 후 재도전, 터치 새로고침 후 최고 점수 유지, 자동 검사 54개 (`evidence/round31/tests.txt`)가 통과했다. [움직임 검사](../../02/motion.test.mjs)는 150개 경계·방향·시간 조합에서 돌진 거리, 별도 검사에서 정지·복귀와 짧은 통로 돌진을 확인했다.
- 공개 파일 (`evidence/round31-files.json`) · **15개 총 948,392바이트**다. 최대 파일인 **game.js 604,254바이트**만 1,802바이트 늘었다. 개별 파일 gzip 9단계 합은 494,751바이트로 767바이트 늘었다. 새 배포용 이미지나 외부 요청은 없다. [검사 도구](../../02/dash-report.mjs)로 이전 대표 PNG 30장의 SHA-256 일치를 확인했다.
- **한계** · 눈 중심의 위치를 측정했으므로 모든 장면에서 몸 전체와 손가락이 겹치지 않는다고 보장할 수 없다. 추진광이 보일 때 한 번 더 그리며 카메라 시야가 넓어져 보이는 물체 수도 달라질 수 있다. 568×320 오른쪽 회피 62단계의 WebGL 호출은 214회에서 215회가 됐다. WebGL 2가 필요하다. 브라우저 시간을 단계별로 진행하고 Chrome 터치 에뮬레이션을 사용했다. 실제 휴대전화, 실시간 프레임 속도, Safari, Firefox와 호스팅 전송량은 확인하지 않았다. 공용 파일 변경, 스테이징, 커밋, 푸시와 배포는 하지 않았다.

---

## 30차 플레이 버전 · 2026-12-13 KST

[게임 실행](../../../public/games/02/index.html) · [지구 첫 사격 원본](progress/030.webp) · [근접전 개선 전](evidence/round30/before-wait.webp) · [개선 후](evidence/round30/after-wait.webp) · [회피 직후](evidence/round30/touch-evade.webp) · [회차 기록](../../02/progress/turns.jsonl)

**무리 속에서 가장 먼저 공격할 괴수를 구분할 수 있다.** 현재 위치를 위협하는 근접 공격 중 남은 시간이 가장 짧은 괴수의 갑각이 짙은 주황색으로 빛난다. 공격이 다가오면 빛이 머리에서 턱으로 내려온다. 범위를 벗어나면 그 괴수에 잠시 청록빛과 체크 표시가 뜬다. 이는 해당 공격을 피했다는 신호이며 다른 괴수의 공격에는 여전히 노출될 수 있다. 공격자 선택은 기존 느낌표와 회피 방향 안내가 쓰는 [판정](../../02/src/combat.js)을 공유한다. 주변 괴수와 겹치던 화면상의 광채를 걷어내고, 명중할 때 푸른빛이 맞은 곳 주변에만 번지도록 조정했다.

[전장별 조명](../../02/src/lighting.js)을 해병의 [갑옷](../../02/src/armor.js)과 괴수의 갑각에 적용했다. 지구에서는 주황빛 노을이 외곽을 비추고 달에서는 차가운 빛이 모서리에 맺힌다. 우림에서는 지면과 같은 나뭇잎 그림자가 지나간다. 모성의 분홍색 생체광은 여왕을 쓰러뜨리면 잦아들고 콜로니에서는 측면과 천장의 조명이 청색 장갑에 비친다. 피격 판정과 조작은 그대로다. WASD 또는 방향키로 이동하고 마우스 왼쪽 버튼으로 사격한다. F를 누르면 자동 조준과 연사를 함께 한다. Space는 돌진, E는 펄스, R은 재장전이다. 터치에서는 왼쪽 이동 패드와 오른쪽 사격·돌진·펄스 버튼을 사용한다.

### 30차 검증

- **같은 위치에서 전후 비교** · Chrome 158.0.8127.108에서 [브라우저 입력과 관측](../../02/focus-light.mjs)을 기록했다. 1280×720 지구 전투의 126번째 단계에서 괴수 6기가 접근했고 체력 58, 경고 0.5초, 표시 중심 (488.3, 467.1)이 일치했다. 원본 픽셀 비교 (`evidence/round30/comparison.json`)에서 공격자의 이마 (458, 450)를 중심으로 한 31×19픽셀 평균 RGB는 (146, 63, 156)에서 (197, 99, 89)로 바뀌었다. 바로 뒤 괴수의 이마 (401, 382)는 (132, 64, 166)에서 (137, 71, 167)로 보라색을 유지했다.
- **회피** · PC (`evidence/round30/after-1280-evade.json`), 가로 터치 (`evidence/round30/after-568-evade.json`), 세로 터치 (`evidence/round30/after-390-evade.json`)에서 58단계에 주황색 경고와 DANGER가 함께 나타났다. 59단계에 Space 또는 DASH를 눌러 62단계에 청록색으로 바뀌고 위험 문구가 사라졌다. 67단계에는 해당 경고가 끝났으며 체력은 세 경우 모두 100을 유지했다. 가로 터치 재촬영 (`evidence/round30/touch-568-evade.json`)에서도 세 시점의 측정값이 일치했다.
- **렌더링** · 직전 빌드 (`evidence/round30/before-1280-shoot.json`)와 현재 빌드 (`evidence/round30/after-1280-shoot.json`)의 첫 자동 사격 시 WebGL 그리기 호출은 지구 159회, 달 147회, 우림 177회, 모성 140회, 콜로니 143회였다. 근접전은 양쪽 모두 247회였다. [비교 검사](../../02/focus-report.mjs)에서 10개 플레이 경로의 47개 시점 모두 호출 수, 체력, 표시 문구와 경고 대상 표시 유무가 일치했다. 기존 29회차까지의 대표 PNG 29장과 29회차의 추가 PNG 4장도 기존 SHA-256과 일치했다.
- **다섯 전장 완주** · PC 47,600점 (`evidence/round30/desktop/log.txt`), 568×320 터치 45,700점 (`evidence/round30/touch-568x320/report.json`), 390×844 터치 47,150점 (`evidence/round30/touch-390x844/report.json`)으로 각각 11웨이브 84기를 모두 마치고 새 캠페인을 시작했다. PC 패배 후 재도전과 일시정지, 터치 새로고침 후 최고 점수 유지도 확인했다. [조명 검사](../../02/lighting.test.mjs) 5개를 포함한 자동 검사 51개 (`evidence/round30/tests.txt`)가 모두 통과했다.
- **공개 파일 (`evidence/round30-files.json`)** · 15개 총 **946,590바이트**다. 최대 파일인 **game.js 602,452바이트**만 바뀌어 3,247바이트 증가했다. 각 파일을 gzip 9단계로 압축한 합은 493,984바이트로 1,388바이트 늘었다. 배포용 이미지와 외부 요청을 추가하지 않았다.
- **한계** · WebGL 2가 필요하다. 빛과 반사는 셰이더로 근사한다. 가로 568×320에서 회피 직후 왼쪽 이동 패드와 괴수 일부가 겹치지만 체크 표시는 패드 위에 보였다. 재현을 위해 브라우저 시간을 단계별로 진행했고 터치는 Chrome 에뮬레이션으로 검사했다. 그리기 호출 수로 실기기 성능을 판단할 수 없다. 실제 휴대전화, Safari, Firefox, 실시간 프레임 속도와 호스팅 전송량은 측정하지 않았다. 공용 파일 변경, 스테이징, 커밋, 푸시와 배포는 하지 않았다.

---

## 29차 플레이 버전 · 2026-12-13 KST

[게임 실행](../../../public/games/02/index.html) · [지구 전투 원본](progress/029.webp) · [회차 기록](../../02/progress/turns.jsonl) · 공개 파일별 크기와 SHA-256 (`evidence/round29-files.json`)

**전장마다 다른 빛과 그림자**를 적용했다. 사격한 위치와 명중 지점이 바닥을 짧게 밝힌다. [지면 셰이더](../../02/src/surface.js)는 기존 지면을 그릴 때 카메라 위치와 광원 방향으로 반사 위치를 계산한다. [접지 그림자](../../02/src/contact.js)는 해병의 장화와 괴수 발끝의 높이에 따라 짙기가 달라진다. 비행하거나 도약하면 그림자가 넓고 옅어진다. 지구와 콜로니에는 움직이는 괴수의 눈빛도 비친다.

| 전장 | 28차 화면 | 29차 화면 | 지면 연출 | 첫 사격 시 WebGL 그리기 호출 |
| --- | --- | --- | --- | ---: |
| 지구 | [이전](progress/028.webp) | [교량](progress/029.webp) | 노을과 대피선 추진광이 젖은 노면에서 잘게 갈라진다. | 162 → 159 |
| 달 | 이전 (`evidence/round28-maps/1280-MOON.png`) | 달 기지 (`evidence/round29/moon.png`) | 차가운 광물 입자와 진입로 유도등이 두드러진다. | 150 → 147 |
| 고대우림 | 이전 (`evidence/round28-maps/1280-VIRIDIA.png`) | 숲길 (`evidence/round29/viridia.png`) | 나뭇잎 사이로 스며든 햇빛이 이끼 위에서 흔들린다. | 180 → 177 |
| 생체 모성 | 이전 (`evidence/round28-maps/1280-HIVEWORLD.png`) | 생체 조직 (`evidence/round29/hiveworld.png`) | 거대한 눈과 기관의 빛이 바닥에 맥동하며 여왕 처치 후 잦아든다. | 143 → 140 |
| 콜로니 내부 | [이전](evidence/round28-maps/1280-COLONY.webp) | [격납고](evidence/round29/colony.webp) | 금속 바닥에 천장등과 측면등이 길게 비치고 문이 열릴 때 비상등 반사가 바뀐다. | 146 → 143 |

### 29차 브라우저 검증

- Chrome 158.0.8127.108에서 [비교 도구](../../02/surface-view.mjs)로 공개 빌드를 변경 전 (`evidence/round29/before-1280.json`)과 변경 후 (`evidence/round29/after-1280.json`)에 실행했다. 표의 수치는 1280×720에서 같은 첫 자동 사격 프레임에 기록했다. 지구의 두 비교용 PNG는 같은 좌표에 마우스로 한 발 쏜 화면이다. 그림자를 한 번에 그려 전장마다 호출이 3회 줄었다. 실기기 프레임 속도는 측정하지 않았다.
- 밝기 비교 (`evidence/round29/comparison.json`)에서 달의 공중 괴수 아래가 검은 구멍처럼 보이던 현상을 확인했다. 중심 (663, 389)과 옆 (735, 389)의 25×11픽셀 평균 밝기는 255점 기준으로 각각 46.4와 107.9에서 121.0과 124.1로 바뀌었다. 같은 좌표의 두 화면에서 측정한 값으로, 사격 시 카메라 떨림 때문에 위치가 조금 달라질 수 있다.
- PC 및 가로 터치 (`evidence/round29/after-568.json`), 세로 터치 (`evidence/round29/after-390.json`) 15개 경로에서 한 발 사격, 일시정지와 재개 시 27발 유지, 재시작 시 체력 100과 28발 복구를 확인했다. 가로 568×320 적 공격 회피 (`evidence/round29/hazards-timing.json`)에서 포자 낙하, 달 중계기, 랩터 매복, 생체 핵과 콜로니 지면 공격 경고가 각각 보였다. 사격에서 돌진으로 손가락을 밀었을 때 다섯 번 모두 재사용 대기가 1.8초로 표시됐고 공격 전후 체력은 100이었다.
- PC 47,600점 (`evidence/round29/desktop/log.txt`), 가로 터치 45,700점 (`evidence/round29/touch-568x320/report.json`), 세로 터치 47,150점 (`evidence/round29/touch-390x844/report.json`)으로 각각 11웨이브와 84기를 모두 마치고 새 캠페인으로 재시작했다. PC 패배 후 재도전, 터치 새로고침 후 최고 점수 유지와 자동 검사 46개 (`evidence/round29/tests.txt`)도 통과했다. 전투 속도와 상태를 비교하기 위해 브라우저 시계를 단계별로 진행했다.
- **공개 폴더**는 파일 15개 총 **943,343바이트**이며 최대 단일 파일은 **game.js 599,205바이트**다. 28차와 비교해 game.js만 7,255바이트 늘었다. 개별 파일을 gzip 9단계로 압축한 합계는 492,596바이트로 3,147바이트 늘었다. 새 외부 요청과 배포용 이미지 파일은 없다. 기존 회차 PNG 28장의 SHA-256이 모두 이전 기록과 일치한다.
- **한계**로 광원과 눈빛 반사는 지면에 투영한 근사 효과라 사물 전체가 비치지는 않는다. WebGL 2가 필요하다. 터치는 Chrome 에뮬레이션으로 검사했다. 휴대전화 실기기, Safari, Firefox, 실제 호스팅 전송량은 확인하지 않았다. 조작과 저장 방식은 아래와 같다. 공용 파일 변경, 스테이징, 커밋, 푸시, 업로드와 배포는 하지 않았다.

---

## 28차 플레이 버전 · 2026-12-12 KST 보존 기록

[게임 실행](../../../public/games/02/index.html) · 최종 타이틀 (`evidence/round28-maps/1280-title.png`) · [전투 원본](progress/028.webp) · [터치 조작 안내](evidence/round28-verified/touch-480x320.webp) · [턴별 기록](../../02/progress/turns.jsonl)

**최종 확인** · Chrome에서 PC, 가로 터치와 세로 터치로 다섯 전장 11웨이브를 모두 마쳤다. 15개 전장별 검사 (`evidence/round28-maps/report.json`)에서 재개와 임무 재시작을 확인했다. 배포 대상 (`evidence/round28-files.json`)은 15개 파일 936,088바이트이며 가장 큰 파일은 game.js 591,950바이트다.

<details>
<summary>1~28차 실제 플레이 화면과 초기 타이틀</summary>

타이틀 (`evidence/title.png`) · [첫 전투 원본](progress/001.webp) · [2차 전투 원본](progress/002.webp) · [3차 전투 원본](progress/003.webp) · [4차 전투 원본](progress/004.webp) · [5차 전투 원본](progress/005.webp) · [6차 전투 원본](progress/006.webp) · [7차 전투 원본](progress/007.webp) · [8차 전투 원본](progress/008.webp) · [9차 전투 원본](progress/009.webp) · [10차 전투 원본](progress/010.webp) · [11차 전투 원본](progress/011.webp) · [12차 전투 원본](progress/012.webp) · [13차 전투 원본](progress/013.webp) · [14차 전투 원본](progress/014.webp) · [15차 전투 원본](progress/015.webp) · [16차 전투 원본](progress/016.webp) · [17차 전투 원본](progress/017.webp) · [18차 전투 원본](progress/018.webp) · [19차 전투 원본](progress/019.webp) · [20차 전투 원본](progress/020.webp) · [21차 전투 원본](progress/021.webp) · [22차 전투 원본](progress/022.webp) · [23차 전투 원본](progress/023.webp) · [24차 전투 원본](progress/024.webp) · [25차 전투 원본](progress/025.webp) · [26차 전투 원본](progress/026.webp) · [27차 전투 원본](progress/027.webp) · [28차 전투 원본](progress/028.webp)

</details>

영어로 진행하는 1인용 3인칭 방어전이다. **Start Campaign**에서 지구로 출격하거나 **Mission Select**에서 다섯 곳 중 하나를 바로 고른다. 해병은 민간인 대피를 지키다가 침공 신호를 추적해 모성의 지휘 개체를 쓰러뜨리고, 마지막으로 피난 콜로니를 방어한다. 웨이브가 바뀌면 체력을 최대 18 회복한다. 제한 시간 내에 연속 처치하면 점수가 최대 4배까지 오른다. 전투 중 패배하면 **Try Again**, 승리하면 **Next Mission**, 결말 뒤에는 **New Campaign**으로 다시 시작한다.

| 전장과 실제 화면 | 구성 | 임무 |
| --- | --- | --- |
| Earth · Breakwater (`evidence/round28-maps/1280-EARTH.png`) · 가로 (`evidence/round28-maps/568-EARTH.png`) · 세로 (`evidence/round28-maps/390-EARTH.png`) | 2웨이브, 14기 | 해안 교량에서 [낙하 포자](evidence/round13-fixed-still-desktop/1-frame-165.webp)를 피하며 마지막 대피선 엄호 |
| Moon · Tranquility Base (`evidence/round28-maps/1280-MOON.png`) · 가로 (`evidence/round28-maps/568-MOON.png`) · 세로 (`evidence/round28-maps/390-MOON.png`) | 2웨이브, 15기 | 빔 조준을 피하거나 펄스로 끊고 달 기지의 중계기 회수 |
| Viridia · Ancient Rainforest (`evidence/round28-maps/1280-VIRIDIA.png`) · 가로 (`evidence/round28-maps/568-VIRIDIA.png`) · 세로 (`evidence/round28-maps/390-VIRIDIA.png`) | 2웨이브, 17기 | [랩터 매복](evidence/round14-final-still-desktop/3-frame-51.webp)과 가시뿌리를 피하고 봉인 17개를 밝혀 관문 개방 |
| Hiveworld · The Living Core (`evidence/round28-maps/1280-HIVEWORLD.png`) · 가로 (`evidence/round28-maps/568-HIVEWORLD.png`) · 세로 (`evidence/round28-maps/390-HIVEWORLD.png`) | 2웨이브, 15기 | [세 갈래 공격](evidence/round8-final/warning.webp)을 피하며 Brood Queen을 격파해 모성의 지휘망 차단 |
| [Colony · Haven Interior](evidence/round28-maps/1280-COLONY.webp) · 가로 (`evidence/round28-maps/568-COLONY.png`) · 세로 (`evidence/round28-maps/390-COLONY.png`) | 3웨이브, 23기 | [에너지 장벽](evidence/round9-final/wall.webp)을 통과해 Hive Regent 격파 후 피난처 개방 |

## 조작

- **Controls**를 열면 터치 기기에서는 그림 안내, PC에서는 키보드와 마우스 안내가 먼저 보인다. **Keyboard**와 **Touch**로 전환하고 **Back**으로 메인 메뉴나 일시정지 화면에 돌아간다.

- 캠페인 임무를 마치면 점수가 저장된다. 타이틀의 **Continue** 또는 Enter로 다음 전장 첫 웨이브부터 이어간다. **Mission Select**로 고른 단독 임무는 캠페인 진행에 영향을 주지 않는다. **New Campaign**에서 **Keep Checkpoint**로 돌아가거나 **Start Over**로 지구에 출격한다. 새로 시작한 지구 임무를 마치면 이전 체크포인트를 교체하고 최고 점수는 유지한다.

- WASD 또는 방향키로 전후좌우 이동. 마우스로 조준하고 왼쪽 버튼을 누르면 연사한다. F를 누르고 있으면 자동 조준과 사격을 함께 한다.
- 클릭 직후 마우스를 옮겨도 첫 발은 누른 위치를 향한다. 버튼을 계속 누르면 다음 발부터 새 위치를 따라간다. 흰색 X는 명중, 금색 원 안의 X는 처치다. 두 표시 모두 빔이 닿은 자리에 잠시 남는다.
- 주황색 꺾쇠가 가장 먼저 닿을 근접 공격의 주체를 가리킨다. DASH LEFT 또는 DASH RIGHT가 뜰 때 방향을 놓고 돌진하면 안내 방향으로 움직인다. PULSE NOW가 뜨면 E나 터치 펄스 버튼을 누른다. MOVE가 뜨면 안내한 쪽으로 걷는다.
- Space로 이동 방향으로 돌진한다. E는 가까운 적을 밀어내고 적 발사체를 지우는 펄스다. R은 재장전이며 탄창이 비면 자동으로 장전한다.
- 앞으로 돌진해 지상 괴수와 부딪히면 근접 공격을 끊고 밀어낸다. 직접 피해는 없고 공중 적, 도약 중인 랩터, 보스에게는 적용되지 않는다. 옆으로 피했을 때 청록색 체크는 해당 괴수의 공격 범위를 벗어났다는 뜻이다.
- 원형 경고의 바깥 테두리가 피해 범위다. 안쪽 금빛 원이 작아질수록 충돌이 가까워진다. CLEAR가 뜨면 현재 원을 벗어난 상태다. 원 안에서 방향 입력을 놓고 돌진하면 원 밖 착지점을 찾는다. 이동 키나 스틱을 누르면 입력한 방향을 따른다. 달의 중계기 공격은 펄스로 끊을 수 있다.
- 모성 여왕이 쏜 세 구체 중 삼각형으로 표시한 구체가 현재 경로에서 가장 먼저 닿는다. STOP이 뜨면 이동 키나 스틱을 놓고, KEEP MOVING이 뜨면 현재 방향으로 계속 걷는다. PULSE는 E로 구체를 지우라는 안내다. 옆의 초 단위 숫자는 지금대로 움직일 때 충돌까지 남은 시간이다.
- 콜로니 장벽은 LEFT 또는 RIGHT 방향의 초록 통로로 피한다. 흰 선은 현재 위치, 원은 장벽이 닿을 때의 예상 위치다. STOP이 뜨면 이동을 놓는다. IN GAP은 현재 통로 안에 있다는 뜻이다. 방향을 놓고 돌진하면 통로 반대편으로 지나치지 않도록 거리를 줄인다. 날아오는 장벽과 구체는 펄스 한 번으로 함께 지울 수 있다.
- 위습이 충전을 시작하면 분홍 점선에서 옆으로 벗어난다. WISP FIRE의 SIDESTEP은 측면 회피, PATH CLEAR는 현재 위습 공격 경로에서 이탈, TURN BACK은 계속 걸으면 구체와 충돌할 수 있다는 안내다. 펄스로 이미 날아오는 구체를 없앨 수 있다.
- Esc 또는 P는 일시정지와 재개, M은 음소거다. 일시정지 화면에서 현재 웨이브, 처치 수, 체력과 탄수를 보고 임무를 재시작하거나 메인 메뉴에 돌아갈 수 있다. 다른 탭으로 전환하거나 터치로 이동·사격하는 중 가로와 세로를 바꾸면 자동으로 멈춘다. 손을 뗀 뒤 **Resume**을 누르고 새로 조작한다.
- 터치에서는 왼쪽 스틱으로 이동하고 오른쪽 조준점 버튼을 누르고 있으면 연사한다. 누른 손가락을 왼쪽 화살표로 밀면 돌진하고 위쪽 별로 밀면 펄스를 쓴다. 다시 사격 버튼으로 돌아가면 다음 기술을 쓸 수 있다. 기술을 직접 탭해도 된다. F와 사격 버튼은 짧게 누르면 한 발씩 나간다. 근접 공격의 붉은 바닥을 벗어나거나 펄스로 공격을 끊을 수 있다.
- 고대우림의 가시뿌리는 펄스로 취소할 수 없다. RAPTOR AMBUSH 또는 THORN ROOTS 경고가 뜨면 먼저 이동하거나 돌진해 구역을 빠져나간다.

## 정적 파일과 개발 경로

- 공개 폴더는 `Astra63/3d-games/public/games/02/`다. 현재 파일 15개 합계 **936,088바이트**, 최대 단일 파일은 **game.js 591,950바이트**다. 파일별 크기와 SHA-256 (`evidence/round28-files.json`)에 압축 전 크기와 로컬 gzip 측정치를 기록했다. 실서버 전송량은 측정하지 않았다. 이전 크기 기록은 1차 (`evidence/files.json`), 2차 (`evidence/round2-files.json`), 3차 (`evidence/round3-files.json`), 4차 (`evidence/round4-files.json`), 5차 (`evidence/round5-files.json`), 6차 (`evidence/round6-files.json`), 7차 (`evidence/round7-files.json`), 8차 (`evidence/round8-files.json`), 9차 (`evidence/round9-files.json`), 10차 (`evidence/round10-files.json`), 11차 (`evidence/round11-files.json`), 12차 (`evidence/round12-files.json`), 13차 (`evidence/round13-files.json`), 14차 (`evidence/round14-files.json`), 15차 (`evidence/round15-files.json`), 16차 (`evidence/round16-files.json`), 17차 (`evidence/round17-files.json`), 18차 (`evidence/round18-files.json`), 19차 (`evidence/round19-files.json`), 20차 (`evidence/round20-files.json`), 21차 (`evidence/round21-files.json`), 22차 (`evidence/round22-files.json`), 23차 (`evidence/round23-files.json`), 24차 (`evidence/round24-files.json`), 25차 (`evidence/round25-files.json`), 26차 (`evidence/round26-files.json`), 27차 (`evidence/round27-files.json`)에 보존했다.
- 모든 경로는 상대 경로다. 별도 서버 API나 외부 CDN은 없다. 기본 설정에서는 타이틀 로딩 직후 게임 번들을 요청한다. 임무 미리보기는 임무 선택, 캠페인 결과, 새 캠페인 확인 화면에서 요청하며 AVIF를 지원하지 않으면 타이틀에 지구 미리보기를 쓴다. 로컬 저장소를 사용할 수 있으면 개별 임무와 전체 캠페인의 최고 점수, 음소거 설정, 진행 중인 캠페인에서 완료한 임무별 점수를 기록한다.
- [원본 코드](../../02/src)와 도구는 `Astra63/3d-games/work/02/` 안에 있다. Node.js와 AVIF 인코딩이 가능한 ImageMagick 환경에서 `npm ci`, `npm run build`로 재생성한다. Three.js, Rajdhani, Barlow Condensed의 [배포 고지](../../../public/games/02/licenses.txt)를 포함했다.
- 메뉴용 해병과 괴수 일러스트는 내장 image_gen으로 제작했다. [프롬프트](../../02/art/README.md) · [원본](../../02/art/splash.png) · [배포용 AVIF](../../../public/games/02/splash.avif). 전투 캐릭터와 지형은 Three.js로 생성한다. 임무 선택 썸네일은 실제 브라우저 화면을 잘라 WebP로 저장했다.
- `node capture.mjs 1`은 지구 시작 약 0.94초에 조준점 (665, 348)로 한 발 쏜 1280×720 브라우저 원본 PNG를 기록한다. 비교를 위해 브라우저 시계를 고정하고 프레임을 진행한다. 게임 로직과 상태는 그대로 사용한다. 파일이 있으면 덮어쓰기가 차단된다. 후속 턴에는 새 번호를 사용한다.

## 1차 검증 · 2026-12-12 KST

- `node check.mjs`로 로컬 HTTP 경로에서 Chrome 158의 실제 키보드와 포인터 입력을 자동화했다. 영어 안내와 사운드 토글을 확인하고, 마우스로 적 1기를 쓰러뜨린 뒤 이동, 돌진, 재장전 (`evidence/dash-reload.png`), 일시정지 (`evidence/pause.png`), 재개, 임무 재시작, 패배 (`evidence/lost.png`)와 재도전을 실행했다.
- 재도전 후 F 자동 사격과 좌우 이동 및 펄스로 각 무대를 차례로 통과했다. 14 + 15 + 17 + 15 + 23 = 84기를 처치하고 Haven Saved 결말 (`evidence/result-4.png`)을 확인했다. 자동 조준을 쓴 결과이므로 수동 사격 숙련도를 뜻하지 않는다. 새 캠페인을 시작해 지구로 복귀했고 새로고침 후 다섯 기록 (`evidence/saved.png`)이 남았다. 검증 로그 (`evidence/browser.txt`)에 콘솔 및 페이지 오류가 없었다.
- `node devices.mjs`에서 파일 직접 실행 시 글꼴 사전 로딩에 CORS 오류가 발생해 해당 프리로드를 제거했다. 수정 후 같은 테스트에서 파일 직접 실행과 모성 진입, Chrome의 390×844 세로 (`evidence/touch-portrait.png`) 및 844×390 가로 (`evidence/touch-landscape.png`) 터치 화면, 펄스와 돌진, 일시정지와 재개가 통과했다.
- `npm test`에서 다섯 전장의 승패, 탄창 및 재장전, 펄스와 돌진을 검사하는 6개 테스트가 모두 통과했다. `node audit.mjs`로 최종 공개 폴더의 용량을 집계했다.

## 2차 검증 · 2026-12-12 KST

가까운 적의 공격 직전, 변경 전 (`evidence/round2-before/close.png`) · [변경 후](evidence/round2-final/close.webp) · 세로 화면 (`evidence/round2-portrait/close.png`)

- 해병을 화면 왼쪽에 두고 지상 괴수가 가까워질 때 카메라를 올렸다. 전진 중 상대가 몸에 파고들지 않도록 최소 간격을 조정했다. 공격 예고를 마름모로 강조하고, 웨이브와 점수, 돌진·펄스 아이콘 및 키 안내를 재배치했다.
- `node visibility.mjs`로 지구 첫 7.5초 동안 정지와 좌우 이동을 재현했다. 60Hz 시뮬레이션에서 4프레임마다 6m 이내 최단 거리 지상 적의 중심에 광선을 보내 해병 메시가 앞을 막는지 검사했다. 4개 해상도의 결과 (`evidence/round2-visibility.json`) 중 1280×720은 162개 표본에서 94건이 0건으로 줄었다. 네 해상도 전체는 664개 표본 중 381건에서 0건이다. 이 수치는 해당 경로에서의 해병과 조준선 교차만 측정한다. 적끼리의 가림이나 지형, 화면 효과, 모든 가능한 입력은 포함하지 않는다.
- `node flanks.mjs round2-edges`로 다섯 전장에서 오른쪽 끝, 전진 후, 자동 사격하며 왼쪽 이동 후의 실제 Chrome 화면 15장을 검사했다. 모성의 가시와 우림 나무가 막는 곳을 확인해 가까운 지형을 옮기고 경계에서 카메라의 오른쪽 이동량을 제한했다. 경계 수정 전 (`evidence/round2-flanks/contact.jpg`)과 수정 후 (`evidence/round2-edges/contact.jpg`)를 비교할 수 있다.
- `node encounter.mjs`로 접근, 공격 예고, 자동 사격, 돌진, 좌우 이동과 펄스를 확인했다. `npm test`의 6개 검사도 통과했다. `node run-through.mjs round2-verified`는 Chrome에서 브라우저 시계를 단계별로 진행해 수동 사격과 장전, 패배, 재시도, 5개 임무와 결말, 캠페인 재시작까지 확인한다. 최종 실행 로그 (`evidence/round2-verified/log.txt`)와 콜로니 보스전 (`evidence/round2-verified/boss4.png`)을 남겼다.

## 3차 검증 · 2026-12-12 KST

동일한 8개 동작의 2차 화면 (`evidence/round3-before/contact.jpg`) · 3차 화면 (`evidence/round3-final/contact.jpg`) · 새 임무 선택 화면 (`evidence/round3-menu/select.png`)

- 파란 장갑을 단면별로 모델링하고, 헬멧 옆까지 이어지는 청록 바이저, 곡면을 따라가는 어깨 표식과 등 쪽 동력 장치를 제작했다. 별도 외부 모델은 사용하지 않았다. 사격과 돌진 때는 푸른빛이 장갑에 반사된다.
- 좌우, 전후, 대각선 이동 시 실제 이동량에 맞춰 발을 번갈아 딛고 정지하면 기본자세로 돌아오게 했다. 두 관절의 각도를 역으로 계산해 무릎을 굽히고 조준과 장전 동작에 양손이 따라가게 했다. `node motion.mjs round3-final`로 정지, 두 보행 시점, 옆걸음, 사격, 장전, 돌진, 정지 복귀를 같은 입력으로 촬영했다. 이 비교 사진은 캐릭터 위주의 브라우저 화면 일부이고, 진행 기록은 전체 화면 원본이다.
- `npm test`는 8개 검사를 통과했다. 5개 이동 방향의 발 복귀와 240프레임의 팔·다리 관절 연결을 포함한다. 조준 시 최대 약 17%까지 늘어나던 왼팔을 수정하고 동일한 시퀀스에서 관절 길이 변화가 0.1% 이내임을 확인했다. 근접 시야 검사 (`evidence/round3-visibility.json`)에서 4개 해상도의 664개 표본 중 해병이 조준선을 가린 경우는 없었다.
- Chrome에서 `node run-through.mjs round3-run`으로 수동 사격, 패배, 재도전과 5개 임무의 84기 처치 및 결말, 새 캠페인 복귀를 확인했다. 실행 로그 (`evidence/round3-run/log.txt`)와 세로 화면 (`evidence/round3-phone/start.png`)을 남겼다. 메뉴 이미지도 새 WebGL 렌더로 교체하고 [우림 직접 진입과 사격](evidence/round3-menu/forest.webp)을 확인했다.

## 4차 검증 · 2026-12-12 KST

괴수 접근과 공격 전 12장 (`evidence/round4-before/contact.jpg`) · 변경 후 같은 시점 12장 (`evidence/round4-final/contact.jpg`) · [모성의 여왕](evidence/round4-verified/boss3.webp) · 콜로니의 지배자 (`evidence/round4-verified/boss4.png`) · 임무별 미리보기 (`evidence/round4-menu/contact.jpg`)

- 괴수 6종의 형태와 움직임을 구분했다. 기본형에는 뒤로 뻗은 뿔, 돌진형에는 붉은 갈기와 네 다리, 중장형에는 장갑 앞발, 비행형에는 날개 네 장을 달았다. 여왕은 부채꼴 왕관, 지배자는 큰 주황색 외눈으로 구별한다. 지상형은 발을 번갈아 디디고, 공격 직전에 몸을 낮추고 턱을 벌린다. 경고 표시 둘레의 원이 줄어들면 공격하고 0.32초에 걸쳐 물러난다.
- 큰 개체를 중심으로 작은 개체가 옆으로 흐르도록 간격을 조절했다. 다른 개체의 얼굴에 겹치는 체력 막대는 조준 대상과 공격 경고를 제외하고 숨긴다. 콜로니 조정 전 (`evidence/round4-test/titan70.png`)과 조정 후 (`evidence/round4-final/titan70.png`)를 확인했다. 세로 화면 (`evidence/round4-mobile/close.png`)에서는 가까운 괴수끼리 원근상 일부 겹침이 남는다.
- `node spacing.mjs`에서 각 임무 첫 7초간 정지 또는 좌우 이동과 돌진을 60Hz로 재현했다. 등장 0.16초가 지난 지상 개체 쌍의 매 프레임 중심 거리를 두 크기의 합으로 나눴다. 24,106개 표본에서 이 값이 0.83 미만인 경우가 간격 조정 전 2,005건 (`evidence/round4-before/spacing.json`)에서 조정 후 0건 (`evidence/round4-final/spacing.json`)으로 줄었다. 1.08 미만인 경우는 2,962건에서 621건으로 줄었다. 이 수치는 위치의 근접도를 나타내며 메시나 화면의 겹침을 직접 측정하지 않는다.
- `npm test`에서 10개 검사가 통과했다. 지상형 5종의 직선 보행을 각각 120프레임 검사해 관절 연결과 지면에 딛고 있는 발의 위치를 확인했다. 지구의 첫 공격을 받으면 체력 86, 회피하면 100이 남았다. 조준선 검사 (`evidence/round4-visibility.json`)는 해상도 4종의 680개 표본에서 해병 가림 0건이었다.
- Chrome에서 수동 처치와 장전 (`evidence/round4-verified/manual.png`)을 확인했다. 기존 검증 도구는 무조작 15.6초 시점에 패배를 가정해 시간 초과가 발생했다. 실제 종료 화면을 기다리도록 바꿔 재실행한 결과 18.2초 이내에 패배를 확인했다. 재도전 뒤 F 자동 사격과 좌우 이동, 펄스로 11개 웨이브의 84기를 처치했다. 결말 (`evidence/round4-verified/won.png`)과 새 캠페인 복귀까지 브라우저 오류가 없었다 (`evidence/round4-verified/log.txt`).

## 5차 검증 · 2026-12-12 KST

지구 교량 10장면 변경 전 (`evidence/round5-before/contact.jpg`) · 동일 입력 변경 후 (`evidence/round5-final/contact.jpg`) · [이륙](evidence/round5-final/takeoff.webp) · 출발 (`evidence/round5-final/departure.png`) · 390×844 세로 (`evidence/round5-phone/start.png`)

- 첫 장면에서 마지막 대피선 엄호라는 임무가 무전으로만 전달됐다. 교량 옆을 지나가는 첫 수송선과 오른쪽 착륙장의 마지막 수송선을 3D로 제작했다. 2웨이브의 마지막 적을 처치하면 **Shuttle departing** 안내와 함께 두 번째 기체가 이륙한다. 수송선에는 별도 체력이나 피격 판정이 없으며 승리 조건은 기존의 14기 처치다.
- [노을과 교량](../../02/src/harbor.js)은 캔버스에 그린 하늘과 노면, 거리별 건물과 부두, 시간에 따라 반사가 변하는 바다로 구성했다. 수면 반사는 셰이더로 그린 근사 효과다. [수송선](../../02/src/shuttle.js)의 창문과 조종석, 이륙 분사광을 모델링했다. 새 외부 자산 없이 지구의 임무 미리보기 (`evidence/round5-menu/contact.jpg`)도 교체했다.
- Chrome에서 `node breakwater.mjs round5-final`로 지구 14기 처치, 임무 재시작과 좌우 이동을 포함한 10장면을 이전과 같은 입력으로 비교했다. 중간 버전의 케이블 가림 (`evidence/round5-sky/approach.png`)과 점수판에 가린 기체 (`evidence/round5-deck/departure.png`)를 확인한 뒤 경로와 착륙장 높이, 안내 시간을 조정했다.
- `node evacuation.mjs round5-delay`에서 13기 처치 후 4.55초 동안 사격을 멈췄다. 착륙장 대기 (`evidence/round5-delay/waiting.png`)와 14번째 처치 후 이륙 (`evidence/round5-delay/flight.png`)을 확인했다. 이륙 중 5.2초간 일시정지하고 재개 (`evidence/round5-delay/resumed.png`)하자 기체 주변 467×174픽셀의 PNG가 정지 직전과 일치했다. 0.52초 후 (`evidence/round5-delay/later.png`) 이동과 임무 완료도 확인했다 (`evidence/round5-delay/checks.json`).
- `npm test` 10개가 통과했다. 근접 조준선 680개 (`evidence/round5-visibility.json`)에서 해병에 의한 가림은 없었다. Chrome 실행 기록 (`evidence/round5-verified/log.txt`)에서 패배 후 재도전, 5개 임무 84기 처치, 결말과 새 캠페인 복귀가 오류 없이 끝났다. `node capture.mjs 5`로 1280×720 [전체 화면 원본](progress/005.webp)을 보존했다.

## 6차 검증 · 2026-12-12 KST

달 기지 17장면 변경 전 (`evidence/round6-before/contact.jpg`) · 동일 입력 변경 후 (`evidence/round6-final/contact.jpg`) · 세로 화면 비교 (`evidence/round6-phone/contact.jpg`) · [달 임무 진입 원본](progress/006.webp)

- [달 기지](../../02/src/moon.js)에 태양광 패널, 연결 통로와 거주동, 6륜 탐사차를 추가했다. 달의 분화구와 바퀴 자국은 실행 중 생성한 텍스처다. 하늘에 보이는 지구의 대륙과 구름은 셰이더로 생성한 가상의 형태다. 임무 선택 카드도 갱신했다.
- [중계기](../../02/src/relay.js)는 각 웨이브 시작 약 4.1초 후에 플레이어 위치를 고정하고 1.65초간 경고한 뒤 빔을 발사한다. 경고 원에서 걸어 나오거나 Space로 돌진하면 피할 수 있고 E 펄스로 조준을 끊을 수 있다. 위치 고정 (`evidence/round6-final/warning.png`)과 발사 (`evidence/round6-final/impact.png`)에서 체력 88이 70으로 줄었다. 15기 처치 후에는 청록색으로 바뀐 [중계기 회수 장면](evidence/round6-final/online.webp)을 확인했다.
- `node moon.mjs round6-final`로 발사·피격과 펄스 차단 (`evidence/round6-final/pulse.png`), 두 웨이브, 재시작과 좌우 이동을 확인했다. 세로 화면은 안테나가 보이도록 기지 뒤 능선에 재배치했다. 이전 (`evidence/round6-mobile/warning.png`)과 조정 후 (`evidence/round6-phone/warning.png`)를 비교했다. 터치 에뮬레이션에서 펄스 취소 (`evidence/round6-escape/interrupted.png`)와 재시작을 확인했다. 일반 적의 피해가 섞이지 않도록 F로 주변을 먼저 정리한 뒤 고정 시점 (`evidence/round6-escape/clearLock.png`)에서 돌진 버튼을 탭했다. 빔이 발사된 후 (`evidence/round6-escape/clearDodge.png`)에도 체력 100이 유지됐다.
- `npm test` 11개가 통과했다. 잠금 위치, 걸어서 회피, 돌진, 차단과 재사용 대기 중의 펄스, 웨이브 종료 시 취소를 포함한다. Chrome 기록 (`evidence/round6-verified/log.txt`)에서 패배·재도전, 5개 임무 84기 처치와 결말·새 캠페인 복귀가 오류 없이 끝났다. 파일 직접 실행으로 달 임무 진입도 확인했다. 이번 진행 캡처는 `node capture.mjs 6 2`로 같은 1280×720 카메라와 진행 시점을 유지하고 달의 비행형에 조준점을 맞췄다.
- 타이틀 WebP 품질 설정을 86에서 80으로 조정해 해상도 1672×941을 유지하면서 315,386바이트에서 245,586바이트로 줄였다. PC 타이틀 (`evidence/round6-menu/title.png`)과 모바일 타이틀 (`evidence/round6-touch/title.png`)을 검토했다. 공개 파일은 5차보다 51,007바이트 작아졌다.

## 7차 검증 · 2026-12-12 KST

우림 18장면 변경 전 (`evidence/round7-before/contact.jpg`) · 같은 입력 변경 후 (`evidence/round7-clear/contact.jpg`) · 세로 화면 (`evidence/round7-small/contact.jpg`) · 관문 개방 (`evidence/round7-clear/gate.png`)

- 큰 나무의 뿌리와 굽은 줄기, 여러 겹의 넓은 잎, 양치식물, 발광 버섯과 꽃을 [3D로 제작](../../02/src/rainforest.js)했다. [우림 바닥](../../02/src/glade.js)에는 이끼 낀 돌과 낙엽, 나뭇잎 사이로 비치는 빛과 떠다니는 포자를 넣었다. 바닥의 햇빛 무늬는 캔버스에서 생성하며 공기 중의 빛줄기는 반투명 평면 효과다.
- [살아 있는 관문](../../02/src/gate.js)은 괴수 한 기를 처치할 때마다 봉인 하나가 켜진다. 17기 처치 후 9장의 잎이 회전하며 다음 임무의 보랏빛 소용돌이가 나타난다. 변경 전 가려진 양쪽 봉인 (`evidence/round7-final/gate.png`)을 바깥 뿌리와 분리하고 세로 화면 (`evidence/round7-small/gate.png`)에서도 개방을 확인했다. 다음 전장 이동은 기존 **Next Mission** 버튼을 유지한다.
- 지면 공격에 **Thorn roots / Move!** 경고와 실제로 솟았다가 가라앉는 가시뿌리 (`evidence/round7-clear/retracted.png`)를 추가했다. Chrome에서 같은 2웨이브 공격을 제자리에서 맞아 체력 77 (`evidence/round7-clear/thorn.png`), 대각선 뒤로 돌진해 체력 100 (`evidence/round7-escape/dodge.png`)을 확인했다. 회피 비교는 `node evade.mjs round7-escape`로 실행했다.
- `node forest-view.mjs`에서 1280×720, 390×844, 844×390 화면으로 양쪽 경계의 전후 위치 9곳과 접근 거리 2개를 검사했다. 해병 머리·몸통과 세 방향 가상 목표점을 향한 시선 540개 중 식물에 막힌 수가 73개 (`evidence/round7-flora/sightlines.json`)에서 0개 (`evidence/round7-sightlines.json`)로 줄었다. 오른쪽 전진 시 가림 (`evidence/round7-flora/front.png`)과 수정 후 화면 (`evidence/round7-clear/front.png`)도 비교했다. 이 검사는 우림 식물과 선택한 시선의 교차를 측정한다.
- Chrome에서 두 화면 크기로 17기 처치, 재시작과 양측 이동을 확인했다. 전체 플레이 기록 (`evidence/round7-verified/log.txt`)에서 패배·재도전, 5개 임무의 84기 처치, 결말과 새 캠페인 복귀가 오류 없이 끝났다. `npm test` 11개가 통과했다. 우림 임무 선택 그림도 교체했다. `node capture.mjs 7 3`으로 이전과 같은 1280×720 카메라와 진행 시점에 돌진형을 쏜 [PNG 원본](progress/007.webp)을 저장했다.

## 8차 검증 · 2026-12-12 KST

- [모성 첫 사격 원본](progress/008.webp)은 `node capture.mjs 8 4`로 1280×720, 같은 카메라와 첫 사격 시점에서 촬영했다. 이전 진입 (`evidence/round8-before/entry.png`)과 변경 후 진입 (`evidence/round8-final/entry.png`)을 비교하면 세포질 바닥, 분기하는 혈관, 갈비뼈 아치와 거대한 눈을 볼 수 있다. 눈은 해병의 움직임을 좇다가 여왕을 쓰러뜨리면 바닥 혈관과 함께 꺼진다 (`evidence/round8-final/clear.png`). 지형과 눈은 코드로 생성하고 임무 선택 (`evidence/round8-tap/menu.png`)에서만 새 미리보기 WebP를 읽는다.
- 이전 경고 (`evidence/round8-before/warning.png`)는 여왕 얼굴과 겹쳤다. [새 경고](evidence/round8-final/warning.webp)는 지면 공격과 여왕의 체력, 사격까지 남은 시간을 분리했다. 여왕은 공격 0.72초 전에 조준을 고정한다. 세 갈래의 황금색 표시를 보고 옆으로 이동하거나 가까이에서 펄스로 공격을 끊을 수 있다. 실제 세 발 (`evidence/round8-final/fan.png`), 체력 절반 아래의 빠른 공격 (`evidence/round8-final/phase.png`). 웨이브 전환 때 체력은 실제 회복량만 표시한다.
- `node finale.mjs round8-final 4`로 같은 시각의 18장면을 수정 전 (`evidence/round8-before/contact.jpg`)과 수정 후 (`evidence/round8-final/contact.jpg`)에 비교했다. 1280×720 (`evidence/round8-final/report.json`)과 390×844 (`evidence/round8-portrait/report.json`)에서 키보드 이동·자동 사격으로 각각 모성 15기 전부를 처치했다. `node queen-touch.mjs round8-tap`에서는 키보드로 이동 및 사격하면서 세로 화면의 남은 시간 0.5초 (`evidence/round8-tap/armed.png`)에 펄스 버튼 (`evidence/round8-tap/pulse.png`)을 탭했다. 세 경로와 발사 취소 (`evidence/round8-tap/interrupted.png`), 체력 100 유지, 돌진 (`evidence/round8-tap/dash.png`), 일시정지와 재시작 (`evidence/round8-tap/retry.png`)을 확인했다.
- 자동 검사 13개 (`evidence/round8-checks.txt`)를 통과했다. 여왕 단독 검사에서 경고와 실제 세 투사체의 도착 좌표가 일치했다. 정지 시 체력 82, 옆으로 피하거나 펄스로 끊었을 때는 100이었다. Chrome 158 캠페인 기록 (`evidence/round8-verified/log.txt`)에서 패배와 재도전, 다섯 무대 11웨이브 84기 처치, 결말 (`evidence/round8-verified/won.png`), 지구에서 새 캠페인과 일시정지를 확인했다. 브라우저 오류가 없었다.

## 9차 검증 · 2026-12-12 KST

- [콜로니 첫 사격 원본](progress/009.webp)은 `node capture.mjs 9 5`에서 기존 카메라와 시점으로 첫 랩터를 조준해 찍은 1280×720 PNG다. 이전 진입 (`evidence/round9-baseline/entry.png`)과 변경 후 (`evidence/round9-final/entry.png`)를 비교했다. 첫 랩터의 출발점을 3m 늦춰 돌진 전 시야를 확보했다. 관측창 너머의 지구와 구조물, 격납고 조명과 유도선, 개폐식 방호문을 만들었다. 적 23기를 처치하면 문이 열리고 (`evidence/round9-final/opening.png`) 대피선이 떠오른다 (`evidence/round9-final/final.png`). 다섯 임무의 선택 화면용 이미지 (`evidence/round9-menu/contact.jpg`)는 기존 게임 안에서 렌더링했다.
- 마지막 웨이브에는 지면 공격을 멈추고 [Hive Regent가 에너지 장벽을 보낸다](evidence/round9-final/wall.webp). 초록색 통로에 맞춰 이동하거나 펄스로 장벽을 해제할 수 있다. 체력창 밑의 흰 선은 해병의 현재 위치다. 보스 체력이 절반 밑으로 떨어지면 통로 폭이 4.36m에서 3.6m로 좁아지고 장벽이 빨라진다. 기존 전투 (`evidence/round9-baseline/report.json`)와 개선한 전투 (`evidence/round9-final/report.json`)는 같은 입력으로 각 22장면을 기록했다. 세로 화면 (`evidence/round9-portrait/report.json`)도 23기를 처치하고 결말에 도달했다.
- 390×844 Chrome 터치 에뮬레이션에서 `haven-drill.mjs`로 F 자동 사격과 좌우 이동을 사용해 셋째 웨이브에 도달했다. 수정 전 돌진 (`evidence/round9-test-dash/passed.png`)은 65ms 간격으로 브라우저 시간을 진행할 때 통로를 넘어가 체력이 82로 줄었다. 마지막 프레임에서 남은 돌진 시간만큼 이동하도록 고쳤다. 같은 입력으로 정지 (`evidence/round9-fix-hold/passed.png`)는 82, 걷기 (`evidence/round9-fix-walk/passed.png`), 돌진 버튼 (`evidence/round9-fix-dash/passed.png`), 펄스 버튼 (`evidence/round9-fix-pulse/passed.png`)은 모두 100이었다. 일시정지와 재시작도 확인했다.
- 자동 검사 15개 (`evidence/round9-verified/tests.txt`)가 통과했다. 프레임 간격 7가지에서 장애물이 없을 때 돌진 거리는 4.185m였다. 장벽은 두 속도와 네 출발 위치에서 여섯 가지 대응을 검사했다. 최종 Chrome 158 기록 (`evidence/round9-campaign/log.txt`)에서 패배와 재시도, 다섯 임무 11웨이브 84기 처치, Haven Saved (`evidence/round9-campaign/won.png`), 새 캠페인으로 지구 복귀와 일시정지를 확인했다. 브라우저 오류가 없었다.

## 10차 검증 · 2026-12-12 KST

- [첫 사격 1280×720 원본](progress/010.webp)은 `node capture.mjs 10 1`로 [5차 지구 화면](progress/005.webp)과 동일한 시점과 조준점에서 촬영했다. `streak.mjs`로 16장면을 변경 전 (`evidence/round10-before/contact.jpg`)과 변경 후 (`evidence/round10-final/contact.jpg`)에 비교했다. 전투 화면에 처치 보상 (`evidence/round10-final/two.png`), [4배 보상과 연속 처치 수](evidence/round10-final/second.webp), 3초 동안 줄어드는 막대를 표시한다. 웨이브 사이에는 막대가 멈춘다. 3초가 지나거나 피해를 받으면 배율이 초기화된다.
- 자동 검사 16개 (`evidence/round10-tests.txt`)를 통과했다. 같은 100점짜리 적을 연속 처치할 때 첫 네 보상은 100, 200, 300, 400점이었고 이후에는 400점이었다. 무적 중 피격, 실제 피해, 시간 만료와 다음 웨이브의 점수도 검사했다.
- 캠페인 검증 기록 (`evidence/round10-confirm/results.json`)에서 지구를 5,500점 (`evidence/round10-confirm/short-streak.png`)으로 통과하고 재도전해 5,800점 (`evidence/round10-confirm/earth.png`)으로 교체했다. 달에서 패배 (`evidence/round10-confirm/moon-down.png`)해도 지구 점수가 보존됐다. 지구 5,800 + 달 7,550 + 우림 9,400 + 모성 9,800 + 콜로니 14,450 = 47,000점 (`evidence/round10-confirm/colony.png`)이었다. 새 캠페인에서 0으로 초기화하고 새로고침 뒤 최고점 (`evidence/round10-confirm/saved.png`)을 확인했다. 콜로니 단독 출격 (`evidence/round10-confirm/standalone.png`)은 캠페인 합계에 들어가지 않았다.
- Chrome 158에서 전체 11웨이브 84기 처치, 결말과 재시작 (`evidence/round10-verified/log.txt`)을 확인했다. 브라우저 오류가 없었다. 320×568에서 잘리던 결과 버튼을 조정하고 세로 (`evidence/round10-confirm/final-320.png`), 가로 (`evidence/round10-confirm/final-568.png`)를 포함한 여섯 크기로 확인했다. 터치 모드 (`evidence/round10-mobile/small.png`)에서 Main Menu를 탭해 복귀했다. 다섯 임무 미리보기 (`evidence/round10-cards/contact.jpg`)를 원본 브라우저 화면에서 WebP로 다시 압축해 공개 파일 전체가 9차보다 21,968바이트 작아졌다.

## 11차 검증 · 2026-12-12 KST

- [같은 조준점의 첫 사격 1280×720](progress/011.webp)을 `node capture.mjs 11 1`로 저장했다. 기존 경고 (`evidence/round11-before-desktop/close.png`)에 실제 공격 범위와 사용 가능한 대응 (`evidence/round11-final-desktop/close.png`)을 추가했다. 세 종류의 지상 괴수는 경고를 시작한 좌표에서만 공격한다. 붉은 바닥 표시는 3D 장면에서 해병과 적의 아래에 그린다. 지구의 첫 6초 동안 터치 버튼에 동작 이름이 표시된다.
- Chrome 158에서 [검증 코드](../../02/intro.mjs)로 키보드와 터치를 실제 입력하고 화면에 그린 글자와 PNG를 기록했다. 65ms씩 브라우저 시간을 진행했을 때 지구에서 조작 없이 처음 맞기까지 경고 후 0.65초 (`evidence/round11-before-desktop/report.json`)에서 1.82초 (`evidence/round11-final-desktop/report.json`)로 늘었다. 먼저 한 발 쏜 경우에는 일시정지와 재개를 거쳐 0.65초로 유지됐다. 이 시간은 재현용 브라우저 시계 기준이며 기기의 입력 지연을 측정한 수치는 아니다.
- 390×844 세로 (`evidence/round11-final-phone/report.json`)와 844×390 가로 (`evidence/round11-final-wide/report.json`)에서도 같은 결과가 나왔다. 세로에서 경고 직후 돌진하면 수정 전 체력 86 (`evidence/round11-before-phone/dash.png`)이었다. [수정 후 경고](evidence/round11-final-phone/close.webp)에서 돌진 (`evidence/round11-final-phone/dash.png`), 스틱 걷기 (`evidence/round11-final-phone/walk.png`), 펄스 (`evidence/round11-final-phone/safe.png`)는 체력 100을 유지했고 정지 (`evidence/round11-final-phone/hit.png`)는 86이었다. 프레임 사이의 짧은 F와 사격 버튼 탭이 누락 (`evidence/round11-before-phone/tap.png`)되던 문제를 고쳤다. 한 번 탭 (`evidence/round11-final-phone/tap.png`)하면 잔탄이 28발에서 27발로 줄었다. 별도 재시작 후 이동과 연사 동시 터치 (`evidence/round11-final-phone/held.png`)로 3기를 처치하고 두 손을 떼자 잔탄 19발이 그대로 유지됐다.
- 자동 검사 18개 (`evidence/round11-tests.txt`)를 통과했다. Chrome 캠페인 (`evidence/round11-verified/log.txt`)에서 패배와 재도전, 지구부터 콜로니까지 11웨이브 84기 처치, 결말과 합계 47,000점 (`evidence/round11-verified/won.png`), 새 캠페인과 일시정지를 확인했다. 브라우저 오류가 없었다. 공개 파일은 10차보다 총 2,999바이트 증가했고 파일 수는 그대로다.

## 12차 검증 · 2026-12-12 KST

- [12차 원본 1280×720](progress/012.webp)은 `node capture.mjs 12 1`로 [11차](progress/011.webp)와 같은 첫 사격을 촬영했다. 현재 조준한 적을 금색 화살표와 체력 막대로 구별한다. 기존 펄스 (`evidence/round12-before-desktop/impact.png`)의 화면 전체를 덮는 섬광을 [해병의 위치에서 퍼지는 3D 파동](evidence/round12-final-desktop/impact.webp)으로 바꿨다. 화면 속 효과는 0.62초에 걸쳐 퍼진다. 반경 16m의 피해와 발사체 제거는 기존대로 발동 즉시 적용한다. 갑각 조각은 같은 입체 모형을 최대 112개까지 한 번에 그리며 짧은 포물선을 그리며 바닥에 튕긴다.
- 휴대폰 기존 화면 (`evidence/round12-before-phone/wave.png`)에서 적과 조준점 위를 가리던 다섯 점수를 펄스 처치 5기와 합산 1,400점 (`evidence/round12-final-phone/wave.png`)으로 묶었다. 연사 처치 보상 (`evidence/round12-final-small/triple.png`)은 개별 배율을 표시한다. 효과보다 점수를 나중에 그리고, 조준점과 경고를 우선 배치한 뒤 여유 공간에 점수를 표시한다.
- 전후 비교 기록 (`evidence/round12-compare.json`)과 [측정 코드](../../02/crowd.mjs) 및 [집계 코드](../../02/crowd-compare.mjs)를 보존했다. Chrome 158에서 지구 전투를 65ms씩 진행해 1280×720, 390×844, 320×568, 844×390 크기별로 펄스 146프레임과 연사 152프레임을 측정했다. 전후 각각 1,192프레임에서 점수 숫자와 조준 영역이 겹친 횟수는 32회에서 0회, 숫자끼리는 1회에서 0회였다. 경고 표시는 양쪽 모두 총 358회 관찰됐다. 측정 대상은 화면에 그린 숫자 폭과 정해진 높이의 사각형, 조준점과 경고의 경계 상자다. 한 프레임에 여러 숫자가 그려지면 각각 센다. 광원, 불꽃 등 이미지의 모든 픽셀을 비교하는 검사는 아니다.
- 세로 화면 조작 (`evidence/round12-controls-phone/report.json`)에서 한 발, 걷기, 돌진, 펄스, 두 손가락 이동·연사, 일시정지·재개를 확인했다. 자동 검사 20개 (`evidence/round12-tests.txt`)가 모두 통과했다. Chrome 실행 기록 (`evidence/round12-verified/log.txt`)에서 패배·재시도, 다섯 임무 11웨이브 84기 처치, 47,000점 결말 (`evidence/round12-verified/won.png`), 새 캠페인으로 복귀를 확인했다. 브라우저 오류가 없었다. 11차에 비해 공개 파일은 8,015바이트 늘었고 추가 파일은 없다.

## 13차 검증 · 2026-12-12 KST

- [첫 사격 1280×720](progress/013.webp)은 `node capture.mjs 13 1`로 [12차](progress/012.webp)와 같은 조건에서 저장했다. 지구의 첫 웨이브는 유지했다. 둘째 웨이브의 기존 교량 (`evidence/round13-before-still-desktop/1-frame-163.png`)에 [낙하 포자와 위험 구역](evidence/round13-fixed-still-desktop/1-frame-165.webp)을 추가했다. 두 번에 걸쳐 1.65초씩 낙하를 예고한다. 한 번에 세 포자가 떨어져도 구역 전체에 한 번만 피해 14를 준다. 경고가 뜬 위치는 움직이지 않는다. 옆으로 걷거나 돌진해 벗어날 수 있고 펄스로 낙하를 중단시킬 수도 있다. 포자 모형은 첫 웨이브가 끝나면 준비한다.
- [Chrome 입력 비교](../../02/balance-browser.mjs)에서 단독 임무를 같은 시점부터 65ms씩 진행했다. 지구의 수정 전 자동 사격 (`evidence/round13-before-still-desktop/report.json`)과 수정 전 이동·돌진·펄스 병행 (`evidence/round13-before-evade-desktop/report.json`)은 모두 체력 100, 5,800점이었다. 수정 뒤의 F 고정 (`evidence/round13-confirmed-still-desktop/report.json`)과 F에 좌우 이동·돌진·펄스 병행 (`evidence/round13-fixed-evade-desktop/report.json`)은 아래와 같다. 모성과 콜로니의 고정 사격 점수는 패배 시점의 값이다.

| 임무 | F 고정 체력 · 점수 | 회피 병행 체력 · 점수 |
| --- | --- | --- |
| 지구 | 72 · 4,800 | 100 · 5,800 |
| 달 | 70 · 6,100 | 100 · 7,850 |
| 고대우림 | 77 · 8,700 | 100 · 9,400 |
| 모성 | 0 · 8,900 | 59 · 9,800 |
| 콜로니 | 0 · 11,900 | 41 · 14,750 |

- 터치 사격을 유지해 둘째 웨이브에 진입했다. 첫 낙하에서 돌진 (`evidence/round13-fixed-counter-phone/dodge-success.png`)하고 두 번째에 펄스 (`evidence/round13-fixed-counter-wide/pulse-success.png`)를 쓴 결과 320×568 (`evidence/round13-fixed-counter-small/report.json`), 390×844 (`evidence/round13-fixed-counter-phone/report.json`), 844×390 (`evidence/round13-fixed-counter-wide/report.json`) 모두 체력 100, 5,800점이었다. 320×568의 첫 시험에서 승리한 직후 (`evidence/round13-inspect-counter-small/1-before-release.png`) 사격 버튼에서 손을 떼면 같은 위치의 Main Menu가 눌려 타이틀로 복귀 (`evidence/round13-inspect-counter-small/1-after-release.png`)했다. 전투 화면에서 시작한 터치의 추가 클릭을 막아 손을 뗀 뒤에도 결과가 유지 (`evidence/round13-fixed-counter-small/1-after-release.png`)됐다. 기본 터치 조작 재검사 (`evidence/round13-inputs-phone/report.json`)도 통과했다.
- 자동 검사 22개 (`evidence/round13-tests.txt`)를 통과했다. [전투 로직 비교](../../02/balance.mjs)는 5개 임무, 조작 4종, 시간 간격 3종, 화면비 2종을 조합해 수정 전 (`evidence/round13-before-sim.json`)과 수정 후 (`evidence/round13-sim.json`) 각각 120회 실행했다. 별도의 Chrome 158 캠페인 (`evidence/round13-campaign/log.txt`)에서는 F와 좌우 이동, 주기적인 펄스를 사용해 11웨이브 84기를 처치했고 46,700점으로 결말 (`evidence/round13-campaign/won.png`)에 도달했다. 패배, 재시도, 새 캠페인, 일시정지를 확인했으며 브라우저 오류는 없었다. 12차보다 공개 용량이 3,925바이트 증가했다.

## 14차 검증 · 2026-12-12 KST

- 개선 전 자동 사격 (`evidence/round14-before-still-desktop/report.json`)으로는 첫 웨이브에 가시뿌리가 나오지 않았고 끝까지 제자리에 있어도 체력이 77 남았다. 두 웨이브에 각각 기존 랩터 2기를 [매복조](evidence/round14-final-still-desktop/3-frame-51.webp)로 배치해 앞쪽 적을 빨리 처리해도 땅속에서 나타나도록 했다. 총 17기와 관문 봉인 수는 유지했다.
- 공격 위치는 1.65초 전 고정된다. 양쪽에서 발광 가시가 다가오고 랩터가 땅을 뚫고 뛰어오른다. 경고에 남은 시간과 가능한 회피 동작을 표시하며 위험 구역을 빠져나가면 CLEAR (`evidence/round14-final-roots-phone/clear-0.png`)가 뜬다. 돌진으로 먼저 피하고 랩터가 솟은 뒤 펄스로 밀어낼 수 있다.
- Chrome 158에서 같은 임무를 F만 유지 (`evidence/round14-final-still-desktop/report.json`)하면 체력 37과 7,150점, 일정한 주기로 좌우 이동과 기술 사용 (`evidence/round14-final-evade-desktop/report.json`) 시 체력 88과 8,650점이었다. 세 번의 경고마다 돌진하고 두 번의 매복 직후 펄스를 쓴 키보드 (`evidence/round14-final-roots-desktop/report.json`)와 터치 390×844 (`evidence/round14-final-roots-phone/report.json`), 320×568 (`evidence/round14-final-roots-small/report.json`), 844×390 (`evidence/round14-final-roots-wide/report.json`)에서 모두 체력 100, 9,400점, 최장 16연속 처치로 마쳤다.
- 첫 경고의 1.2초 표시 (`evidence/round14-gate-roots-desktop/resumed.png`)에서 P로 일시 정지하고 브라우저 시계를 2.275초 진행한 후 재개해도 남은 시간이 같았다 (`evidence/round14-gate-roots-desktop/report.json`). 17기 처치 후 관문이 열렸다 (`evidence/round14-gate-roots-desktop/gate-open.png`).
- 자동 검사 24개 (`evidence/round14-tests.txt`)를 통과했다. 별도 캠페인 브라우저 기록 (`evidence/round14-verified/log.txt`)에서 패배와 재도전, 다섯 전장의 11웨이브 84기 처치, 46,900점 결말 (`evidence/round14-verified/won.png`), 새 캠페인과 일시 정지를 확인했다. 브라우저 오류는 없었다. 공개 파일은 15개로 유지했고 이전보다 총 4,185바이트 늘었다.

## 15차 검증 · 2026-12-12 KST

- [PC 타이틀](evidence/round15-final-desktop/title.webp)과 세로 타이틀 (`evidence/round15-final-phone/title.png`)의 배경을 1672×941 AVIF로 인코딩했다. 기존 WebP (`evidence/round15-codec/previous.webp`)보다 85,728바이트 작다. 타이틀 로딩 뒤 250ms 대기를 없앴고 데이터 절약 모드에서는 전투를 선택할 때까지 엔진 다운로드를 미룬다. 세로 화면에서는 외계괴수의 눈과 턱이 더 많이 보이도록 구도를 옮겼다.
- [빌드 도구](../../02/shaders.mjs)가 현재 쓰지 않는 재질과 셰이더 코드를 제외한다. 게임 번들은 621,642바이트에서 574,136바이트로 줄었다. 이 게임은 Three.js r180을 사용한다. 재질이나 조명 기능을 확장할 때는 제외 목록을 다시 검토하고 `node build.mjs --full-shaders`로 전체 셰이더를 넣은 빌드와 비교할 수 있다.
- 공개 폴더 합계는 1,044,462바이트에서 911,526바이트로 **132,936바이트 감소**했다. 로컬에서 전투 진입까지 요청한 응답 본문의 합계는 PC와 세로 화면 모두 471,822바이트에서 378,680바이트로 **19.7% 감소**했다. HTTP 헤더는 제외했다.

### 처음 열린 게임에서 지구 전투에 들어가기까지

[측정 코드](../../02/startup.mjs)로 Chrome 158의 새 세션에서 다운로드 1.6Mbps, 지연 80ms를 설정했다. 로컬 HTTP 서버에서 텍스트 파일에 gzip 9를 적용했다. 페이지 로드 이벤트 이후 450ms를 기다려 시작 버튼을 누르고, 전투 상태가 된 뒤 두 번째 화면 갱신 콜백까지 측정했다. 각 셀은 같은 조건의 전후 중앙값이다.

| 화면과 회차별 측정 원본 | 배경 응답 완료 | 시작 클릭부터 전투까지 | 페이지 열기부터 전투까지 |
| --- | ---: | ---: | ---: |
| 1280×720, 5회씩 변경 전 (`evidence/round15-before-desktop/report.json`) · 후 (`evidence/round15-final-desktop/report.json`) | 1,628 → 1,272ms | 1,108 → 800ms | 3,253 → 2,583ms |
| 390×844, 3회씩 변경 전 (`evidence/round15-before-phone/report.json`) · 후 (`evidence/round15-final-phone/report.json`) | 1,618 → 1,269ms | 1,167 → 733ms | 3,293 → 2,526ms |

- 다섯 전장의 같은 시점 (`evidence/round15-shader-check/comparison.json`)을 1280×720으로 비교했다. 셰이더 전체와 축소 빌드 사이에서 다른 픽셀은 한 장에 0~40개였고 RGB 채널 값 차이는 최대 1이었다. 전체 빌드끼리 반복 촬영 (`evidence/round15-shader-repeat/comparison.json`)해도 0~33개, 채널 값 차이는 최대 2였다. 모성 원본 (`evidence/round15-shader-check/full4.png`)과 축소 빌드 (`evidence/round15-shader-check/reduced4.png`)를 보관했다.
- 진입 방식 4개 (`evidence/round15-launch/report.json`)를 검사했다. Chrome에서 데이터 절약 속성을 켜고 조작 안내를 보는 동안 엔진을 요청하지 않았으며 터치 전투 (`evidence/round15-launch/saveData.png`)에 진입해 돌진과 펄스를 실행했다. 배경 요청을 멈춘 채 즉시 시작해도 전투가 열렸다. AVIF 타입을 지원하지 않는 조건은 테스트에서 미지원 MIME으로 모사해 지구 미리보기 대체를 확인했다. 파일 직접 실행 (`evidence/round15-launch/direct.png`)으로 모성에 진입했다. 네 경우 모두 엔진 요청은 1회였다.
- 검사 24개 (`evidence/round15-tests.txt`)가 통과했다. 별도 Chrome 캠페인 (`evidence/round15-verified/log.txt`)에서 수동 사격과 장전, 패배와 재도전, 5개 임무 11웨이브 84기 처치, 46,900점 결말 (`evidence/round15-verified/won.png`), 새 캠페인과 일시정지를 확인했다. 브라우저 오류는 없었다.

## 16차 검증 · 2026-12-12 KST

- 320×568에서 돌진 버튼과 하단 상태 표시가 겹쳤다 (`evidence/round16-before-small/close.png`). 변경 후 (`evidence/round16-guard-small/close.png`) 터치의 중복 상태 표시를 없애고 각 기술 버튼에 재사용까지 남은 초와 원형 게이지를 표시한다. 작은 가로 화면에서는 해병을 가린 경고 (`evidence/round16-before-mini/close.png`)를 상단 점수판 아래로 옮겼다 (`evidence/round16-release-mini/close.png`). 돌진 뒤 스틱 너머의 적 (`evidence/round16-release-mini/dash.png`)이 보이도록 스틱 중앙을 반투명하게 표시한다.
- 자동 사격을 누르고 (`evidence/round16-release-phone/held.png`) 왼쪽 돌진이나 위쪽 펄스 버튼으로 밀어도 연사가 계속된다. 사격 버튼으로 돌아가면 (`evidence/round16-release-phone/dash.png`) 다시 밀어서 다른 기술을 쓸 수 있다. 기술 버튼을 직접 탭해도 된다. 이동과 연사를 유지한 채 같은 순서로 밀었을 때 이전 빌드 (`evidence/round16-old-small/report.json`)는 기술이 발동하지 않고 2기 처치, 변경 후 (`evidence/round16-release-small/both.png`)에는 돌진과 펄스가 모두 발동해 3기 처치와 체력 100을 확인했다.
- Chrome 158에서 [두 손가락 조작 검사](../../02/thumbs.mjs)를 320×568 (`evidence/round16-release-small/report.json`), 360×800 (`evidence/round16-release-tall/report.json`), 390×844 (`evidence/round16-release-phone/report.json`), 568×320 (`evidence/round16-gesture-mini/report.json`), 844×390 (`evidence/round16-release-wide/report.json`), 768×1024 (`evidence/round16-release-tablet/report.json`)로 실행했다. 기술 버튼에 그대로 머물러도 자동 재발동하지 않았고 사격 버튼을 거쳐 다시 밀면 재발동했다. 손을 떼거나 접촉을 취소하거나 일시정지한 뒤에는 연사가 남지 않았다. [가로 전투 화면](evidence/round16-release-wide/both.webp)에 두 기술의 남은 시간이 표시된다.
- 고대우림 터치 기록 (`evidence/round16-release-roots-phone/report.json`)에서 자동 사격을 한 번 누른 상태로 돌진 3회와 펄스 2회를 밀어서 사용했다. 회피 성공 (`evidence/round16-release-roots-phone/clear-0.png`) 후 체력 100, 17기 처치와 9,400점 (`evidence/round16-release-roots-phone/3-result.png`)을 확인했다. 손을 뗀 뒤에도 승리 화면이 유지됐다.
- 자동 검사 26개 (`evidence/round16-tests.txt`)가 통과했다. PC 캠페인 (`evidence/round16-recheck/log.txt`)에서 수동 사격과 장전, 패배와 재도전, 5개 임무 11웨이브 84기 처치, 46,900점 결말 (`evidence/round16-recheck/won.png`), 새 캠페인과 일시정지를 확인했다. 브라우저 오류가 없었다. 공개 파일은 15개를 유지했고 전체 크기는 2,846바이트 늘었다.

## 17차 검증 · 2026-12-12 KST

- 지구의 첫 근접 경고에서 정면으로 돌진하면 해병과 괴수가 겹치던 장면 (`evidence/round17-before-1-mini/forward7.png`)이 생겼다. 이제 충돌한 지상 괴수를 밀어내고 (`evidence/round17-final-1-mini/forward7.png`) 준비 중인 공격을 끊는다. 충돌 순간 청록색 육각형 막과 불꽃이 나타난다. 피해를 추가하거나 돌진 무적 시간을 늘리지 않았다. PC 경고 (`evidence/round17-impact/dash-2.png`) 뒤 W와 Space로 돌진하고 일시정지와 재개를 거쳐 [자동 사격](evidence/round17-impact/dash-7.webp)으로 이어 갔다. 30프레임 기록 (`evidence/round17-impact/report.json`)에서 체력 100을 유지하고 4기를 처치했다.
- 옆으로 벗어났을 때 화면 밖에 남은 적을 추적하던 조준 (`evidence/round17-before-1-phone/right7.png`)이 화면 안의 다른 적 (`evidence/round17-final-1-phone/right7.png`)으로 옮겨 간다. 이미 피한 근접 공격은 해당 적의 붉은 느낌표가 청록색 체크로 바뀐다. F와 터치 자동 사격은 조준점이 화면 밖이나 터치 조작부 뒤에 놓이는 적을 건너뛴다. 유효한 표적이 없으면 탄약을 아낀다. 마우스 조준은 그대로다.
- Chrome 158 터치 에뮬레이션에서 [지구 첫 교전 검사](../../02/aim-view.mjs)를 320×568 (`evidence/round17-final-1-small/report.json`), 390×844 (`evidence/round17-final-1-phone/report.json`), 568×320 (`evidence/round17-final-1-mini/report.json`), 844×390 (`evidence/round17-final-1-wide/report.json`)에서 실행했다. 정면, 양옆, 전방 두 대각선으로 돌진한 뒤 사격했다. 변경 전후 각 580프레임 집계 (`evidence/round17-aim.json`)에서 조준점 중심이 화면 밖인 27프레임, 조작부와 겹친 32프레임, 가장자리가 잘린 8프레임이 모두 0이 됐다. 총 발사 수는 각각 260발이었다. 20번 중 체력을 잃은 경우는 4번에서 0번으로 줄었다.
- 자동 검사 29개 (`evidence/round17-tests.txt`)가 통과했다. 대각선 돌진이 지나간 구간 전체를 검사해 36가지 적 위치에서 초당 120·60·30프레임과 프레임당 65ms의 충돌 결과가 같았다. 고대우림 터치 (`evidence/round17-swipe-roots-phone/report.json`)에서 연사를 유지하며 돌진 3회와 펄스 2회를 사용해 체력 100, 17기 처치, 9,400점 (`evidence/round17-swipe-roots-phone/3-result.png`)을 확인했다.
- PC 캠페인 기록 (`evidence/round17-verified/log.txt`)에서 수동 사격과 장전, 패배 및 재도전, 5개 임무 11웨이브 84기 처치, 46,900점 결말 (`evidence/round17-verified/won.png`), 새 캠페인과 일시정지를 확인했다. 브라우저 오류가 없었다. 공개 파일은 15개를 유지했고 전체 크기는 2,427바이트 늘었다. 로컬 gzip 9단계 합계는 481,744바이트다.

## 18차 검증 · 2026-12-12 KST

- 달 기지에서 충전 중인 두 위습의 경고가 무전 자막에 가렸다 (`evidence/round18-before-mini/stay32.png`). 또 발사할 때 목표를 다시 잡아서 두 경고가 나온 뒤 일찍 피하면 이동한 자리로 공격이 따라왔다. 이제 충전을 시작할 때 위습마다 목표를 고정한다. 568×320에서 같은 시점 (`evidence/round18-final-mini/stay32.png`)에 충전 고리와 점선, 남은 시간, 사용 가능한 돌진과 펄스 버튼이 보인다. [날아오는 구체](evidence/round18-final-desktop/stay45.webp)에는 꼬리를 붙이고 충돌이 임박하면 양쪽 삼각형을 표시한다.
- Chrome 158 비교 집계 (`evidence/round18-comparison.json`)에서 1280×720, 568×320, 390×844, 320×568의 동일한 입력을 변경 전후로 비교했다. 첫 경고는 25프레임, 두 번째 경고는 29프레임에 나왔다. 31프레임에 돌진하면 네 화면 모두 체력이 88에서 100으로 개선됐다. 움직이지 않으면 88이었고 늦은 돌진과 펄스는 전후 모두 100이었다. [조작 검사](../../02/wisp.mjs)는 브라우저 시간을 한 번에 65ms씩 전진시켰다.
- 최종 빌드에서 1280×720 (`evidence/round18-final-desktop/report.json`), 568×320 (`evidence/round18-final-mini/report.json`), 844×390 (`evidence/round18-final-wide/report.json`), 320×568 (`evidence/round18-final-small/report.json`), 390×844 (`evidence/round18-final-phone/report.json`) 각각 정지, 빠른 돌진, 늦은 돌진, 펄스, 피한 뒤 재진입, 두 조준 사이 돌진까지 6가지로 총 30회 확인했다. 피한 위치 (`evidence/round18-final-desktop/early47.png`)에서 경로로 돌아가거나 다음 위습이 다시 조준하면 경고가 재개됐다. 정지 조건에서 일시정지 후에도 표시 시간과 체력이 유지됐다.
- 터치 스틱을 천천히 되돌리는 검사 (`evidence/round18-steer-phone/report.json`)도 네 가지 터치 해상도에서 두 번씩 했다. 41프레임에 TURN BACK (`evidence/round18-steer-phone/drift43.png`)이 떴다. 계속 가면 체력 88, 44프레임에 방향을 바꾸면 PATH CLEAR와 체력 100 (`evidence/round18-steer-phone/turn47.png`)을 확인했다.
- 모성 두 경로 비교 (`evidence/round18-final-crossing/report.json`)에서 여왕의 세 갈래 공격과 겹친 구체 (`evidence/round18-final-crossing/dash-1-frame255.png`)에 맞으면 12 피해로 연속 처치가 끊겼다. 256프레임에 한 번 돌진해 회피 (`evidence/round18-final-crossing/dash256-frame259.png`)하자 이 피해가 사라졌고 모성 점수가 8,000점에서 9,800점으로 올랐다. 기존 입력의 PC 캠페인 (`evidence/round18-straight/log.txt`)은 45,100점 (`evidence/round18-straight/won.png`), 돌진 추가 (`evidence/round18-complete/log.txt`)는 46,900점 (`evidence/round18-complete/won.png`)이었다. 두 번 모두 수동 사격과 장전, 패배와 재도전, 5개 임무 11웨이브 84기 처치, 결말과 새 캠페인을 확인했다. 브라우저 오류가 없었다.
- 자동 검사 33개 (`evidence/round18-final-tests.txt`)가 통과했다. 5개 전장과 네 가지 시간 간격, 정지와 양방향 돌진을 조합한 60가지 조건에서 위습의 경로 고정과 회피를 확인했다. 정지한 경우 최초 접촉 예측과 실제 피해 시각의 차이는 한 프레임 이내였다. 공개 파일 15개를 유지했고 전체 크기는 3,206바이트 늘었다. 로컬 gzip 9단계 합계는 483,110바이트다.

## 19차 검증 · 2026-12-12 KST

- 모성 여왕의 기존 바닥 원 (`evidence/round19-old-desktop/4-hold-7.png`)이 해병의 몸 위까지 덮었다. 320×568 화면 (`evidence/round19-old-small/4-dodge-15.png`)에서는 돌진 버튼이 글자를 가렸고 이탈해도 MOVE!가 남았다. [새 경고](evidence/round19-final-desktop/4-hold-21.webp)는 3D 바닥에 그려져 해병의 몸을 가리지 않는다. 바깥 고리는 실제 피해 반경을, 안쪽 고리와 초 단위 표시는 남은 시간을 나타낸다. 이탈 뒤 안내 (`evidence/round19-final-small/4-dodge-15.png`)는 CLEAR로 바뀐다. 작은 가로 화면 (`evidence/round19-final-mini/4-hold-21.png`)에서 여왕 체력 막대와 경고를 나란히 뒀다.
- 모성의 이빨 (`evidence/round19-final-desktop/4-dodge-27.png`), 콜로니의 에너지 기둥 (`evidence/round19-final-desktop/5-hold-25.png`), 달 중계기 빔 (`evidence/round19-final-phone/2-hold-25.png`)을 공격 위치에 맞췄다. 카메라는 원이 형성되는 동안 물러난 뒤 복귀한다. 자동 검사 36개 (`evidence/round19-tests.txt`)가 통과했다. 1280×720 화면에서 계산한 원의 중심은 경고가 뜨고 0.5초 뒤 화면 위에서 706.7픽셀 지점에서 608.6픽셀 지점으로 올라왔다. 전장 가장자리와 네 가지 시간 간격을 포함한 5,648개 위치·시간 조합에서 방향을 놓은 돌진이 원 밖에 끝났다. 좌우 착지점에 여유가 없어 앞뒤 방향을 택한 경우는 552개였다.
- [Chrome 158 조작 검사](../../02/strike-view.mjs)와 66회 집계 (`evidence/round19-comparison.json`)를 보관했다. PC (`evidence/round19-final-desktop/report.json`), 568×320 (`evidence/round19-final-mini/report.json`), 390×844 (`evidence/round19-final-phone/report.json`), 320×568 (`evidence/round19-final-small/report.json`)에서 달·모성·콜로니 첫 원을 대상으로 정지, 제자리 돌진, 왼쪽 또는 오른쪽으로 걸었다가 방향을 놓고 돌진하는 48가지 조합을 확인했다. 정지한 12회는 일시정지 후 재개도 검사했다. 정지하면 달은 체력 82, 모성·콜로니는 77이었다. 걸었다가 방향을 놓은 24회 모두 수정 전 (`evidence/round19-neutral-desktop/4-pace-15.png`)에는 원 안에 착지해 피해를 입었고 수정 후 (`evidence/round19-final-desktop/4-pace-21.png`)에는 원을 벗어나 체력 100을 유지했다.
- PC 추가 입력 (`evidence/round19-actions-desktop/report.json`)과 터치 추가 입력 (`evidence/round19-actions-phone/report.json`) 18회에서 방향을 직접 지정하면 그 방향을 따랐고 이탈 후 재진입하면 경고와 피해가 다시 발생했다. 펄스는 달의 중계기 공격을 취소했다. 모성·콜로니의 원은 유지됐다.
- 다섯 임무 캠페인 (`evidence/round19-verified/log.txt`)에서 수동 사격과 장전, 패배 및 재도전, 11웨이브 84기 처치, 46,900점 결말 (`evidence/round19-verified/won.png`), 새 캠페인과 일시정지를 확인했다. 지구 포자 대응 (`evidence/round19-earth-counter-desktop/report.json`)과 고대우림 터치 (`evidence/round19-rain-roots-phone/report.json`)도 체력 100으로 완료했다. 브라우저 오류는 없었다. 공개 파일 15개를 유지했고 전체 크기는 2,563바이트 늘었다. 로컬 gzip 9단계 합계는 484,172바이트다.

## 20차 검증 · 2026-12-12 KST

- 기존 모성 보스전 (`evidence/round20-before-desktop/hold-10.png`)에서 여왕의 세 구체가 발사되면 예고선이 모두 사라졌다. 같은 순간의 새 화면 (`evidence/round20-final-desktop/hold-10.png`)에서는 아직 지나지 않은 구간에만 금빛 화살표를 남기고 구체의 이동 방향에 맞춰 꼬리를 그렸다. 현재 경로에서 처음 부딪힐 구체 (`evidence/round20-final-desktop/strafe-10.png`)는 위아래 삼각형으로, 화면 밖의 위협 (`evidence/round20-final-phone/edge-9.png`)은 가장자리 화살표로 알려 준다. 충돌 예상 시간은 보스 체력 막대 위에 표시한다.
- [Chrome 158 조작 검사](../../02/volley-view.mjs)와 [결과 대조](../../02/volley-report.mjs)로 46회 집계 (`evidence/round20-comparison.json`)를 남겼다. 1280×720 (`evidence/round20-final-desktop/report.json`), 844×390 (`evidence/round20-final-wide/report.json`), 568×320 (`evidence/round20-final-mini/report.json`), 390×844 (`evidence/round20-final-phone/report.json`), 320×568 (`evidence/round20-final-small/report.json`), 360×960 (`evidence/round20-final-thin/report.json`)에서 첫 일제사격을 검사했다. 여섯 화면 모두 방향을 바꾼 뒤 계속 걸으면 체력 82 (`evidence/round20-final-desktop/strafe-18.png`), STOP 표시 후 세 프레임 이내에 이동을 놓으면 체력 100 (`evidence/round20-final-desktop/wait-21.png`)이었다. 브라우저 시계를 한 프레임에 65밀리초씩 진행했다. 기존 빌드와 같은 입력을 반복한 여섯 경우에는 모든 관측 프레임의 체력이 일치했다.
- 움직이지 않아 바닥 공격을 먼저 맞은 경우 체력이 77이 됐다. 경고를 무시 (`evidence/round20-final-phone/hold-18.png`)하면 59, 펄스로 세 구체를 제거 (`evidence/round20-final-phone/pulse-11.png`)하거나 KEEP MOVING 안내대로 걸으면 (`evidence/round20-final-mini/walk-6.png`) 77을 유지했다. 여섯 화면 모두 일시정지 후 재개 시 경고와 체력이 같았다. 360×960에서는 첫 구체가 다른 화면보다 한 프레임 일찍 닿아 각 화면의 표시 시간과 실제 피해 시점을 대조했다. 멈추라는 안내가 나온 121프레임에 돌진과 펄스 버튼이 동시에 회피를 지시한 경우는 없었다. 390×844와 568×320에서 위험이 없는 6프레임 동안 돌진 버튼 강조가 매 프레임 바뀌던 문제도 고쳤다.
- 자동 검사 39개 (`evidence/round20-tests.txt`)가 통과했다. 벽을 따라 이동하고 모서리에서 멈추는 경우를 포함한 675개 경로를 1밀리초 간격으로 별도 계산해 충돌 129건과 통과 546건이 일치했다. 세 방향과 네 가지 프레임 간격에서 펄스 사용 여부를 조합한 24가지 검사도 통과했다.
- PC 캠페인 세 번 모두 수동 사격과 장전, 패배 후 재시도, 다섯 전장 11웨이브 84기 처치, 결말과 새 캠페인, 일시정지를 확인했다. 이전 조작 (`evidence/round20-verified/log.txt`)은 46,900점 (`evidence/round20-verified/won.png`), 첫 경고 뒤 17프레임 정지 (`evidence/round20-hold/log.txt`)는 45,100점 (`evidence/round20-hold/won.png`)이었다. 218·280프레임에 돌진 (`evidence/round20-timed/log.txt`)하면 모성 체력 100, 임무 10,500점 (`evidence/round20-timed/exit-13.png`)과 총점 47,600점 (`evidence/round20-timed/won.png`)을 기록했다. 브라우저 오류는 없었다. 공개 파일 15개를 유지했고 전체 크기는 1,777바이트 늘었다. 로컬 gzip 9단계 합계는 485,010바이트다.

## 21차 검증 · 2026-12-12 KST

- 콜로니 마지막 웨이브의 기존 화면 (`evidence/round21-before-desktop/hold-107.png`)에서는 장벽과 위습 구체가 함께 다가와도 이동 방향만 표시됐다. 같은 시점의 새 화면 (`evidence/round21-verified-desktop/combo-107.png`)은 장벽 도착까지 0.3초, 위습 구체까지 1.0초를 따로 보여 준다. 장벽을 예고할 때 통로 폭과 속도를 함께 고정해 충전 중 체력이 절반 아래로 내려가도 도착 시각이 갑자기 달라지지 않는다. 카메라를 약간 뒤로 빼고 양쪽 문기둥과 바닥 화살표를 보강했다.
- 통로를 지나치는 조작 (`evidence/round21-baseline-desktop/glide-18.png`)을 고쳤다. 통로에 일부 진입한 뒤 이동을 놓고 돌진하면 반대쪽 경계 안에서 멈춘다 (`evidence/round21-verified-desktop/glide-18.png`). 1280×720과 568×320은 체력 77에서 95, 390×844는 82에서 100으로 개선됐다. 같은 위치에서 방향을 직접 지정 (`evidence/round21-input-desktop/manual-17.png`)하면 이전대로 통로를 지나칠 수 있다. 보스 체력 아래 흰 선은 현재 위치, 원은 지금 이동을 이어갈 때 장벽과 만날 예상 위치다. 계속 걸으면 반대편으로 넘어갈 때 STOP (`evidence/round21-verified-mini/glide-9.png`)이 뜬다.
- [Chrome 158 입력 검사](../../02/wall-view.mjs)와 [화면 기록 대조](../../02/wall-report.mjs)로 최종 빌드 36회 결과 (`evidence/round21-comparison.json`)를 확인했다. 1280×720 (`evidence/round21-verified-desktop/report.json`), 844×390 (`evidence/round21-verified-wide/report.json`), 568×320 (`evidence/round21-verified-mini/report.json`), 390×844 (`evidence/round21-verified-phone/report.json`), 320×568 (`evidence/round21-verified-small/report.json`), 360×960 (`evidence/round21-verified-thin/report.json`) 모두 안내에 따라 네 번 걷고 멈춘 뒤 다섯 번째 장벽을 펄스로 끊는 동안 체력이 유지됐다. 장벽과 위습이 겹친 화면 (`evidence/round21-verified-phone/smart-116.png`)에서 펄스 1회 (`evidence/round21-verified-phone/smart-117.png`)로 두 위험을 제거했다. 같은 조작을 일시정지 전후로 대조한 별도 입력 (`evidence/round21-input-phone/report.json`)에서도 여섯 화면 모두 재개 시 체력과 타이머, 통로 위치가 같았다.
- 위습과 장벽이 함께 표시된 454프레임에서 두 예상 시각이 보였고 STOP은 뜨지 않았다. 중간 빌드에서 다음 장벽에 직전 WALL CLEARED가 100프레임 동안 남았던 문제를 수정했다. 최종 빌드에서 관측한 장벽 2,387프레임에서 이 문구는 0건이었다. 자동 검사 42개 (`evidence/round21-tests.txt`)가 통과했다. 착지 576가지, 걷기 72가지, 전후·대각선 돌진 144가지 조건에서 착지점 또는 장벽이 닿는 시각을 확인했다. 예상 시각과 실제 접촉은 한 프레임 이내였다.
- PC 캠페인 (`evidence/round21-campaign/log.txt`)에서 수동 사격과 장전, 패배와 재시도, 다섯 임무 11웨이브 84기 처치, 47,600점 결말 (`evidence/round21-campaign/won.png`), 새 캠페인과 일시정지를 확인했다. 브라우저 오류는 없었다. 공개 파일은 15개로 유지했고 크기는 2,311바이트 늘었다. 로컬 gzip 9단계 합계는 486,060바이트다.

## 22차 검증 · 2026-12-12 KST

- 지구에서 (665, 348)을 클릭한 뒤 다음 화면을 그리기 전에 마우스를 (833, 315)로 옮겼다. 기존 빌드 (`evidence/round22-before-1280/jump.png`)는 빔이 (836.97, 316.98)로 튀어 오른쪽 괴수가 피해를 받았다. 수정한 빌드 (`evidence/round22-verified-1280/jump.png`)는 빔과 흰색 명중 표시가 함께 (665.44, 347.51)에 닿았다. [세 번째 클릭 직후](evidence/round22-verified-1280/kill.webp)에는 오른쪽을 조준하는 동안 중앙에 처치 표시가 남고 100점을 얻었다. 이전 측정값 (`evidence/round22-before-1280/report.json`)과 수정 후 측정값 (`evidence/round22-verified-1280/report.json`)을 보존했다.
- 첫 발은 누른 위치를 사용하고 연사 중 다음 발부터 현재 조준점을 따라간다. 몸통을 클릭하면 그 위치로 빔을 보내고 기존 조준 보정 범위의 바깥쪽을 스치면 몸통 쪽으로 보정 (`evidence/round22-verified-1280/rim.png`)한다. 빗나간 사격 (`evidence/round22-verified-1280/miss.png`)과 펄스 (`evidence/round22-verified-1280/pulse.png`)는 사격 명중 표시를 띄우지 않는다. 자동 조준 시 다음 표적으로 옮겨 가던 표시 (`evidence/round22-before-1280/auto.png`)가 처치한 곳에 남는다 (`evidence/round22-verified-1280/auto.png`). 사격 방향을 돌린 뒤에도 허공에 남았던 섬광 (`evidence/round22-final-1280/drift.png`)을 없애고 빔이 짧아지며 사라지도록 (`evidence/round22-verified-1280/drift.png`) 했다.
- [Chrome 158 조준 검사](../../02/manual-view.mjs)로 960×540 (`evidence/round22-verified-960/report.json`), 1280×720 (`evidence/round22-verified-1280/report.json`), 1600×900 (`evidence/round22-verified-1600/report.json`)에서 각 18개씩 54개를 통과했다. 마우스와 키보드로 조작하고 브라우저 시계를 각각 65, 33, 17밀리초 간격으로 진행하면서 화면에 그린 빔과 표시 좌표, 탄 수, 처치 수, 점수를 읽었다. 중간 검사에서 65밀리초씩 두 번 진행하면 이미 두 번째 발이 나가 첫 발의 잔상을 확인할 수 없었다. 첫 발과 다음 발 사이에 한 번 더 관측하고, 별도로 같은 간격의 연속 사격을 확인했다.
- 세로 390×844 (`evidence/round22-aim-1-phone/report.json`)와 가로 568×320 (`evidence/round22-aim-1-mini/report.json`)의 터치 에뮬레이션으로 전후좌우와 대각선 돌진 후 연사했다. 열 경로 290프레임에서 자동 조준점이 화면 밖으로 나가거나 버튼에 가려진 경우는 없었다. 열 경로 모두 관측 종료 시 체력 100, 잔여 15발이었다. 세로 화면의 밀집 전투 (`evidence/round22-aim-1-phone/forward10.png`)에서는 해병의 헬멧 위로 섬광이 겹치는 장면이 있다.
- 자동 검사 42개 (`evidence/round22-tests.txt`)가 통과했다. PC 캠페인 (`evidence/round22-campaign/log.txt`)에서 수동 사격과 재장전 (`evidence/round22-campaign/manual.png`), 패배 후 재도전, 다섯 전장 11웨이브 84기 처치, 47,600점 결말 (`evidence/round22-campaign/won.png`), 새 캠페인과 일시정지를 확인했다. 브라우저 오류는 없었다. 공개 파일은 15개로 유지했고 크기는 1,095바이트 늘었다. 로컬 gzip 9단계 합계는 486,445바이트로 385바이트 늘었다.

## 23차 검증 · 2026-12-12 KST

- 세로 화면의 전방 돌진 뒤 첫 처치 (`evidence/round23-before-1-phone/forward10.png`)와 오른쪽 회피 뒤 첫 처치 (`evidence/round23-before-1-phone/right10.png`)에서 섬광이 헬멧 위에 겹쳤다. 이제 빔과 섬광을 3D 공간에 놓아 앞쪽 물체에 가리도록 렌더링한다. 세로 화면에서 근접할 때만 카메라를 오른쪽 위로 옮겨 전방 (`evidence/round23-verified-1-phone/forward10.png`)과 오른쪽 (`evidence/round23-verified-1-phone/right10.png`) 모두 헬멧 바깥으로 빔이 보인다. 조준점과 명중 표시는 계속 화면 위에 그린다.
- [Chrome 158 터치 검사](../../02/aim-view.mjs)에서 390×844 (`evidence/round23-verified-1-phone/report.json`), 320×568 (`evidence/round23-verified-1-small/report.json`), 360×800 (`evidence/round23-verified-1-tall/report.json`), 768×1024 (`evidence/round23-verified-1-tablet/report.json`), 844×390 (`evidence/round23-verified-1-wide/report.json`), 568×320 (`evidence/round23-verified-1-mini/report.json`)으로 각 여섯 방향씩 돌진하고 연사했다. 총 36경로 1,044프레임 (`evidence/round23-comparison.json`)에서 조준점은 화면 안에 있었고 조작 버튼에 가리지 않았다. 모두 체력 100, 잔여 15발로 관측을 마쳤다. 기존 세로 화면과 비교한 522프레임에서 체력, 탄 수와 위험 여부가 같았다. 390×844 왼쪽 돌진에서 두 번째 처치가 두 프레임 빨라졌으며 마지막 처치 수는 같았다.
- [WebGL 측정](../../02/ray-probe.mjs)에서 468발 모두 빔과 섬광을 그릴 때 깊이 검사를 사용했다. 11발은 섬광 중심 9×9픽셀의 밝기 증가가 기준에 미달했다. 뒤로 이동했을 때 (`evidence/round23-overlap-1-phone/back27.png`)와 오른쪽으로 이동했을 때 (`evidence/round23-overlap-1-wide/right12.png`)처럼 헬멧이 앞에 있으면 섬광 일부가 가려지고 빔은 헬멧 바깥에서 보인다. 기존 화면의 선을 읽던 [수동 조준 검사](../../02/manual-view.mjs)를 실제 3D 빔 양 끝의 투영 좌표로 바꿨다. 960×540 (`evidence/round23-verified-960/report.json`), 1280×720 (`evidence/round23-verified-1280/report.json`), 1600×900 (`evidence/round23-verified-1600/report.json`)에서 총 57개를 통과했고 빔과 명중 표시가 함께 나온 표본의 중심 차이는 최대 0.013픽셀 이내였다.
- 시점을 높인 중간 빌드에서 고대우림의 오른쪽 가장자리를 걸으면 잎이 전투를 가렸다 (`evidence/round23-before-edge/60.png`). 이 구간의 낮은 가지를 올린 뒤 [같은 입력의 60프레임](evidence/round23-clear-edge/60.webp)과 86프레임 (`evidence/round23-clear-edge/86.png`)에서 시야를 확인했다. 전 (`evidence/round23-before-edge/report.json`)과 후 (`evidence/round23-clear-edge/report.json`) 모두 92프레임에 체력 65, 처치 5기였다. [수목과 시선 교차 검사](../../02/forest-view.mjs) 540개 중 가린 경로가 13개 (`evidence/round23-forest-angles.json`)에서 0개 (`evidence/round23-forest-clear.json`)로 줄었다. 자동 검사 43개 (`evidence/round23-clear-tests.txt`)를 통과했다. 이 중 세로 근접 구도 60가지에서 표적을 향한 시선이 헬멧에 닿지 않았고 헬멧 중심과 표적 중심이 최소 40.6픽셀 떨어졌다.
- 세로 터치로 달 회피 (`evidence/round23-moon-phone/report.json`), 여왕 구체 정지 (`evidence/round23-volley-phone/report.json`), 콜로니 통로와 펄스 (`evidence/round23-wall-phone/report.json`)를 각각 체력 100으로 확인했다. 달 경고를 읽는 검사로는 고대우림 고유 경고를 감지하지 못해 매복과 뿌리 전용 검사 (`evidence/round23-clear-roots-phone/report.json`)로 재실행했다. 체력 100, 17기 처치, 9,400점으로 통과했다. 고대우림 가지 조정 후 지구 조준 검사 19개 (`evidence/round23-clear-1280/report.json`)와 PC 캠페인 (`evidence/round23-clear-campaign/log.txt`)을 다시 실행했다. 패배와 재시도, 다섯 전장 11웨이브 84기 처치, 47,600점 결말 (`evidence/round23-clear-campaign/won.png`), 새 캠페인과 일시정지를 확인했다. 브라우저 오류는 없었다. 공개 파일 15개를 유지했고 크기는 803바이트 늘었다. 로컬 gzip 9단계 합계는 486,772바이트다.

## 24차 검증 · 2026-12-12 KST

- 고대우림 오른쪽 끝의 기존 전투 (`evidence/round24-baseline-phone-right/hold-60.png`)에서는 앞쪽 랩터의 느낌표가 뒤쪽 괴수의 머리에 겹쳤다. [같은 프레임](evidence/round24-verified-phone-right/hold-60.webp)에서 주황색 꺾쇠로 공격할 랩터의 얼굴을 표시하고 느낌표와 체력 막대를 가까이 붙였다. 다른 공격 경보가 없는 동안 상단에 공격 종류, 회피 방향, 남은 게임 시간을 표시한다. 가장 먼저 피해를 줄 수 있는 근접 공격을 우선한다. 공격에서 벗어나면 바닥을 흐리게 하고 청록색 체크 (`evidence/round24-verified-phone-right/dash-61.png`)를 표시한다.
- [Chrome 158 입력 검사](../../02/claw-view.mjs)와 [화면 대조](../../02/claw-report.mjs)로 48회 결과 (`evidence/round24-comparison.json`)를 기록했다. 1280×720 (`evidence/round24-verified-desktop-right/report.json`), 844×390 (`evidence/round24-verified-wide-left/report.json`), 568×320 (`evidence/round24-verified-mini-right/report.json`), 390×844 (`evidence/round24-verified-phone-right/report.json`), 360×800 (`evidence/round24-verified-tall-left/report.json`), 320×568 (`evidence/round24-verified-small-left/report.json`)에서 왼쪽과 오른쪽 끝에 각각 매복을 유도했다. 관측한 264개 경고 프레임에서 안내 방향, 시간과 자동 조준한 적의 중심이 일치했고 느낌표가 조준점을 가리지 않았다. 이미 앞선 공격을 맞은 상태에서 이번 랩터의 공격을 비교했다. 12회 모두 멈춰 있으면 12의 피해를 입었다. 경고 후 네 번째 프레임에 안내 방향으로 돌진 (`evidence/round24-verified-phone-right/guide-61.png`), 방향 없이 돌진, 펄스 (`evidence/round24-verified-phone-right/pulse-61.png`)를 각각 12회 실행해 추가 피해를 피했다.
- 방향을 놓고 돌진할 때 양쪽 착지점과 현재 예고된 모든 근접 공격 범위를 대조한다. 방향을 직접 지정하면 그 입력이 우선한다. 자동 검사 46개 (`evidence/round24-final-tests.txt`)가 통과했다. 두 괴수의 공격을 겹친 48가지 조건에서 방향 없는 돌진은 다른 공격까지 피했으며 직접 지정한 방향으로 위험한 곳에 들어가면 피해를 받았다. 다섯 전장에서 걷기, 기술 대기 시간, 맵 가장자리와 촉박한 대응을 조합한 120가지 조건도 검사했다.
- 지구 첫 경고에서는 아직 조작하지 않은 동안 시간이 느리게 흐른다. 이때 PC의 SPACE (`evidence/round24-first-desktop/warning.png`)와 가로 터치의 TAP (`evidence/round24-first-mini/warning.png`)으로 돌진 조작을 알려 주고 일반 속도에서는 남은 시간 (`evidence/round24-first-phone/resume.png`)을 표시한다. 세 화면에서 65밀리초씩 브라우저 시계를 진행했을 때 경고부터 피해까지 조작 전 1.82초, 사격 후 0.65초였다. 지구 밀집 전투 (`evidence/round24-crowd-phone/report.json`) 298프레임에서 점수와 조준점, 점수와 경고, 경고끼리의 겹침은 없었다.
- 초기 진입 4종 (`evidence/round24-start/report.json`)을 확인했다. 데이터 절약 모드에서는 출격 전 게임 본체를 받지 않았고, 표지가 지연되는 경우와 대체 이미지, 로컬 파일 직접 진입까지 모두 게임 본체를 한 번씩 읽었다. 점수 저장 검사 (`evidence/round24-record/results.json`)에서 임무 재도전의 점수 교체, 달에서 패배 후 재시도, 새 캠페인 합계 초기화와 새로고침 후 복원한 최고 기록 (`evidence/round24-record/saved.png`)을 확인했다. 이 경로에서 캠페인 45,100점은 콜로니를 단독 완료한 뒤에도 유지됐다. 별도 PC 캠페인 (`evidence/round24-campaign/log.txt`)에서 11웨이브 84기 처치, 47,600점 결말 (`evidence/round24-campaign/won.png`), 새 캠페인과 일시정지를 확인했다. 브라우저 오류는 없었다. 공개 파일 수는 15개이며 합계는 1,898바이트 늘었다. 로컬 gzip 9단계 합계는 487,637바이트다.

## 25차 검증 · 2026-12-12 KST

- 수정 전 Chrome 158 (`evidence/round25-baseline/report.json`)에서는 지구를 5,500점으로 완료한 뒤 탭을 닫고 다시 열면 최고 점수는 유지됐지만 지구 0점 (`evidence/round25-baseline/reset-to-earth.png`)부터 시작했다. [입력 검사](../../02/checkpoint-run.mjs)로 같은 브라우저의 새 탭을 열어 달 5,500점 (`evidence/round25-final/moon-continued.png`), [고대우림 13,050점](evidence/round25-final/after-mid-mission.webp), 콜로니 30,650점 (`evidence/round25-final/before-colony.png`)을 확인했다. 승리 후 45,100점 (`evidence/round25-final/cleared-4-14450.png`)을 기록하고 첫 메뉴에서 Continue가 사라졌다. 실행 기록 (`evidence/round25-final/report.json`)에 임무별 점수와 화면 문구를 남겼다.
- 달 패배, 고대우림 전투 중 탭 닫기, 콜로니 단독 완료, 새 캠페인 확인과 취소 (`evidence/round25-final/new-campaign-confirm.png`), 새 지구 임무 도중 종료로 이전 진행이 지워지지 않았다. 지구를 끝내자 새 기록 4,700점으로 바뀌었고, 같은 임무를 다시 완료하자 5,500점으로 교체됐다. 캠페인 최고 점수는 그대로였다.
- [두 탭에서 검사](../../02/checkpoint-storage.mjs)한 결과, 수정 전 (`evidence/round25-tabcheck/report.json`)에는 오래 열어 둔 탭에서 음소거를 바꾸면 새 체크포인트가 사라졌다. 수정 후 (`evidence/round25-storage/report.json`)에는 다른 탭이 지구를 완료하자 달 5,500점이 표시됐고 음소거 및 새로고침 후에도 유지됐다. 저장 차단 (`evidence/round25-storage/denied.png`)과 용량 부족 (`evidence/round25-storage/quota.png`)을 모의했을 때 결과 화면은 SESSION ONLY로 표시됐다. 같은 탭에서는 이어졌고 새 탭에서는 새 캠페인으로 시작했다.
- [터치 검사](../../02/checkpoint-views.mjs)에서는 모성 진입 직전의 저장 예시로 8개 화면과 이전 버전·잘못된 저장값 14종 (`evidence/round25-mobile/report.json`)을 시험했다. 480×320의 이전 메뉴 (`evidence/round25-touch/home-480.png`)에서 재생 아이콘이 점수 줄에 걸쳐 버튼 폭과 글자 간격을 조정했다. 수정한 메뉴 (`evidence/round25-mobile/home-480.png`)에서 320×568 확인창 (`evidence/round25-mobile/confirm-320.png`)까지 8개 화면의 버튼과 안내가 화면 안에 들어왔다. 아이콘과 점수 사이의 최소 가로 간격은 8.65픽셀이었다. 모두 터치로 모성에 출격 (`evidence/round25-mobile/mission-568.png`)한 뒤 일시정지에서 22,650점을 확인했다. 데이터 절약 모드에서 첫 메뉴의 추가 지도 요청은 없었다.
- 초기 진입 4종 (`evidence/round25-start/report.json`)과 자동 검사 46개 (`evidence/round25-tests.txt`)를 통과했다. 별도 연속 캠페인 (`evidence/round25-campaign/log.txt`)에서 다섯 전장 11웨이브 84기 처치, 47,600점 결말 (`evidence/round25-campaign/won.png`), 패배 후 재시도와 결말 후 재시작, 일시정지를 확인했다. 최종 검증에서 브라우저 오류는 없었다. 공개 파일은 index.html, style.css, menu.js 세 개만 바뀌었고 합계는 1,884바이트 늘었다. 로컬 gzip 9단계 합계는 488,281바이트다.

## 26차 검증 · 2026-12-12 KST

- 25차 모성 터치 전투 (`evidence/round25-mobile/mission-480.png`)를 보고, 480×320에서 왼쪽으로 이동할 때 스틱이 헬멧과 가슴을 덮는 문제 (`evidence/round26-before/480x320-1-24.png`)를 재현했다. 가로 화면에서 버튼 크기를 유지한 채 양쪽 여백을 줄였다. 화면 크기가 바뀌면 왼쪽 스틱과 화면 중심 사이의 거리를 재고, 그 폭에 맞게 카메라의 옆·뒤 거리와 높이를 조절한다. 같은 지구 전투 (`evidence/round26-final/480x320-1-24.png`)에서 조준점과 해병, 스틱을 따로 볼 수 있다. 모성 640×480의 이전 화면 (`evidence/round26-before/640x480-4-24.png`)과 변경 화면 (`evidence/round26-final/640x480-4-24.png`)도 보존했다.
- [Chrome 158 터치 검사](../../02/pad-view.mjs)는 WebGL이 그린 갑옷의 정점 버퍼와 변환 행렬을 읽어 각 점을 화면 좌표로 계산한다. [대조 검사](../../02/pad-report.mjs)에서 왼쪽 스틱 안에 갑옷 정점이 하나라도 들어간 프레임을 집계했다. 480×320, 568×320, 640×360, 844×390, 640×480, 1024×768에서 지구·고대우림·모성 18경로를 비교했다. 이전 1,278프레임 (`evidence/round26-before/report.json`) 중 951프레임에서 겹쳤고, 최종 1,278프레임 (`evidence/round26-final/report.json`)에서는 0건이었다. 각 경로의 마지막 체력과 처치 수는 전과 같았다. 달과 콜로니 6경로 (`evidence/round26-final-lunar/report.json`) 426프레임도 겹침이 없었다. 전체 결과 (`evidence/round26-comparison.json`)에서 가장 가까운 갑옷 정점과 스틱 원 사이의 거리는 25.6픽셀이었다. 자동 조준점이 표시된 837프레임에서 조준 원과 터치 버튼이 겹치지 않았다.
- 480×320에서 여왕의 얼굴을 덮던 보스 상태 표시 (`evidence/round26-volley-compact/smart-8.png`)를 [전장 이름과 일시정지 도구 사이](evidence/round26-final-volley-compact/smart-8.webp)로 옮겼다. 콜로니 장벽 (`evidence/round26-final-wall-compact/smart-17.png`)도 같은 위치에 안내한다. 터치로 경고에 대응한 구간에서 여왕 전투 (`evidence/round26-final-volley-compact/report.json`) 체력은 100, 콜로니 전투 (`evidence/round26-final-wall-compact/report.json`)는 95를 유지했다.
- 보스 표시 위치 조정 전 지구의 480×320 (`evidence/round26-aim-1-compact/report.json`), 568×320 (`evidence/round26-try-1-mini/report.json`), 640×480 (`evidence/round26-aim-1-classic/report.json`)에서 각 6방향 회피와 연사를 확인했다. 총 522프레임에서 조준점이 버튼 뒤나 화면 밖으로 나간 적이 없었다. 두 손가락 조작 (`evidence/round26-pad-compact/report.json`)으로 돌진·펄스, 터치 취소, 일시정지와 복귀를 확인했다. 최종 빌드에서는 자동 검사 46개 (`evidence/round26-final-tests.txt`), 초기 진입 4종 (`evidence/round26-final-start/report.json`), 이어하기 8개 화면과 저장값 14종 (`evidence/round26-reenter/report.json`)을 확인했다. 캠페인 (`evidence/round26-final-campaign/log.txt`)에서 다섯 전장 11웨이브 84기 처치, 47,600점 결말 (`evidence/round26-final-campaign/won.png`), 패배 후 재시도와 새 캠페인 재시작을 확인했다. 브라우저 오류는 없었다. 공개 파일 크기는 503바이트 늘었고 로컬 gzip 9단계 합계는 488,517바이트다.

## 27차 검증 · 2026-12-12 KST

- [Chrome 158 회전 검사](../../02/interrupt-view.mjs)에서 이동과 사격을 함께 누른 채 가로와 세로를 바꿨다. 수정 전 여섯 경우 (`evidence/round27-before/report.json`)는 버튼 위치가 바뀐 뒤 (`evidence/round27-before/320x568-turned.png`)에도 스틱이 기울어진 채 사격이 이어졌다. 65밀리초 간격으로 15프레임 동안 탄수가 21발에서 16발로 줄고 돌진 대기 시간도 1.8초에서 0.8초로 흘렀다. 이동·사격을 유지하면서 화면 방향을 바꾸면 입력을 해제하고 전투를 멈추도록 수정했다. 일시정지 메뉴에 현재 웨이브, 처치 수, 체력과 탄수를 표시했다.
- 최종 8방향 전환 (`evidence/round27-verified-turn/report.json`)에서는 320×480, 320×568, 390×844, 768×1024 각각의 세로·가로 양방향을 검사했다. [회전 직후](evidence/round27-verified-turn/320x568-turned.webp)부터 조작 안내를 열고 돌아올 때까지 1/2웨이브, 2/14기, 체력 100, 탄수 21발과 돌진 대기 시간 1.8초가 유지됐다. 재개 (`evidence/round27-verified-turn/320x568-resume.png`) 직후에는 21발을 유지하고 새 터치 (`evidence/round27-verified-turn/320x568-new.png`)로 17발까지 사격했다. 터치 취소 후에는 발사가 멈췄다. 손을 뗀 채 방향을 바꾸거나 같은 방향에서 화면 크기만 바꾸면 전투가 이어졌다. 여덟 화면에서 조작 버튼과 안내가 화면에 들어왔고 가로 태블릿 (`evidence/round27-verified-turn/768x1024-turned.png`)도 두 열의 높이가 맞았다.
- [탭 전환 검사](../../02/focus-view.mjs)에서는 브라우저의 강제 포커스 에뮬레이션을 끄고 두 탭을 실제로 전환했다. 터치 스틱 2종, 화면 직접 조준, 키보드, 마우스 (`evidence/round27-verified-tabs/report.json`) 모두 포커스를 잃고 복귀한 이벤트가 기록됐다. 일시정지 (`evidence/round27-verified-tabs/keys-1280-paused.png`) 전의 포인터 이동과 키 반복을 재개 후 전달해도 24발이 유지됐고 새 입력에서 20발까지 줄었다. 같은 스틱에 두 번째 손가락이 닿아도 처음 누른 방향이 유지됐다. 방향키가 가로 메뉴에서는 두 열을, 세로 메뉴에서는 한 줄씩 이동하는 것을 확인했다.
- 자동 검사 46개 (`evidence/round27-verified-tests.txt`)와 초기 진입 4종 (`evidence/round27-verified-start/report.json`)을 통과했다. 다섯 전장 11웨이브 (`evidence/round27-verified-campaign/log.txt`)에서 84기 처치, 47,600점 결말 (`evidence/round27-verified-campaign/won.png`), 패배 후 재도전과 새 캠페인을 확인했다. 가로 버튼 높이를 맞추기 전 같은 게임 코드에서 완료한 임무 복원, 단독 임무 분리, 재시작과 45,100점 결말 (`evidence/round27-record/report.json`), 작은 가로 화면 (`evidence/round27-fire-compact/report.json`)과 세로 화면 (`evidence/round27-fire-phone/report.json`)의 사격 중 기술 사용을 확인했다. 브라우저 오류는 없었다. 공개 파일은 합계 1,412바이트 늘었고 로컬 gzip 9단계 합계는 488,989바이트다.

## 28차 검증 · 2026-12-12 KST

- 이전 안내 (`evidence/round28-before/touch-480x320.png`)에서 480×320 화면의 **Back** 버튼 하단은 화면 끝보다 약 177픽셀 아래에 있었다. [터치 안내](evidence/round28-verified/touch-480x320.webp)는 실제 전투와 같은 아이콘으로 이동, 자동 사격, 돌진과 펄스를 설명한다. 가로에서는 두 열, 세로에서는 한 열을 쓴다. 키보드 안내 (`evidence/round28-verified/desktop-1280x720.png`)와 바로 전환할 수 있다. 변경 전 측정 (`evidence/round28-before/report.json`)과 변경 후 측정 (`evidence/round28-verified/report.json`)을 비교했다. 480×320에서 버튼 하단이 497에서 286픽셀로 올라왔다. 터치 8종과 PC 4종에 두 가지 안내를 적용한 24개 조합 모두 가로·세로 스크롤 없이 버튼까지 보였다.
- 전장별 검사 (`evidence/round28-maps/report.json`)에서 Chrome 158의 1280×720 키보드·마우스, 568×320과 390×844 터치로 임무 선택 (`evidence/round28-maps/1280-select.png`)에서 다섯 전장을 각각 실행했다. 15개 경로 모두 한 발 사격 후 일시정지, 안내 전환, 뒤로 가기와 재개 시 27발을 유지했다. 임무를 재시작하면 같은 전장 첫 웨이브에 체력 100, 탄수 28발로 돌아왔다. 외부 요청과 브라우저 오류가 없었다.
- PC 캠페인 (`evidence/round28-campaign/log.txt`)은 패배와 재도전, 11웨이브 84기 처치, 47,600점 결말 (`evidence/round28-campaign/won.png`)과 새 캠페인을 확인했다. 가로 터치 (`evidence/round28-end-568x320/report.json`)는 45,700점 (`evidence/round28-end-568x320/report-5.png`), 세로 터치 (`evidence/round28-end-390x844/report.json`)는 47,150점 (`evidence/round28-end-390x844/report-5.png`)으로 모두 **Haven Saved**에 도달했다. 터치만으로 새 캠페인에 들어가 지구에서 누적 점수가 0이 된 것과 새로고침 뒤에도 최고 기록 (`evidence/round28-end-390x844/best.png`)이 유지된 것을 확인했다.
- 저장과 재시작 (`evidence/round28-checkpoint/report.json`)에서 다음 임무 복원, 단독 임무와 분리, 지구 재도전 점수 교체와 기존 최고 점수 유지를 확인했다. 저장소 제한 (`evidence/round28-storage/report.json`)에서 쓰기 거부와 용량 초과 시 **Session Only**가 표시됐다. 현재 탭은 5,500점으로 달에서 이어지고 새 탭은 처음부터 시작했다.
- 자동 검사 46개 (`evidence/round28-tests.txt`), 마우스 조준 19건 (`evidence/round28-mouse-1280/report.json`), 화면 회전 8건 (`evidence/round28-rotate/report.json`), 탭 이동 5건 (`evidence/round28-tabs/report.json`)을 통과했다. 두 손가락을 이용한 이동, 사격과 기술 전환은 가로 (`evidence/round28-thumbs-compact/report.json`)와 세로 (`evidence/round28-thumbs-phone/report.json`)에서 검사했다. 캠페인은 브라우저 시계를 단계별로 진행하며 입력했다. 게임 파일에 테스트 전용 경로를 넣지 않았다.
- 초기 진입 4종 (`evidence/round28-start/report.json`)에서 데이터 절약 모드, 느린 표지, AVIF 대체 이미지, 로컬 파일로 모성 진입을 확인했다. 데이터 절약 모드에서 출격 전 요청한 파일은 중복 제외 8개, 압축 전 235,525바이트다. 공개 폴더는 이전 회차보다 1,837바이트 늘었다. 15개 파일을 각각 gzip 9단계로 압축한 합계는 489,449바이트다. 최종 대조 (`evidence/round28-integrity.json`)에서 공개 파일 15개의 SHA-256이 크기 기록과 일치했고 1~28회차 원본 PNG는 모두 1280×720이었다.

## 최종 한계와 미검증 환경

WebGL 2가 필요하다. 각 무대는 전방을 바라보며 제한된 영역을 이동하는 방어전이다. 저장은 같은 브라우저와 사이트에서 한 캠페인만 지원한다. 완료한 임무부터 기록하며 진행 중인 웨이브, 체력과 탄약은 복구하지 않는다. 저장소를 사용할 수 없으면 현재 탭에서만 이어진다. 화면 회전은 브라우저의 가로와 세로 크기를 바꾸어 검사했다. 실제 기기가 회전 시 터치를 먼저 취소하면 입력은 해제되지만 전투가 이어질 수 있다. 브라우저 시계를 제어한 검사로 실제 기기의 프레임 속도나 지연을 판단할 수 없다. 터치는 Chrome 에뮬레이션으로만 확인했다. 실제 휴대전화, Safari, Firefox, 배포 서버는 검증하지 않았다. 공용 인덱스와 표지는 변경하지 않았으며 배포, 스테이징, 커밋, 푸시를 하지 않았다.
