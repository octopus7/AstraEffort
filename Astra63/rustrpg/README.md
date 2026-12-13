# Azureleaf · 바람의 초원

소녀 기사와 엘프 궁수 중 한 명을 골라 초원을 지키는 싱글 플레이 3인칭 액션 RPG다. 초원 한 곳에서 8마리, 11마리, 9마리의 적을 차례로 상대한다. 마지막 무리에는 바위를 던지는 거인이 등장한다.

## 시작하기

Windows에서 `dist\Azureleaf.exe`를 더블 클릭한다. 처음 실행하면 Windows 표시 언어에 맞춰 English, 한국어, 日本語 중 하나에 포커스가 놓인다. 기본값과 미지원 언어의 대체 언어는 영어다. 방향키, 숫자 1~3 또는 클릭으로 선택하고 Enter나 확인 버튼을 누른다. 선택한 언어는 `%LOCALAPPDATA%\Azureleaf\language.txt`에 저장된다. 이후에는 언어 선택을 건너뛰며 F7을 누르면 다시 변경할 수 있다. 저장할 수 없으면 안내를 확인한 뒤 이번 실행에만 적용할 수 있다.

캐릭터 선택 화면 아래의 초상을 클릭하거나 좌우 방향키, Tab, 숫자 1·2로 캐릭터를 고른다. **Enter** 또는 시작하기 버튼으로 초원에 입장한다. 캐릭터는 게임을 실행할 때마다 고른다.

| 선택 화면에서 할 수 있는 일 | 조작 |
| --- | --- |
| 중앙의 캐릭터 돌려 보기 | 빈 곳이나 캐릭터를 좌우로 드래그 또는 A·D |
| 얼굴 확대 또는 전신으로 축소 | 휠 또는 W·S |
| 처음 시점으로 돌아가기 | 오른쪽 클릭, R, Home 또는 시점 초기화 버튼 |
| 기사 4연타 또는 궁수 정령 화살 미리 보기 | J 또는 첫 번째 기술 클릭 |
| 방어와 반격 효과 미리 보기 | K 또는 두 번째 기술 클릭 |
| 바람 폭발 또는 별빛 일제 사격 미리 보기 | E 또는 세 번째 기술 클릭 |

확대 중에 기술을 고르면 카메라가 전신을 담은 뒤 시연한다. 시연 중에도 모델을 돌리거나 다른 기술로 바꿀 수 있다. 시연은 실제 전투의 체력과 재사용 시간에 영향을 주지 않는다.

**F8**로 선택 화면을 다시 열 수 있다. 이때 **새로 시작**을 누르면 첫 전투부터 다시 시작하며 날씨와 시각 설정은 유지된다. **Esc**로 취소하면 기존 일시 정지 또는 결과 화면으로 돌아간다.

이동하거나 전투 동작을 입력하면 전투가 시작된다. 마우스 왼쪽 버튼을 길게 누르면 캐릭터에 따라 근접 연타나 정령 화살을 이어서 사용한다. 적이 등 뒤로 넘어가면 `Tab`으로 가장 가까운 적이 보이도록 시점을 돌릴 수 있다.

실행 파일에는 3D 모델과 셰이더가 들어 있다. 음악과 효과음은 실행 중에 합성한다. DirectX 12 또는 Vulkan을 지원하는 GPU가 필요하다. 세 언어에 쓰는 글자는 [Noto Sans CJK에서 추린 글꼴](assets/fonts/OFL.txt)로 내장한다. 번역에 글자를 추가하면 `fonttools[woff]` 환경에서 `python tools/fonts/subset.py "Noto Sans CJK Regular.woff2"`로 글꼴을 갱신한다. 기본 창 크기는 1440×810이다.

