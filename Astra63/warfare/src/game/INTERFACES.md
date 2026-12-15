# 코발트 전선 게임 구조

브라우저 진입점은 [main.js](main.js)입니다. [빌드 스크립트](../../tools/build.mjs)가 ES 모듈을 묶어 `public/game.js`와 `public/viewer.js`를 갱신합니다. 로컬 파일 실행을 지원하므로 게임 중 원격 데이터나 별도 서버를 요구하지 않습니다.

## 진행과 상태

| 모듈 | 역할 |
| --- | --- |
| [rules.js](rules.js) | 작전 설명, 시설과 유닛의 수치, 초기 개방 단계, 생산 조건, 연구 순서 |
| [maps.js](maps.js) | 지역별 지형, 시작 지점, 추천 부지, 광맥, 중계기, 보급품, 진입 지점 |
| [base.js](base.js) | 건설 검사, 회전, 자원과 전력, 인구, 생산 대기열, 연구 |
| [orders.js](orders.js) | 유닛별 명령과 예약, 채집과 운송, 승하차, 지원 행동 |
| [navigation.js](navigation.js) | 정적 장애물, 이동 경로, 대형과 이웃 유닛 분리 |
| [sim.js](sim.js) | 고정 시간 진행, 시야, 작전별 목표와 접근 시점, 거점 확보, 추가 훈련 |
| [session.js](session.js) | 화면 입력과 시뮬레이션의 연결, 시간 누적, 선택과 그룹, 이벤트 전달 |
| [main.js](main.js) | 화면 전환, 환경 설정, 작전 시작과 종료, 백그라운드 전환 처리 |

`Simulation`은 DOM과 렌더러 없이 실행할 수 있습니다. 다음 코드는 프로젝트 디렉터리의 Node ES 모듈에서 첫 광석 운송까지 확인하는 예입니다.

```js
import { Simulation } from './src/game/sim.js'

const sim = new Simulation(1)
const { x, z } = sim.map.suggested
const result = sim.place(sim.mission.facility, x, z)
if (!result.ok) throw Error(result.reason)
while (sim.time < 45 && !sim.deliveries) sim.tick()
if (!sim.deliveries) throw Error('광석 운송 지연')
const next = new Simulation(1, sim.snapshot())
console.log(next.objectives())
```

- 시간은 초 단위이며 `DT = 1/20`입니다. 세션이 실제 경과 시간과 배속을 반영해 고정 간격만큼 진행합니다. 렌더러는 인접한 두 상태 사이의 위치와 방향을 보간합니다.
- `sim.order(ids, mode, x, z, targetId, append)`에서 마지막 인수를 true로 주면 유닛마다 현재 명령 뒤에 최대 12개를 예약합니다. 정지와 위치 사수는 남은 예약을 취소합니다.
- 건물은 `canPlace`와 `place`에 동일한 회전 횟수를 넘깁니다. 90°마다 점유 폭과 깊이가 교환되며 출입 방향도 같이 회전합니다. 추천 위치가 막혀 있으면 `nearbySite`가 가까운 후보를 찾습니다. 사용자가 직접 가리킨 잘못된 위치는 붉게 표시합니다.
- `sim.phase`는 작전 번호에 거점 확보 여부를 더한 값입니다. 1~3작전을 마친 기지에는 다음 작전의 시설이 즉시 열립니다. 4작전을 마치면 단계 5가 되어 `research` 목록의 시설을 순서대로 엽니다. `won`인 상태에서도 시간과 생산이 계속 흐릅니다.

## 좌표와 지형

오른손 좌표계에서 +Y가 위쪽, +Z가 정면입니다. 평면은 XZ이며 기본 지면은 y=0, 1단위는 1m입니다. 회전각은 라디안이며 yaw=0에서 +Z를 향합니다. `CameraRig.project()`와 `ground()`는 뷰포트 왼쪽 위 기준의 CSS 픽셀을 사용합니다.

`createMap(id)`는 매번 독립된 맵을 반환합니다. `tiles`와 `fog`는 `floor(z) * w + floor(x)`로 접근합니다. 0·1·2는 지면·도로·모래로 건설과 이동이 가능하고, 3·4·5는 물·절벽·수풀입니다. 6은 이동만 가능한 교량입니다. 시야는 미탐색 0, 이미 본 구역 1, 현재 보이는 구역 2입니다. 개체 ID는 양수, 광맥과 목표 지점 ID는 음수입니다.

## 화면과 리소스

[world.js](world.js)가 Three.js 장면과 카메라를 소유합니다. 지형, 식생, 오브젝트, 부대, 효과, 시야, 배치 미리보기와 시설 범위를 각각 갱신합니다. 지역을 바꿀 때는 해당 모듈의 `dispose()`로 전용 리소스를 해제합니다. 공용 팔레트는 연결된 모델을 모두 회수한 뒤 해제합니다.

- [fleet.js](fleet.js)와 [optimize.js](../optimize.js)는 동적 관절을 보존하면서 반복 메시와 고정 부품의 그리기 호출을 줄입니다. 모델 ID와 진영색 규칙은 [모델 문서](../../MODELS.md)에 있습니다.
- [hud.js](hud.js)와 [plans.js](plans.js)가 조작판과 설계도를 그립니다. [overlay.js](overlay.js)와 [minimap.js](minimap.js)는 체력, 목표, 이동 경로와 미니맵을 표시합니다. [coverage.js](coverage.js)는 선택한 시설과 배치 중인 시설의 적용 범위를 지면에 그립니다.
- [photo.js](photo.js)는 게임 시간을 멈추고 별도의 카메라로 장면을 탐색합니다. 복귀하면 기존 전술 카메라를 다시 사용합니다.
- [audio.js](audio.js)가 Web Audio를 제어합니다. [music.js](music.js)와 [sounds.js](sounds.js)에서 지역별 음악과 효과음을 합성합니다.

## 저장과 배포

[profile.js](profile.js)는 지역별 저장 4개, 구름 해협 방어 재시도 지점, 완료 목록, 진영색과 환경 설정을 관리합니다. [validate-save.js](validate-save.js)가 저장 상태를 검사합니다. [archive.js](archive.js)의 `warfare.cobalt.save/1` 파일은 진행 상황과 재시도 지점을 담습니다. 불러올 때 전체 내용을 검증하고 덮어쓸 지역을 표시한 뒤 사용자가 확인한 지역만 교체합니다. 저장된 경로 탐색용 임시 캐시는 복원할 필요가 없습니다.

[package.mjs](../../tools/game/package.mjs)는 게임과 도감의 실행에 필요한 파일만 모읍니다. 단일 HTML에는 정적 리소스를 내장하고 GLB는 브라우저에서 생성합니다. ZIP에는 기본색 GLB 42개도 들어갑니다. 실행 및 검증 명령은 [프로젝트 안내](../../README.md)를 참고하세요.

