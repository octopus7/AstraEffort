# WARFARE · B안 모델 라이브러리

[게임 실행](index.html) · [3D 뷰어](viewer.html) · [건물 21종](previews/buildings.png) · [유닛 21종](previews/units.png) · [검증 기록](public/models/validation.json)

## 사용법

WebGL 2 지원 브라우저로 파일을 직접 열 수 있습니다. 오른쪽 목록에서 건물과 유닛을 고르거나 기지 배치에서 모델을 클릭합니다. 드래그로 회전, 우클릭 드래그로 이동, 휠이나 두 손가락으로 확대합니다. R 키와 두 번 클릭으로 시점을 복원합니다. 기지 배치에서는 기본·확장·전초의 3개 세트를 고를 수 있습니다.

- 건물은 **건설 재생**을 누르면 기초판부터 펼쳐집니다. 슬라이더로 중간 형태를 확인하고 역재생 버튼으로 해체합니다. 기지 배치에서도 작동합니다.
- 유닛은 가동과 대기를 전환합니다. 모델별 조인트의 반복 동작을 보여 주며 실제 위치 이동은 게임이 담당합니다.
- 상단에서 5개 진영색 또는 직접 선택한 색을 적용합니다. **GLB**를 누르면 현재 색의 애니메이션 모델을 저장합니다. 기본 코발트 파일은 공용 버퍼를 정리한 [배포본](public/models/)입니다. 다른 색을 고르면 브라우저에서 별도 파일을 생성하며 버퍼 중복 제거를 생략해 용량이 달라질 수 있습니다.
- **시안 비교**는 원화와 실제 3D 모델을 나란히 보여 줍니다. 도감과 작전 화면의 초상화는 선택한 진영색을 따라갑니다. 원화의 색은 고정입니다.
- `npm run package`로 생성하는 `release/Warfare.html`은 도감을 포함합니다. 단일 파일에서는 기본색을 포함한 모든 GLB를 브라우저에서 생성하므로 용량이 [정적 배포본](public/models/)과 다를 수 있습니다.
- 초상화는 기본색에서 PNG를 사용합니다. 진영색을 변경하면 검정과 흰색 진영 머터리얼로 렌더한 두 결과를 담은 [아이콘 아틀라스](public/game/portrait-atlas.js)를 한 번 로드하고 선형 색 공간에서 지정된 부분을 다시 칠합니다.

## 게임 연동

1단위는 1m이며 Y가 위쪽, +Z가 정면입니다. 로컬 원점은 지면의 중심입니다. 개별 GLB의 루트에는 ID, 분류, 한글과 영어 이름, 진영 머터리얼 목록이 들어 있습니다. 동작은 강체 부품의 계층 구조에 기록했습니다.

| 클립 | 적용 범위 | 재생 |
| --- | --- | --- |
| Build | 건물 21종 | 6초를 건설 시간에 비례시켜 1회 재생하거나 역재생 |
| Active | 42종 | 가동·주행·이륙 등 6초 반복 |
| Idle | 13종 | 대기 중에도 움직이는 유닛의 6초 반복. 나머지는 정지 자세를 사용 |

진영 머터리얼을 공유할 범위마다 팔레트를 하나 만듭니다. 각 모델은 필요한 슬롯만 사용합니다. 주색은 `team`, 어두운 색은 `teamDark`이며 `teamLight`는 향후 사용을 위해 예약했습니다. 창문, 광석, 차체의 아이보리, 고무와 흰 줄무늬는 고정색입니다.

```js
import { createPalette, bindTeam, setTeamColor } from './src/materials.js'
import createHQ from './src/models/hq.js'
import { optimize } from './src/optimize.js'

const blue = createPalette()
const red = createPalette('#e63c49')
const headquarters = optimize(createHQ(blue), true)
scene.add(headquarters.root)
headquarters.update(elapsedSeconds, progressFromZeroToOne, 1)

// 이미 GLTFLoader로 불러온 모델의 복제본에만 다른 색을 적용할 때
const second = gltf.scene.clone(true)
bindTeam(second, red)
setTeamColor(red, '#08a889')
```

공용 팔레트를 해제하기 전에 해당 진영의 모든 인스턴스를 회수합니다. `optimize()` 반환 객체의 `dispose()`는 모델 전용 기하를 해제하고 공용 머터리얼은 유지합니다. 최적화 전 원본 계층을 내보내므로 다른 엔진에서 관절 이름과 키프레임을 다시 편집할 수 있습니다.

## 제작과 확인

작업 시작은 2026-12-16 02:18:59 KST입니다. 16개 에이전트 중 14개가 각 3종씩 모델링했고 2개가 GLB 출력과 렌더링 최적화를 맡았습니다. 추가 디자인은 메인 대화에서 내장 이미지 생성 도구로 제작했습니다. [원안 프롬프트](concepts/prompts.md)와 [추가 프롬프트](concepts/expansion-prompts.md)를 보관했습니다. 모델은 Three.js의 실제 지오메트리입니다. [tkragon의 게임 영상](https://www.youtube.com/watch?v=CdjO3XwPIxA&t=20s) 초반에 이동 차량이 넓은 기지로 전개되는 리듬을 참고했습니다. 게임에는 해당 영상이나 원작의 모델, 음원, 이미지를 넣지 않았습니다.

Node.js 22, Three.js r180, Chrome, Blender 5.0에서 확인했습니다. 42개 GLB는 합계 15,226,780바이트, 삼각형 445,257개, 클립 76개입니다. 30fps로 관절과 건설 역재생을 대조하고 다른 팔레트를 적용한 복제본이 원본에 영향을 주지 않는지 검사했습니다. Blender로 전체 파일을 임포트해 메시와 클립, 진영 머터리얼을 재확인했습니다. 모델 42종을 각 1개씩 합산한 완성 상태의 메시 제출 수는 4,418개에서 1,232개로 감소했습니다. 그림자 패스와 화면 밖 제외 처리 전의 CPU 집계입니다.

| 명령 | 결과 |
| --- | --- |
| `npm ci` | 개발 의존성 설치 |
| `npm run models` | 기본 GLB 일괄 출력 |
| `npm run plates` | Chrome으로 썸네일과 전체 목록 이미지 렌더링 |
| `npm run build` | 브라우저 번들 생성 |
| `npm run test:models` | 모델 재임포트, 최적화, 오프라인 브라우저 테스트 |
| `npm run portraits` | 진영색 초상화 아틀라스 생성 |
| `node tools/game/portrait-atlas.mjs --verify` | 진영색 3종을 42개 모델의 직접 렌더와 비교 |
| `npm run audit` | Blender 검증과 SHA-256 보고서 갱신. 필요 시 BLENDER_BIN 지정 |
| `npm run reel` | Chrome과 FFmpeg로 18초, 24fps, 1280×800, 무음 MP4 생성 |

뷰어 자체는 별도 설치나 서버 없이 작동합니다. 동작 테스트는 데스크톱 Chrome과 모바일 크기로 조정한 Chrome에서 진행했습니다. 실기기 성능과 렌더링은 기종에 따라 달라집니다.

