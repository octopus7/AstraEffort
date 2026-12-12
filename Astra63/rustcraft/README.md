# rustcraft · Tideglass Islands

Windows x64에서 실행하는 Rust 1인칭 복셀 샌드박스입니다. 절벽에서 등불 부두로 내려가 다리를 놓고, 물길을 바꾸고, 바다를 건너 명소 여덟 곳을 찾을 수 있습니다. 블록과 픽셀 그림, 지형, 동물, 조명, 사운드를 이 프로젝트 안에서 만듭니다.

![해 질 무렵 섬의 전경](docs/screenshots/23/sunset.png)

[플레이 안내서](PLAY.md) · [스크린샷으로 보는 개선 기록](docs/IMPROVEMENTS.md) · [8개 장면 직접 비교](docs/compare.html) · [49초 풍경 영상](docs/media/tideglass.mp4) · [42초 플레이 시연](docs/media/fieldwork.mp4)

## 처음 실행할 때

1. [배포 ZIP](dist/rustcraft-windows-x64.zip)을 풀고 `rustcraft.exe`를 엽니다. 같은 작업 폴더에서는 [실행 파일](dist/rustcraft.exe)을 바로 열어도 됩니다.
2. `WASD`와 마우스로 이동하고 `H`로 조작법을 확인합니다. `Esc`를 누르면 일시 정지하고 마우스가 풀립니다. `L`은 한국어와 영어를 전환합니다.
3. `G`에서 `1` 한낮, `2` 노을, `3` 비, `4` 밤을 고르세요. 패널을 닫고 `P`로 태양을 멈추면 같은 빛 아래서 물의 움직임을 비교할 수 있습니다. `F12`는 화면을 PNG로 저장합니다.
4. `E`에서 재료를 고릅니다. 왼쪽 버튼은 제거, 오른쪽 버튼은 설치입니다. 선택한 재료가 물이면 수원을 제거할 수 있습니다. `Ctrl+Z`와 `Ctrl+Y`로 편집을 취소하거나 다시 실행합니다.

저장과 캡처에는 `%LOCALAPPDATA%\rustcraft`를 사용합니다. 소스 저장소에서 빌드할 경우 실행 파일과 ZIP은 아래 스크립트로 생성합니다. `dist/`, `target/`, `scratch/`는 버전 관리에서 제외합니다.

## 조명과 물

| 만에 비친 등대와 배 | 얕은 물의 굴절광 |
|---|---|
| ![정박지 수면](docs/screenshots/18/27-dry.png) | ![물속의 물고기와 빛](docs/screenshots/17/filtered.png) |
| **수영할 때의 파문** | **수정으로 바꾼 등대** |
| ![입수](docs/screenshots/19/night-wake.png) | ![회전하는 빛](docs/screenshots/12/15-blue.png) |

- 해와 달의 방향에 맞춘 두 거리의 그림자 맵, 산란광, 발광체 주변의 번짐, 광원 색별 복셀 전파를 사용합니다. 산호 등대는 회전하는 별도 그림자 맵으로 새로 세운 벽에도 반응합니다.
- 바다에는 수면 아래에서 올려다보는 장면까지 반영하는 거울 카메라가 있습니다. 고도가 다른 웅덩이는 화면의 깊이 정보로 반사광을 찾습니다. 수심, 시선 각도, 파도에 따라 투과색과 반사를 섞습니다.
- 물은 초당 12회, 한 번에 최대 2,048칸의 대기열을 처리합니다. 수원을 놓거나 치우면 낙수와 옆으로 퍼지는 물길이 변합니다. 네 귀퉁이 높이를 공유해 청크 경계가 이어집니다.
- 빗줄기, 젖은 표면, 물방울이 만드는 잔물결은 하늘에서 처음 부딪히는 블록의 높이를 참조합니다. 바람과 물소리는 시점과 지붕, 물속 여부에 따라 달라집니다.
- 낮에는 잔물결에서 굴절된 빛을 수중 기준면에 모아 바닥과 빛기둥에 적용합니다. 밤에는 파문을 따라 청록색 빛이 나타납니다. 폭포가 닿는 지점은 현재 물길을 따라 이동합니다. 물이 부두 가장자리에서 떨어질 때 가까이에서 등불을 들면 물줄기에 주황색 빛이 비칩니다.

