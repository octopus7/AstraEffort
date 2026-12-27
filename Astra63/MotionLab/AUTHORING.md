# MotionLab 모션 작성 가이드

## 생성 모델 기록

모델의 표시 이름은 `src/generators.ts`의 `generatorModels` 한 곳에서 관리합니다. 현재 `ast63`은 `Astra 6.3`을 가리킵니다. 표시 이름을 바꿔도 이미 사용한 키는 다른 모델에 재사용하지 마세요.

[src/sets.ts](src/sets.ts)에서 원본 묶음을 등록할 때 `fromModel(모델키, 동작목록)`으로 각 모션에 `modelKey`를 붙입니다. 외부 모델은 먼저 표에 새 키를 추가하고, 모델별로 등록한 배열을 합쳐 같은 분류에 넣습니다. 출처를 알 수 없는 원본에는 키를 임의로 지정하지 않습니다. 정식 도감에 추가할 때는 출처를 확인해야 합니다.

도감의 이름, 코드, 검색어는 그대로 유지됩니다. 내보낸 `motions.csv`의 마지막 열과 `motions.json`의 `clips[].modelKey`에 같은 키가 들어가며, JSON의 `generatorModels`가 표시 이름을 제공합니다. 개별 GLB와 묶음 GLB는 `animations[].extras.modelKey`와 `scenes[scene].extras.generatorModels`에 이를 기록합니다.

## 새 동작 만들기

기존 분류에 동작을 추가하려면 `src/motions` 또는 `src/modern` 아래에서 적절한 모듈을 선택하고 기본 내보내기 배열에 `Motion`을 추가합니다. `src/types.ts`가 공통 규격입니다. `src/sets.ts`는 표시 이름·색·검색어·대분류를, `src/icons.ts`는 아이콘을 지정합니다.

아래 예시는 제자리에서 가볍게 목례합니다. 판타지의 `social` 분류 안에 추가할 수 있습니다.

```ts
import { track } from '../pose'
import type { Motion } from '../types'

const nod: Motion = {
  id: 'quiet-nod',
  title: '조용한 목례',
  en: 'Quiet Nod',
  group: 'social',
  duration: 1.3,
  loop: false,
  weapon: 'none',
  markers: [
    { at: 0, label: '대기' },
    { at: .44, label: '목례' },
    { at: .86, label: '복귀' },
  ],
  sample: track([
    [0, {
      move: [0, -.035, 0],
      ankleL: [.15, .08, .045], ankleR: [-.15, .08, -.045],
      upperArmL: [3, 0, 12], upperArmR: [3, 0, -12],
      forearmL: [-13, 0, 0], forearmR: [-13, 0, 0],
      chest: [0, 0, 0], neck: [0, 0, 0],
    }],
    [.44, { chest: [8, 0, 0], neck: [17, 0, 0] }],
    [.58, { chest: [8, 0, 0], neck: [17, 0, 0] }],
    [.86, { chest: [0, 0, 0], neck: [0, 0, 0] }],
  ]),
}
```

- `id`는 중복되지 않는 영문 소문자와 숫자, 하이픈 조합입니다. 즐겨찾기와 GLB 애니메이션 이름에 쓰입니다.
- 카드 번호는 테마별 분류 순서와 배열 순서로 부여합니다. 기존 버전의 번호를 유지하려면 기존 분류 중간에 넣기 전에 번호 변동을 확인하세요. 통합 시에는 고유 ID를 우선 사용하세요.
- `duration`은 초 단위입니다. `sample(t)`, `markers[].at`, `cues[].at/end`, `shots[].start/release/end`는 정규화된 0부터 1까지의 값입니다.
- 임의 시점으로 이동할 수 있도록 같은 `t`에 같은 자세를 반환합니다. 반복 모션의 첫 프레임과 마지막 프레임은 관절 행렬이 일치해야 합니다. 회전 동작에는 360도 이상을 누적해서 넣을 수 있습니다.

## 좌표와 관절

`src/rig.ts`의 19관절 리그를 사용합니다. 미터 단위, 위쪽 +Y, 캐릭터 정면 +Z, 캐릭터의 오른쪽은 -X입니다. 각도는 [X, Y, Z]도이며 회전 순서는 YXZ입니다. 양팔과 다리는 기본 자세에서 아래를 향합니다. 음의 X가 팔다리를 앞으로 움직이고 양의 X가 상체를 앞으로 기울입니다.

