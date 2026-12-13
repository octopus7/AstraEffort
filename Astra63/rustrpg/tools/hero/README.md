# 플레이어 모델과 초상

## 엘프 궁수

[엘프 원본](../../assets/elf.blend)은 머리카락과 양쪽 옷자락, 활을 포함한 19개 부위로 이루어진다. [게임용 파일](../../assets/elf.mesh)은 정점 24,936개와 삼각형 35,270개를 담는다. 기사와 같은 관절 이름을 사용하며 `shield` 대신 `crescent`가 있다. 활의 로컬 원점은 왼손에 맞춘다. [양팔 자세](../../src/pose/archery.rs)는 관절 길이에 맞춰 계산하고 [빛줄기와 화살 궤적](../../src/effects/archery.rs)은 플레이 중에 그린다.

프로젝트 루트에서 아래 명령을 실행하면 [모델 스크립트](elf.py)에서 게임용 메시와 편집본을 순서대로 다시 만든다. 직접 수정한 모델이 있다면 별도 경로에 보관한다. 마지막 명령은 기존 편집본을 검사하여 `target/elf/edited.mesh`에 내보낸다.

```powershell
$blender = 'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe'
& 'C:\Program Files\Blender Foundation\Blender 5.2\5.2\python\bin\python.exe' tools/hero/elf.py
& $blender --background --factory-startup -t 4 --python-exit-code 1 -P tools/hero/inspect_model.py -- --elf --save --skip-render
& $blender --background --factory-startup -t 4 assets/elf.blend --python-exit-code 1 -P tools/hero/export_edited.py
```

## 두 캐릭터의 동작

[척추와 어깨](../../src/pose/spine.rs)는 메시의 기존 관절 중심을 사용한다. 게임에서 골반, 허리, 가슴, 목, 왼쪽과 오른쪽 어깨의 변환을 계산하고 [정점 셰이더](../../src/actors.wgsl)가 원래 정점 위치를 기준으로 부위별 가중치를 구한다. 메시의 키, 허리 높이, 어깨 너비를 바꿀 때는 `skin_pose`의 범위와 관절 중심을 같이 점검한다. 색상과 그림자에 같은 변형을 적용한다.

[동작 상태](../../src/game/motion.rs)는 이동 속도와 방향, 착지 충격과 바람을 반영한다. 머리카락과 옷자락은 뿌리와 끝을 감쇠 스프링으로 잇고, 치맛자락은 골반 기준으로 계산한 허벅지와 무릎 위치에 맞춰 밀어낸다. 천끼리의 충돌을 모두 계산하지는 않는다. [공격 자세](../../src/pose/combat.rs)는 기사와 궁수의 기존 공격 진행도에 따라 달라진다.

## 초상 새로 캡처하기

아래 명령은 두 캐릭터를 게임에서 직접 렌더링하고 384×384 PNG를 그대로 복사한다. 캐릭터 선택 화면 중앙에는 현재 캐릭터의 3D 모델이 실시간으로 그려진다. 하단 초상은 빌드에 포함한 캡처 파일을 사용한다.

```powershell
cargo run --release --locked -- --capture target/portraits portrait_knight portrait_elf
if ($LASTEXITCODE -eq 0) {
    Copy-Item -LiteralPath 'target/portraits/portrait_knight.png','target/portraits/portrait_elf.png' -Destination 'assets/portraits'
    cargo build --release --locked
}
```

## 소녀 기사 모델

[플레이어 삼면도](../../references/modeling/characters/hero-blue.png), [얼굴](../../references/modeling/characters/hero-head.png), [동작 시안](../../references/modeling/characters/hero-motion.png)을 기준으로 만든 3D 모델이다. [Blender 편집본](../../assets/hero.blend)의 19개 메시에는 관절 중심과 부모 관계가 설정돼 있다. 머리카락과 양쪽 옷자락은 각각 움직인다. 게임에서 눈꺼풀이 홍채를 덮어 자연스럽게 눈을 깜빡인다. 입 모양은 고정이다.

게임은 [hero.mesh](../../assets/hero.mesh)의 정점 색상과 부위별 회전 중심을 사용한다. 키는 머리카락을 포함해 약 1.514m이며, 총 28,642개 정점과 41,930개 삼각형으로 구성된다. 게임 좌표계에서 위는 +Y, 정면은 −Z, 캐릭터 오른쪽은 +X다. [pose.rs](../../src/pose.rs)가 관절과 표정을 애니메이션하고, [actors.wgsl](../../src/actors.wgsl)이 눈꺼풀, 머리카락, 리본, 옷자락을 변형한다.

### 재질 구분

`Color`의 RGB는 원래 색을, 알파 바이트는 부위 번호를 담는다. 알파를 수정하면 표정이나 바람 효과가 달라질 수 있다. 삼각형의 세 정점에는 같은 번호를 넣는다.

| 바이트 | 부위 |
| --- | --- |
| 0, 8 | 위아래 속눈썹 |
| 24, 32 | 홍채와 반짝임, 흰자 |
| 64, 96 | 피부, 머리카락 |
| 128, 160, 192 | 뒷자락, 치맛단, 리본 |
| 255 | 기본 의상과 장비 |

## Blender에서 수정하기

복사본을 열어 각 부위의 이름, 원점과 `Color` 색상 속성을 유지한 채 편집한다. 기본 자세에서 저장한 다음 `Astra63/rustrpg` 폴더의 PowerShell에서 아래 명령을 실행한다. 예시의 `assets\hero.blend` 부분에 편집한 복사본 경로를 넣는다.

```powershell
$blender = 'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe'
& $blender --background --factory-startup 'assets\hero.blend' --python-exit-code 1 -P tools/hero/export_edited.py
```

출력은 `target/hero/edited.mesh`에 생긴다. 게임에 적용할 때 이 파일을 `assets/hero.mesh`로 복사하고 다시 빌드한다.

## 원본 재생성 및 점검

첫 명령은 `assets/hero.mesh`를 재생성한다. 수작업 편집본을 유지하려면 이 명령을 건너뛴다. 두 번째 명령은 게임용 파일을 읽고 Blender에서 정면, 측면, 뒷면을 렌더링해 `target/hero/turnaround.png`로 저장한다. 마지막에 `-- --save`를 붙이면 `assets/hero.blend`도 덮어쓴다.

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.2\5.2\python\bin\python.exe' tools/hero/build.py
& $blender --background --factory-startup -t 4 --python-exit-code 1 -P tools/hero/inspect_model.py
```

빌더는 NumPy가 설치된 Python 3에서도 동작한다. Blender 5.2에서 기본 모델을 다시 내보내 정점 위치, 색상, 회전 중심을 원본과 대조했다. 치마와 허벅지는 독립된 메시이므로 보폭을 바꾸면 옷이 겹칠 수 있다. 달릴 때 허벅지 전방 각도를 0.60라디안, 치마 앞뒤 배율을 1.70으로 설정한 자세에서 겹침을 점검했다.
