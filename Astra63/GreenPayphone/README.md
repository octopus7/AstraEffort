# 녹색 버튼식 공중전화 · 관리번호 82-0417

[Blender 원본](GreenPayphone.blend)에서 스페이스바를 누르면 4초 동안 점검문이 열립니다. 1프레임에서 정면을, 96프레임에서 뒷면 배선과 내부 기구를 살펴볼 수 있습니다. Blender 4.5 LTS와 Cycles로 제작했습니다.

[디자인 원화](References/GreenPayphone_Concept.png) · [외관](Renders/GreenPayphone_Exterior.png) · [개방 상태](Renders/GreenPayphone_Service.png) · [내부 확대](Renders/GreenPayphone_Mechanism.png) · [개폐 영상](Renders/GreenPayphone_RoofAndDoorOpening_4s.mp4)

## 모델과 움직임

본체는 가로 38.4cm, 높이 50.2cm로 잡았습니다. 지붕, 거치대, 수화기와 케이블은 이 치수에서 제외했습니다. 벽체와 조명, 카메라는 전화기와 별도 컬렉션에 있습니다.

| 프레임 | 움직임 |
| --- | --- |
| 1–4 | 닫힌 상태를 유지합니다. |
| 4–28 | 지붕이 뒤쪽 경첩을 중심으로 34° 올라갑니다. |
| 28–89 | 지붕이 멈추고 왼쪽 경첩을 중심으로 앞문이 149° 열립니다. |
| 89–96 | 내부가 보이는 상태로 멈춥니다. |

수화기와 금속 케이블의 양 끝이 모두 앞문에 고정되어 함께 움직입니다. 배선은 문과 본체가 만나는 경첩 축에서 연결됩니다. 동전 선별기와 수납함, 전자석과 벨, 기판, 키 접점, 결선도는 외관에 맞춰 설계한 시각적 재구성입니다. 애니메이션은 두 경첩에 적용했습니다.

## 텍스처 편집

원화와 생성 이미지 5장, 외장 베이크 1장을 모두 블렌드 파일에 넣었습니다. 원본 PNG는 [Textures](Textures)와 [References](References)에도 있습니다.

| UV 또는 이미지 | 쓰임 |
| --- | --- |
| `Film` | 생성 이미지와 표면의 위치를 맞춘 투영 좌표입니다. 표지판, 숫자와 도장 벗겨짐의 위치를 조정할 수 있습니다. |
| `Paint 4096` | [4096×4096 외장 텍스처](Textures/GreenPayphone_ExteriorProjection.png)에 각 인쇄면을 구워 넣었습니다. 외장 재질에서 믹스 노드 값을 0으로 바꾸면 원본 투영을, 1로 바꾸면 베이크한 색을 사용합니다. |
| `Stock` | [소재 시트](Textures/Stock.png)에서 녹색 법랑과 니켈, 베이클라이트, 황동을 나눠 사용합니다. 색과 거칠기, 요철을 같은 위치에서 읽습니다. |
| [Body](Textures/Body.png) | 앞면 부품을 없애고 빗물 자국과 녹이 이어지도록 만든 도장 이미지입니다. |
| [PCB](Textures/PCB.png) · [Manual](Textures/Manual.png) | 실장 부품 아래의 인쇄회로와 문 안쪽의 종이 결선도에 사용합니다. |
| [Stone](Textures/Stone.png) | 배경 석회암입니다. |

## 다시 렌더링하기

기본 카메라는 04입니다. 카메라 01과 03은 세로 4대5, 02와 04는 정사각형입니다. 정지화상은 각각 01로 1프레임, 02와 03으로 96프레임을 렌더링했습니다.

아래 명령은 이 폴더에서 PowerShell로 실행합니다. 첫 명령은 저장된 파일을 열어 96프레임의 카메라와 본체 고정 여부, 화면 범위, 지붕과 앞문 및 본체 외판 사이의 교차를 검사합니다.

```powershell
$blender = 'C:/Program Files/Blender Foundation/Blender 4.5/blender.exe'
& $blender -b GreenPayphone.blend -t 8 --python-exit-code 1 --python Source/motion.py
```

영상용 PNG를 다시 만들 때는 명령 뒤에 `-- --render`를 추가합니다. `Renders/.frames`에 이미 있는 프레임은 건너뛰므로, 동작을 바꿨다면 기존 프레임을 다른 폴더에 옮긴 후 실행합니다. 다음 명령으로 FFmpeg에서 24fps 영상을 만듭니다.

```powershell
ffmpeg -framerate 24 -start_number 1 -i "Renders/.frames/frame_%04d.png" -frames:v 96 -vf "scale=out_color_matrix=bt709,format=yuv420p" -c:v libx264 -crf 15 -preset slow -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart "Renders/GreenPayphone_RoofAndDoorOpening_4s.mp4"
```

모델 자체를 다시 생성할 때는 아래 명령으로 원화와 다섯 소재 이미지부터 조립합니다. 이 과정에서 기존 블렌드 파일, 외장 베이크와 정지화상 3장을 덮어씁니다. 한글 표기에 Windows의 맑은 고딕 굵게를 사용합니다.

```powershell
& $blender -b --factory-startup -t 8 --python-exit-code 1 --python Source/build_payphone.py
```