| 동작 | 조작 |
|---|---|
| 이동 | W A S D |
| 시점 돌리기, 거리 조절 | 마우스 또는 방향키, 마우스 휠 |
| 가장 가까운 적 바라보기 | Tab |
| 기사 4연타, 궁수 정령 화살 | 왼쪽 클릭 또는 J를 길게 누르기 |
| 방어, 적중 직전 자동 반격 | 오른쪽 클릭 또는 K |
| 점프, 회피 | Space, Shift |
| 기사 바람 폭발, 궁수 별빛 일제 사격 | E |
| 전투 사이 축복 선택 | 1, 2, 3 또는 카드 클릭 |
| 도움말, 화면 표시, 소리 전환 | F1, F2, M |
| 날씨 순환, 시간대 순환 | F3, F4 |
| 하늘 자동 12배속 전환 | F5 |
| 하늘 설정 열기와 닫기 | F6 |
| 언어 선택 및 변경 | F7, 변경 취소는 Esc |
| 캐릭터 선택으로 돌아가기 | 전투, 일시 정지, 결과 화면에서 F8 |
| 일시 정지와 마우스 해제, 계속하기 | Esc |
| 다시 시작, 종료 | 일시 정지나 결과 화면에서 R, Q |

## 날씨와 시간

초원에 입장한 뒤 **F6**을 누르면 전투를 멈춘 채 배경을 바꿀 수 있다. 예를 들어 **비**를 누르고 시간 막대를 **22시**로 옮기면 성벽의 창이 밝아지고 빗소리가 커진다. **맑음**으로 바꿔도 바닥의 물기는 한동안 남는다. 설정을 닫으면 같은 위치에서 전투가 이어진다.

| 하늘 설정에서 할 일 | 조작 |
|---|---|
| 날씨 선택 | 자동 날씨, 맑음, 구름, 비, 안개, 눈 중 하나를 클릭 |
| 시각 고정 | 24시간 막대에 마우스를 올려 시각을 미리 보고 클릭 또는 드래그 |
| 시각 미세 조절 | 좌우 방향키 또는 휠로 5분씩, Shift와 좌우 방향키로 1분씩 |
| 시간 속도 선택 | 고정, 자동, 12배속 중 하나를 클릭 |
| 주변 둘러보기 | A와 D로 좌우 회전, W와 S로 위아래 조절 |
| 적용한 상태로 돌아가기 | F6, Enter, Esc 또는 닫기 버튼 |

- 오른쪽 위 시계는 오전 9시 24분부터 움직인다. 기본 속도에서 현실의 30초가 게임의 한 시간이며 하루가 12분이다. 왼쪽 위 전투 시간은 첫 동작을 입력한 뒤부터 따로 잰다.
- 자동 날씨는 한 구간을 36초로 두고 마지막 12초 동안 다음 날씨로 넘어간다. 땅에 남은 물기와 쌓인 눈은 천천히 사라진다. 맑을 때는 새와 밤의 반딧불을, 눈밭에서는 발자국을 볼 수 있다.
- F3은 자동에서 시작해 구름 → 비 → 안개 → 눈 → 맑음 → 자동 순으로 바뀐다. F4는 한낮 → 노을 → 밤 → 새벽 → 자동 순이다. 막대로 고정한 시각에서 F4를 누르면 자동으로 돌아간다.
- **F5**로 가속을 켜면 날씨와 시간을 모두 자동으로 바꿔 1분에 하루가 지난다. 다시 누르면 기본 속도로 돌아간다. 선택한 날씨를 유지하며 시간을 빠르게 보려면 **F6**에서 12배속을 누른다. 전투 속도는 그대로다.
- 일반 일시 정지, 축복 선택, 결과 화면에서는 하늘도 멈춘다. R로 다시 시작하면 현재 하늘과 설정을 유지한다. 프로그램을 종료하면 초기화된다.

## 전투 요령