- `move`는 기본 골반 위치 [0, 0.96, 0]에서의 월드 변위입니다.
- `ankleL/R`을 지정하면 해당 다리에 두 마디 IK가 적용됩니다. 발목 목표는 절대 월드 좌표이고 이때 `footL/R`의 회전도 월드 기준입니다. `poleL/R`로 무릎 방향을 조절합니다. 다리 한쪽의 최대 도달 거리는 0.88m입니다.
- `gripL/R`은 손목보다 0.075m 아래의 장비 피벗입니다. 기본 무기 방향은 +Z입니다. 무기별 도달 거리는 `src/loadout.ts`의 `reach`를 사용합니다.
- `track`은 각 채널의 키를 별도로 보간합니다. 첫 키 이전과 마지막 키 이후에는 가장 가까운 값을 유지합니다. 연속된 같은 값을 주면 접지나 멈춤 구간을 만들 수 있습니다.

## 두 인물과 공유 소품

- 두 인물이 나오는 동작은 한 `Motion`에 두 샘플러를 둡니다. `sample(t)`가 먼저 주인공을 계산하고 `partner.sample(t, lead)`가 같은 시점의 상대를 계산합니다. 두 리그의 원점과 미터 단위는 동일합니다. 상대의 관절은 내보낼 때 `partner_`로 시작합니다.
- `src/modern/drag.ts`는 먼저 잡고 있는 손 두 곳을 구하고 그 아래에 어깨끈을 맞춥니다. `src/modern/teamwork.ts`는 함께 쓰는 목표 위치를 계산한 뒤 각 인물의 흉부 좌표계로 바꿔 팔을 풉니다. 상대역이 필요할 때마다 이전 프레임 없이 재현할 수 있어야 합니다.
- W032는 `partner.compression(t)`를 조끼 셰이프 키와 손 위치에 함께 적용합니다. W068은 `partner.radio(t)`로 하나의 `FieldRadio` 노드를 월드 좌표에서 이동합니다. 물건을 받는 동안 양손이 닿는 짧은 구간을 두고 손을 놓습니다.
- 각 리그의 루트 상위에는 항등 변환을 둡니다. Blender가 두 골격을 서로 다른 Armature로 가져오도록 `RangerRig`, `PartnerRig` 이름을 유지합니다. 스킨 메시는 장면 바로 아래에 둡니다.
- 분류를 추가할 때는 `src/modern/index.ts`, `src/loadout.ts`, `src/sets.ts`, `src/icons.ts`, `src/catalog.ts`를 함께 확인합니다. 새 장비의 범위는 `src/framing.ts`에 반영하고 궤적 끝점과 장비 끝점을 대조합니다.

## 여러 테마에서 쓰는 모션

기존 동작과 자세, 타이밍, 소품 접촉이 같다면 `src/shared.ts`에서 해당 ID의 사용 테마를 추가합니다. 동작은 원본 분류에 한 번만 두고 카드 번호와 생성 모델 키를 유지하세요. 같은 ID를 두 번 등록하면 빌드에서 오류가 발생합니다.

`themeTotals`는 공용으로 옮긴 동작을 한 번만 셉니다. `totals`는 제작 당시의 테마별 수량입니다. `displayEntry`는 공용 카드의 기본 외형을 회색 마네킹으로 바꾸고, 원본 보기를 선택하면 원래 인물을 돌려줍니다. 소품과 상대역은 두 외형에 모두 연결해야 합니다.

애니메이션 ZIP의 `motions.json`에는 표시 테마 `theme`, 제작 테마 `sourceTheme`, 공용 분류 `sharedKind`와 사용 테마 목록 `sharedWith`가 기록됩니다. `npm.cmd run check:shared`로 표시 수량, 외형 전환, 두 인물의 GLB 저장을 검사하세요.

## 화면과 내보내기

`src/framing.ts`는 각 모션의 49개 시점에서 모든 인물과 장비의 범위를 측정합니다. 기본 구도는 `yaw`, `pitch`, `focus`, `height`로 조정합니다. 화면의 궤적·뼈대·시각 효과는 재생용 오버레이입니다. `src/world.ts`와 `src/export.ts`는 같은 장비 선택 함수와 자세 샘플러를 사용합니다.

`src/export.ts`는 골반 변위와 모든 관절의 회전을 기록합니다. 사원수 부호를 연속적으로 유지하고, 빠른 구간에는 중간 키를 더합니다. 활은 별도 노드로 활대, 시위, 화살을 움직입니다. `scripts/animations.ts`는 같은 의상과 장비를 공유하는 동작끼리 묶습니다.

변경 후 `npm.cmd test`와 `npm.cmd run release`를 실행합니다. 웹과 GLB를 함께 전달할 때는 `npm.cmd run animations`도 다시 실행하세요. 웹 ZIP의 폰트·라이브러리 라이선스는 `licenses.txt`에 포함됩니다.