## Windows 빌드

Rust의 `x86_64-pc-windows-msvc` 도구 체인, MSVC C++ 빌드 도구와 Windows SDK를 사용합니다. 이 프로젝트를 검사한 환경은 Rust 1.99.1, wgpu 30.0.1, GeForce RTX 4060입니다. 실행에는 DirectX 12 또는 Vulkan을 지원하는 그래픽 장치가 필요합니다.

```powershell
# Astra63\rustcraft에서 실행
cargo run --locked --release

# 콘솔 창 없는 실행 파일과 ZIP을 dist에 생성
.\build-windows.ps1

# 의존성이 이미 로컬에 있는 경우
.\build-windows.ps1 -Offline
```

배포 스크립트는 MSVC 런타임을 정적으로 링크하고 x64 GUI 실행 파일인지 검사한 뒤 플레이 안내서와 의존성 고지를 함께 압축합니다. 개발용 기본 빌드는 명령줄 출력과 오류 메시지를 표시합니다.

창이 뜨지 않으면 그래픽 드라이버를 확인하고 PowerShell에서 아래 명령으로 그래픽 백엔드 하나를 지정할 수 있습니다. 환경 변수는 현재 셸에만 적용됩니다.

```powershell
$env:WGPU_BACKEND = 'dx12'  # 또는 'vulkan'
.\dist\rustcraft.exe
```

화면이 끊길 때는 `F6`으로 3D 장면 해상도를 낮추세요. HUD와 메뉴는 원래 창 해상도로 유지됩니다.

## 테스트와 촬영

```powershell
cargo fmt --all -- --check
cargo clippy --locked --release --all-targets --all-features -- -D warnings
cargo test --locked --release -- --include-ignored
cargo build --release --locked
$app = '.\target\release\rustcraft.exe'
& $app --window-test scratch\window
& $app --playtest scratch\play
& $app --capture scratch\sunset --views start,cove,falls,reef --time 0.715 --seconds 8
& $app --capture scratch\weather --views cove,studio --rain 0.8 --wind 0.35
& $app --capture scratch\dusk --views grotto,night --held crystal --width 1920 --height 1080
& $app --capture scratch\timing --profile 90 --width 1920 --height 1080
```

- `--window-test`는 오디오와 마우스 잠금을 끈 독립된 숨김 창에서 조작, 메뉴, 세 차례 크기 변경과 세 가지 배율을 확인합니다. 지원하는 장치에서는 창에 전달할 버퍼를 읽어 렌더 결과와 비교합니다.
- `--playtest`는 임시 월드에서 창과 같은 입력 처리, 저장과 복구, 물길, 등대와 시각 효과를 확인합니다. 결과 폴더의 `probes.csv`는 PNG 두 장에서 지정한 영역의 차이를 기록합니다.
- `--capture`는 기본 시드 618을 새로 구성합니다. 게임 저장본에 접근하지 않습니다. 시각은 하루를 0~1로, 움직임은 초 단위로 지정합니다. 추가로 `--clarity`, `--clouds`, `--mist`, `--exposure`, `--fov`, `--scale`, `--english`를 지원합니다.
- `--storyboard scratch\stills`와 `--demo-board scratch\controls`는 풍경과 조작 시연의 주요 프레임을 PNG로 저장합니다. `--film scratch\film`은 49초짜리 풍경을, `--demo scratch\film`은 42초짜리 건축과 수영 시연을 1080p60으로 출력합니다. MP4를 다시 만들 때만 PATH의 FFmpeg와 libx264, AAC 인코더가 필요합니다.
- `--profile 90`은 GPU 타임스탬프를 지원하는 장치에서만 사용합니다. 서로 다른 여섯 장면과 세 배율을 조합하고 각 조합에서 준비 단계 18장 뒤 90장씩 측정합니다. `gpu.csv`에 각 렌더 단계의 중앙값과 전체 시간의 중앙값 및 95백분위를 밀리초로 저장합니다.
- 캡처 명령은 같은 파일명을 재사용합니다. 새 검증을 보관하려면 출력 폴더를 바꿔 주세요.