- **푸른 기사**는 세 번째 타격으로 작은 적을 띄우고 네 번째 회전 공격으로 주변을 쓸어낸다. 네 번째 타격이 적중하면 약 75ms 동안 동작이 멈추고 낮은 타격음이 한 번 울린다. 그사이에 누른 회피나 기술 입력은 동작이 재개될 때 처리된다.
- **엘프 궁수**는 시야 방향과 거리에 따라 24m 안의 적을 자동으로 고른다. 옆걸음이나 뒷걸음으로 거리를 조절하며 사격할 수 있다. 활을 당기면 민트색 표식의 원이 차오르고, 시점을 돌려도 발사할 때까지 해당 적을 추적한다. 적이 쓰러지거나 사거리에서 벗어나면 새 대상을 찾는다. E를 누르면 추가 대상 위에 하늘색 마름모가 나타난다. 일곱 발의 별빛 화살을 여러 적에게 나눠 보내며 적이 하나라면 한곳에 모인다. 적중 직전 방어에 성공하면 세 발로 반격한다.
- 마지막 타격 후 2초 안에 다시 맞히면 연속 타격이 이어진다. 한 번 맞힐 때마다 피해 배율이 0.02씩 올라가고 25타부터는 1.50배가 유지된다.
- 공격을 받기 직전 0.29초 안에 방어를 시작하면 피해 없이 반격한다. 방어를 계속 유지하면 받는 피해가 약 17%로 줄어든다. 바닥의 붉은 부채꼴은 적의 공격 범위다. 거인이 던지는 바위의 낙하 지점에는 붉은 원이 나타난다.
- 쓰러진 적이 남긴 파란 결정은 자동으로 모이며 하나에 체력을 3 회복한다. 첫 두 전투를 마치면 용기, 생명, 바람 중 하나를 골라 공격력, 최대 체력, 동작 속도와 기술 재사용 시간을 강화한다.
- 한 판 안에서만 레벨과 축복을 유지한다. 언어 선택만 저장하며 진행 상황은 게임을 종료할 때 초기화된다. 캐릭터의 눈 깜박임과 달릴 때의 발 디딤, 옷자락의 바람 반응은 게임 안에서 계산한다.
- 두 캐릭터 모두 골반과 허리, 가슴, 목, 양쪽 어깨가 따로 움직인다. 가속과 정지, 방향 전환, 착지 때 체중이 이동하고 머리카락과 옷자락이 뒤따라 흔들린다. 선택 화면의 기술 시연과 전투에 같은 관절 계산을 사용한다.

## 소스에서 실행하기

Rust 2024 에디션을 지원하는 Windows용 Rust 도구 모음이 필요하다. 이 폴더에서 다음 명령으로 빌드하고 실행한다.

```powershell
cargo run --release --locked
```

빌드 결과는 `target\release\rustrpg.exe`다. 저장소에서 제외한 `dist` 폴더에 실행 파일만 다시 만들려면 아래 명령을 사용한다.

```powershell
cargo build --release --locked
if ($LASTEXITCODE -eq 0) {
    New-Item -ItemType Directory -Force -Path dist | Out-Null
    Copy-Item -LiteralPath target\release\rustrpg.exe -Destination dist\Azureleaf.exe
}
```

### 동작 검증과 자동 플레이

```powershell
cargo fmt --check
cargo clippy --locked --all-targets -- -D warnings
cargo test --locked
cargo run --locked -- --smoke
cargo run --locked -- --capture target/captures
cargo run --locked -- --capture target/heroes portrait_knight portrait_elf select_knight_en select_elf_ko select_elf_ja zoom_elf_ko demo_knight_attack_32_ko demo_elf_skill_112_ko arrow_side volley_draw_ko volley_ko
cargo run --release --locked -- --elf-film target/elf-film-01 1600
cargo run --release --locked -- --combat-film target/combat-film-01 1600
cargo run --release --locked -- --motion-film target/motion-film-01 1600
cargo run --locked -- --capture target/sky settings midday_sky sunset_sky night_sky rain_sky snow_sky mist_sky
cargo run --locked -- --record target/recording-01 1920
cargo run --locked -- --weather-film target/recording-02 1920
cargo run --locked -- --weather-battle target/recording-03 1920
cargo run --release --locked -- --benchmark target/battle-01.csv 1920
cargo test --locked capture::sky_resizes -- --ignored --nocapture
cargo test --release --locked capture::weather_cost -- --ignored --nocapture
cargo test --locked capture::natural_day -- --ignored --nocapture
```

