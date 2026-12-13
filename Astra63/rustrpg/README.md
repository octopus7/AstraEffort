# Azureleaf · 바람의 초원

푸른 리본을 단 소녀 기사로 초원을 지키는 싱글 플레이 3인칭 액션 RPG다. 초원 한 곳에서 8마리, 11마리, 9마리의 적을 차례로 상대한다. 마지막 무리에는 바위를 던지는 거인이 등장한다.

## 시작하기

Windows에서 `dist\Azureleaf.exe`를 더블 클릭한다. 이동하거나 전투 동작을 입력하면 전투가 시작된다. 적에게 다가가서 마우스 왼쪽 버튼을 길게 눌러 보자. 적이 등 뒤로 넘어가면 `Tab`으로 가장 가까운 적이 보이도록 시점을 돌릴 수 있다.

실행 파일에는 3D 모델과 셰이더가 들어 있다. 음악과 효과음은 실행 중에 합성한다. DirectX 12 또는 Vulkan을 지원하는 GPU와 Windows의 맑은 고딕 글꼴이 필요하다. 기본 창 크기는 1440×810이다.

| 동작 | 조작 |
|---|---|
| 이동 | W A S D |
| 시점 돌리기, 거리 조절 | 마우스 또는 방향키, 마우스 휠 |
| 가장 가까운 적 바라보기 | Tab |
| 4연타 | 왼쪽 클릭 또는 J를 길게 누르기 |
| 방어, 적중 직전 자동 반격 | 오른쪽 클릭 또는 K |
| 점프, 회피 | Space, Shift |
| 바람 폭발 | E |
| 전투 사이 축복 선택 | 1, 2, 3 또는 카드 클릭 |
| 도움말, 화면 표시, 소리 전환 | F1, F2, M |
| 일시 정지와 마우스 해제, 계속하기 | Esc |
| 다시 시작, 종료 | 일시 정지나 결과 화면에서 R, Q |

## 전투 요령

- 세 번째 타격으로 작은 적을 띄우고 네 번째 회전 공격으로 주변을 쓸어낸다. 마지막 타격 후 2초 안에 다시 맞히면 연속 타격이 이어진다. 한 번 맞힐 때마다 피해 배율이 0.02씩 올라가고 25타부터는 1.50배가 유지된다.
- 공격을 받기 직전 0.29초 안에 방어를 시작하면 피해 없이 반격한다. 방어를 계속 유지하면 받는 피해가 약 17%로 줄어든다. 거인이 던지는 바위는 바닥의 붉은 원을 보고 피한다.
- 쓰러진 적이 남긴 파란 결정은 자동으로 모이며 하나에 체력을 3 회복한다. 첫 두 전투를 마치면 용기, 생명, 바람 중 하나를 골라 공격력, 최대 체력, 동작 속도와 기술 재사용 시간을 강화한다.
- 한 판 안에서만 레벨과 축복을 유지한다. 현재 버전에는 저장 기능이나 다른 지역이 없다. 캐릭터는 관절별로 움직이며 표정은 고정되어 있다.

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
cargo run --locked -- --record target/recording-01
```

`--smoke`는 숨겨진 창에서 모의 키 입력으로 40프레임을 렌더링하고 종료한다. `--capture`는 실제 게임 화면을 PNG로 저장한다. `--record`는 같은 전투 로직에 자동 입력을 넣어 1280×720, 60fps 영상과 소리를 기록한다. 녹화할 때만 PATH에 FFmpeg가 필요하다. 매번 새 출력 폴더를 지정하면 그 아래에 `playthrough.mp4`가 생긴다.

### 제작 자료

- [참고 영상 분석](references/README.md)과 [모델링 시안 13장](references/modeling/README.md)
- [소녀 기사 모델 편집](tools/hero/README.md)과 [몬스터 세 종류](tools/monsters/README.md)
- [성문과 성벽, 나무, 절벽, 초원 식생 등 환경 모델 14종](tools/environment/README.md)
- [전투 규칙](src/game.rs), [캐릭터 동작](src/pose.rs), [장면 구성](src/world.rs), [GPU 렌더링](src/render.rs), [음악과 효과음](src/sound.rs)

모델을 수정한 뒤에는 다시 빌드한다. 원본 영상은 `references/videos/`에 두고 Git에서 제외한다. `target/`과 `dist/`도 로컬에서만 사용한다.
