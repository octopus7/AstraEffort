# Stocking Liquid

UE 5.9.0용 Windows C++ 프로젝트. 전시용 다리 모형에 씌운 스타킹을 마우스로 당기면서 물, 붉은 잉크, 점성 젤의 흐름을 비교한다.

## 실행

`StockingLiquid.uproject`를 UE 5.9에서 열고 `Studio` 레벨에서 **Play**를 누른다. 에디터의 마우스 입력이 잡히지 않으면 플레이 화면에 포커스를 둔다. 원본 영상이나 별도 외부 모델은 필요하지 않다.

첫 체험은 **Pearl gel**을 고르고 오른쪽 원단의 바깥쪽을 옆으로 적당히 당기는 것으로 시작한다. 드래그 중 **1**을 누르고 마우스를 놓으면 원단이 고정된다. **L**로 방울을 추가하고 **Space**를 누른 뒤 **1**로 바로 놓아 액체 실이 늘어나다 끊기는 모습을 본다. 작은 변형으로 반복하면 방울이 표면에 남는다.

| 조작 | 기능 |
| --- | --- |
| 왼쪽 클릭 | 선택한 액체 한 방울을 해당 위치에 놓기 |
| 왼쪽 드래그 | 원단을 잡아당기기. 큰 변형을 유지하면 늘어난 부위에 틈이 열린다. |
| 1 | 당기는 위치 고정 또는 해제 |
| 2 | 양쪽 원단의 찢김 복구 |
| 3 또는 Follow | 커서에 가장 가까운 방울 추적 또는 이전 시점으로 복귀 |
| L | 커서 또는 잡은 위치 바로 위에 방울 추가. 추적 중에는 다음 방울 선택 |
| 오른쪽 드래그 | 카메라 회전 |
| 마우스 휠 | 확대·축소. 당기는 도중에는 원단의 깊이 조절 |
| V | 위쪽과 아래쪽 시점 전환 |
| F 또는 Continuous drip | 위쪽에서 연속으로 떨어뜨리기 |
| Space | 0.2배속과 정상 속도 전환 |
| R | 방울, 흔적, 추적, 연속 공급 초기화. 고정과 찢김은 유지 |
| Water · Ruby ink · Pearl gel | 새로 추가할 액체 선택 |
| Onyx · Ivory | 원단 색 변경 |

## 구조와 범위

- `Content/Studio.umap`에 시작 액터와 카메라가 있다. 액터의 Details에서 원단 색, 연속 공급 시작 여부, 직접 놓는 방울 크기를 조정한다.
- `Source/StockingLiquid/Fabric.cpp`는 두 개의 원통형 48×88 격자에 탄성 복원과 XPBD 거리 제약을 적용한다. 표시용 메시를 다시 생성하므로 큰 정점 버퍼를 맵에 저장할 필요가 없다.
- `Drops.cpp`는 1/120초 간격으로 표면의 두 접선 방향에 속도를 투영한다. 같은 액체의 방울은 부피를 합친다. 겉감과 안쪽 면은 서로 다른 젖음 텍스처를 쓴다. 최대 128개까지 유지하며 초과 시 가장 오래된 방울을 제거한다.
- `StudioMesh.cpp`에서 방울과 실을 절차적 메시로 그린다. 젖은 자국은 원단 UV를 따라간다. 점성 젤의 실은 길이 또는 수명 한계에서 끊어진다.
- `Content/UI/GPT6/WBP_SurfaceControls_GPT6`의 Designer에서 UI를 편집할 수 있다. 버튼과 표시 항목의 이름은 `StockingStage.cpp`에서 조회한다.
- `Content/Materials`에 저장한 재질은 Custom 노드에 셰이더를 포함한다. `Tools/*.hlsl`은 재질 생성 시 사용한 소스다. 소스만 수정해도 저장된 재질이 자동 변경되지는 않는다.
- 이 버전은 원단의 기울기와 복원에 방울이 반응하는 실시간 근사 모델이다. 안쪽 모형의 자세는 고정돼 있고 잡기는 한 곳, 구멍은 각 원단당 한 곳이다. 찢김은 마스크와 남은 올로 표현한다. 개별 섬유의 물 흡수, 유체 무게에 의한 처짐, 실제 섬유 절단은 계산하지 않는다.

## 개발 및 검증

새 체크아웃에서 UE의 C++ 빌드 환경이 설치된 경우 프로젝트 폴더에서 다음 PowerShell 명령으로 에디터 모듈을 빌드하고 자동 검사를 실행할 수 있다. 엔진이 다른 위치에 있으면 첫 줄만 바꾼다.

```powershell
$engine = 'C:\Program Files\Epic Games\UE_5.9\Engine'
$project = (Resolve-Path -LiteralPath '.\StockingLiquid.uproject').Path
& "$engine\Build\BatchFiles\Build.bat" StockingLiquidEditor Win64 Development "-Project=$project" -WaitMutex
if ($LASTEXITCODE -ne 0) { throw 'Build failed' }
& "$engine\Binaries\Win64\UnrealEditor-Cmd.exe" $project /Game/Studio -game -StudioCheck -RenderOffscreen -windowed -ResX=1440 -ResY=810 -unattended -nosound -nop4 -NoScreenMessages -stdout
```

검사 모드는 엔진에 입력 이벤트를 넣고 지정된 화면 좌표를 사용한다. 버튼 바인딩과 시뮬레이션을 검사한 뒤 자동 종료한다. `Saved/Checks`에 Water, Pulled, Thread, Ink, Ivory, Macro 화면이 저장된다. 로그에서 `Studio verification failures=0`을 확인한다. 이 동작은 평소 플레이에서는 실행되지 않는다.

`Binaries`, `DerivedDataCache`, `Intermediate`, `Saved`는 Git에서 제외한다. 게임 타깃 빌드만으로 콘텐츠가 포함된 독립 배포본이 만들어지지는 않는다.
