# 초원 몬스터 모델

[고블린, 오거, 돌 거인을 함께 열기](../../assets/monsters.blend)

세 모델은 `references/modeling/characters/`의 삼면도를 보고 절차적으로 만들었다. 고블린의 귀와 콧등, 오거의 엄니와 허리 장식, 돌 거인의 암석과 눈은 모두 입체 형상이다. 바위는 여러 평면으로 깎은 다음 가장자리를 둥글게 처리했다. 색과 관절 주변의 부드러운 그림자는 정점에 저장된다.

| 게임 파일 | 높이 | 정점 | 삼각형 |
|---|---:|---:|---:|
| [goblin.mesh](../../assets/goblin.mesh) | 1.00 m | 4,635 | 8,806 |
| [ogre.mesh](../../assets/ogre.mesh) | 2.50 m | 9,960 | 19,174 |
| [golem.mesh](../../assets/golem.mesh) | 4.00 m | 10,430 | 20,572 |

## 좌표와 관절

게임 좌표계에서 Y는 위쪽, −Z는 정면, +X는 캐릭터의 오른쪽이다. 피벗과 정점은 모두 원점에서부터 미터로 기록된다. 각 모델은 14개 부위로 나뉜다.

- 몸통 아래에 머리와 양팔이 연결된다. 팔은 어깨, 팔꿈치, 손목 순서로 회전한다.
- 양다리는 캐릭터 원점 아래에 별도로 두고 골반, 무릎, 발목 순서로 잇는다.
- Blender 사본은 각 부위의 원점을 해당 관절에 배치한다. `Paint` 색상 속성이 외형을 결정한다. 사본을 편집해도 게임의 `.mesh` 파일은 자동으로 바뀌지 않는다.

각 부위는 고정된 형태로 움직인다. 팔꿈치나 무릎을 극단적으로 구부리면 부품이 일부 겹칠 수 있다.

## 다시 만들기

프로젝트 루트인 `Astra63/rustrpg`에서 PowerShell로 실행한다. 모델을 만들 때만 Python과 NumPy가 필요하다. 아래 경로는 검증에 쓴 Blender 5.2 설치 위치다.

```powershell
$blenderHome = 'C:\Program Files\Blender Foundation\Blender 5.2'
$python = Join-Path $blenderHome '5.2\python\bin\python.exe'
foreach ($name in 'goblin', 'ogre', 'golem') {
    & $python -B ".\tools\monsters\$name.py"
    & $python -B .\tools\monsters\preview.py $name
}
```

`preview.py`는 생성된 파일을 다시 읽어 인덱스 범위, 좌표 유효성, 법선 길이, 삼각형 방향을 확인하고 `target/monsters/`에 여러 방향의 미리보기를 쓴다.

Blender 사본을 다시 만들려면 다음 명령을 사용한다. 기존 Blender 사본의 수동 편집은 별도 파일에 보관한다. 마지막 `-- --preview`를 붙이면 Cycles로 같은 축척의 비교 이미지도 생성된다.

```powershell
& (Join-Path $blenderHome 'blender.exe') --background --factory-startup -t 4 --python-exit-code 1 --python .\tools\monsters\studio.py -- --preview
```
