# 초원 환경 모델

[environment.mesh](../../assets/environment.mesh)에 14종의 모델이 들어 있다. 빌드할 때 모델을 실행 파일에 포함하므로 변경 후에는 다시 빌드한다. Blender와 Python은 모델을 직접 확인하거나 다시 만들 때만 필요하다.

## 구성

| 모델 | 크기와 배치 |
|---|---|
| `tower` | 원형 석탑. 높이 15.2m, 바깥지름 5.3m |
| `wall` | 가로 8m, 높이 6.6m, 두께 1.6m. X축을 따라 이어 붙인다. |
| `gate` | 가로 16m, 높이 12m. 닫힌 문과 양쪽 탑은 한 모델이다. 계단이 뒤로 5.6m 나온다. |
| `tree1`, `tree2`, `tree3` | 둥근 나무 8.49m, 키 큰 나무 9.85m, 먼 배경용 나무 7.93m |
| `bush` | 높이 1.24m 관목 |
| `cliff1`, `cliff2` | 폭 약 20m, 높이 약 23m와 17m. 12~14m 간격으로 겹쳐 배치한다. |
| `rock1`, `rock2` | 높이 약 1m 바위와 폭 약 1.74m 돌무더기 |
| `yellow`, `white`, `orange` | 한 묶음에 꽃 3송이, 높이 26~28cm |

좌표는 미터 단위이며 +Y가 위, +Z가 정면이다. 원점은 지면에 둔다. 지형과의 틈을 가리기 위해 탑과 절벽의 밑부분은 원점 아래까지 연장된다. 색상은 sRGB 정점 색으로 저장한다. 얇은 잎과 꽃잎은 양면으로 표시한다.

## 모델 수정과 확인

- [Blender 편집본](../../assets/environment.blend)에는 원래 크기의 모델 14종이 한 장면에 들어 있다. 편집본을 다시 만들 때는 아래 Blender 명령의 `--preview`를 `--save-kit`으로 바꾼다. 이때 기존 편집본이 교체된다.
- Blender 5.2의 텍스트 편집기에서 [inspect_blender.py](inspect_blender.py) 파일을 열어 실행하면 새 장면 `Meadow Kit`에 원래 크기의 모델이 배치된다. `Material Preview`에서 정점 색상을 확인할 수 있다. Blender 장면을 수정해도 게임 파일은 바뀌지 않는다.
- 게임의 모델을 변경할 때는 [castle.py](castle.py), [flora.py](flora.py), [stone.py](stone.py)를 수정하고 프로젝트 폴더에서 [build.py](build.py)를 실행한다. Python 3.10 이상의 표준 라이브러리만 사용한다.
- 아래 두 번째 명령은 게임에 들어가는 파일을 Blender에 읽어 들여 [미리보기](../../target/environment/kit.png)를 생성한다. 한 화면에 모두 보이도록 항목별 표시 크기를 조정한 그림이다.

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.2\5.2\python\bin\python.exe' -B .\tools\environment\build.py
& 'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe' -b --factory-startup --python-exit-code 1 -P .\tools\environment\inspect_blender.py -- --preview
```
