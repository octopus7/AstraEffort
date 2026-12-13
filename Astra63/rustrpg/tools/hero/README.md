# 소녀 기사 모델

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