- `--smoke`는 숨겨진 창에서 125프레임 동안 별도 프로필을 이용한 언어 저장·다시 읽기, 캐릭터 선택과 취소, 드래그 회전, 확대 후 버튼을 눌러 기술 시연, 두 캐릭터의 전투, 일시 정지, 하늘 설정과 재시작을 검사한다.
- `--capture`는 실제 장면을 1600×900 PNG로 기록한다. 폴더명 뒤에 [캡처 장면 이름](src/capture.rs)을 나열하면 해당 장면만 저장한다. 언어별 화면은 장면 이름에 `_en`, `_ko`, `_ja`를 붙인다. 두 초상은 전용 카메라로 384×384 크기로 직접 캡처한다. 재생성 방법은 [캐릭터 모델 문서](tools/hero/README.md)를 참고한다.
- `--record`는 자동 전투를 `playthrough.mp4`에 녹화한다. `--weather-film`은 전투 전 하늘의 하루를 60초짜리 `weather.mp4`로, `--weather-battle`은 F5를 적용한 전투를 `weather-battle.mp4`로 녹화한다. `--elf-film`은 기사의 4연타, 엘프의 확대·회전·방어·일제 사격 시연과 엘프 궁수의 세 전투를 `elf.mp4`에 녹화한다.
- `--combat-film`은 기사 연타 6초와 궁수 이동 사격 8초를 같은 시작 지점에서 녹화해 `combat.mp4`로 저장한다. 반복 실행하면 같은 조작을 재현할 수 있다.
- `--motion-film`은 기사와 궁수의 동작을 4초씩 8장면으로 나눠 `motion.mp4`에 녹화한다. 이동과 급정지, 점프와 착지, 급회전, 방어와 공격을 정면 사선, 측면, 뒤쪽에서 확인할 수 있다. 적과 화면 표시를 숨기고 [장면별 입력과 카메라](src/replay.rs)를 고정해 두 빌드의 같은 프레임을 비교할 수 있다.
- 모든 녹화에는 PATH에서 찾을 수 있는 FFmpeg와 새 출력 폴더가 필요하다. 60fps, 16대 9 비율이며 가로 크기는 640~3840 사이의 32의 배수다. 생략하면 1280×720을 사용한다.
- `--benchmark`는 창과 수직 동기화 없이 60프레임을 예열한 뒤 자동 전투를 실행한다. 30프레임마다 GPU 작업이 끝나기를 기다리고 프레임당 평균 처리 시간을 새 CSV에 쓴다. 화면에 표시되는 실제 FPS와는 다르다.
- `capture::sky_resizes`는 최소화에 해당하는 크기를 거쳐 여섯 가지 해상도로 전환하고 `target/sky-resizes`에 하늘 설정과 전투 화면을 기록한다.
- `capture::weather_cost`는 하늘 설정 상태에서 같은 카메라 경로를 돌며 12시와 22시의 다섯 날씨를 1080p와 4K에서 비교한다. 결과는 `target/weather-cost/weather.csv`에 남는다.
- `capture::natural_day`는 1280×720에서 가속 없이 43,200프레임을 그린다. 5종 날씨, 시각 순환, 화면 밝기의 급변 여부를 검사한다. 기본 출력은 `target/natural-day` 아래의 시간대별 PNG 24장과 `day.csv`다. `MEADOW_REVIEW` 환경 변수로 경로를 정할 수 있다.

### 제작 자료

- [참고 영상 분석](references/README.md)과 [모델링 시안 13장](references/modeling/README.md)
- [소녀 기사와 엘프 궁수 모델 편집](tools/hero/README.md)과 [몬스터 세 종류](tools/monsters/README.md)
- [성문과 성벽, 나무, 절벽, 초원 식생 등 환경 모델 14종](tools/environment/README.md)
- [날씨와 시간](src/climate.rs), [하늘 설정](src/hud/sky.rs), [조명](src/light.rs), [구름과 천체](src/sky.wgsl), [강수와 지면](src/weather.wgsl)
- [전투 규칙](src/game.rs), [캐릭터 동작](src/pose.rs), [장면 구성](src/world.rs), [GPU 렌더링](src/render.rs), [음악과 효과음](src/sound.rs)

모델을 수정한 뒤에는 다시 빌드한다. 원본 영상은 `references/videos/`에 두고 Git에서 제외한다. `target/`과 `dist/`도 로컬에서만 사용한다.