### 하루 연속 실행 재현

아래 두 실행에는 약 40분이 걸립니다. 15초 단위의 측정값은 `frames.csv`, 전체 프레임의 통계는 `total.csv`로 저장합니다. 이미지 이름 앞 숫자는 구간 시작 시각(초)이며, 각 구간에서 6초가 지난 직후 한 장씩 저장합니다.

```powershell
foreach ($backend in @('dx12','vulkan')) {
    $env:WGPU_BACKEND = $backend
    & $app --capture "scratch\$backend" --tour 1200 --fps 30 --width 1920 --height 1080
}
cargo run --locked --release --example compare_tours -- scratch\dx12 scratch\vulkan scratch\compare.csv
```

### 날씨와 수면을 오가는 반복 시험

`--weather-tour`는 15초마다 위치와 3D 해상도를 바꿉니다. 180초에 한 바퀴씩 여섯 번 돌면 각 카메라를 각 배율로 두 번씩 검사합니다. 구간 시작 6초 뒤 한 장을 촬영합니다. 짝수 바퀴의 등대, 폭포, 부두와 시작 지점은 복구 후 상태를 확인하기 위해 12초 뒤 촬영합니다. 카메라와 날씨, 물길의 상태, 밝기는 `captures.csv`에 기록합니다.

목표 주기를 초과한 프레임은 `slow.csv`에서 확인할 수 있습니다. 시뮬레이션, 렌더 명령 기록, 제출, 장치 완료 대기를 구분합니다. 마지막 항목은 운영체제의 대기 시간도 포함합니다. GPU만의 처리 시간을 보려면 `--profile`을 사용하세요.

```powershell
foreach ($backend in @('dx12','vulkan')) {
    $env:WGPU_BACKEND = $backend
    & $app --capture "scratch\weather-$backend" --weather-tour 1080 --fps 30
}
cargo run --locked --release --example compare_tours -- scratch\weather-dx12 scratch\weather-vulkan scratch\weather.csv
```

## 범위와 한계

한 플레이어가 256×256×96칸의 정해진 군도에서 무제한 재료로 건축하는 창작 모드입니다. 경계 밖 바다는 원경으로만 이어집니다. 물은 블록 단계별 높이와 흐름을 계산하며 파도, 포말과 수중 빛무늬는 시각 효과입니다. 비는 월드에 물 블록을 계속 추가하지 않습니다. 화면 밖의 물체는 고지대 웅덩이 반사에서 생략될 수 있습니다.

## 코드 길잡이

| 경로 | 역할 |
|---|---|
| [src/world](src/world/) · [src/art](src/art/) | 섬 생성, 명소, 블록과 아이콘의 픽셀 그림 |
| [src/game](src/game/) · [src/session.rs](src/session.rs) | 이동, 블록 선택, 물 전파, 편집 기록, 저장, 조작 |
| [src/mesh.rs](src/mesh.rs) · [src/lighting.rs](src/lighting.rs) · [src/weather.rs](src/weather.rs) | 청크 면 추출, 간접광 갱신과 비가 닿는 높이 |
| [src/render.rs](src/render.rs) · [shaders](shaders/) | 그림자, 반사, 굴절, 수중 광학, 산란과 색 조정 |
| [src/desktop.rs](src/desktop.rs) · [src/hud](src/hud/) · [src/audio](src/audio/) | Windows 창과 입력, 한국어와 영어, 스테레오 합성 |
| [src/scenario.rs](src/scenario.rs) · [src/capture.rs](src/capture.rs) · [src/film.rs](src/film.rs) | 게임 시나리오, 스크린샷, 장시간 시험, 영상 내보내기 |
