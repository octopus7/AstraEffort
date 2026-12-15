# B안 모델 제작 규칙

각 모델은 `src/models/ID.js`에서 내보냅니다. ID와 한글·영문 이름, 원화 위치는 [카탈로그](src/catalog.js)에서 관리합니다. 추가 항목은 메인 대화에서 시안을 먼저 정하고 [B안 코발트](concepts/B-cobalt.avif)와 같은 비율, 형태, 색 분할을 유지합니다.

```js
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
// Optional geometry helpers
import { group, box, cylinder, sphere, beam, torus } from '../kit.js';
export default function create(m) {
  const root = new T.Group();
  // ... use shared material objects m.team etc on all meshes.
  function update(t, build=1, motion=1) { /* deterministic, absolute seconds t. */ }
  update(0,1,1);
  return {root, update};
}
```
## 형태와 움직임

- +Y가 위쪽, +Z가 정면인 오른손 좌표계를 씁니다. 원점은 지면 중앙이며 아래쪽 접지점은 y=0입니다. 게임의 기본 시점은 (+X, +Y, +Z)입니다.
- 넓은 아이보리 외장, 짙은 남색 하부, 황금빛 유리, 코발트 패널과 평행한 흰 줄 두 개로 구성합니다. 작은 화면에서도 구분되는 실루엣을 우선하고 주요 모서리만 둥글게 깎습니다.
- glTF로 옮길 수 있는 Mesh와 Group을 사용하고 관절 이름을 붙입니다. 공용 머터리얼을 참조하며 색 변경은 팔레트가 담당합니다. 투명 효과나 셰이더에 형태를 의존하지 않습니다.
- `update(t, build, motion)`은 같은 입력에서 항상 같은 자세를 만들어야 합니다. 건물의 `build`는 바닥판 0부터 완성 1까지입니다. 기둥 상승, 벽 전개, 지붕과 장치 조립을 시간차를 두고 움직입니다. 순서를 거꾸로 돌려도 같은 동작을 따라야 합니다.
- 유닛의 `build`는 1입니다. `t`는 절대 시간이며 초 단위입니다. `motion`은 대기 0에서 가동 1 사이이고, GLB 동작은 6초 주기로 연결합니다. 월드 이동은 게임이 담당합니다.

## 공용 머터리얼과 도형

`MeshStandardMaterial`에 쓰는 키는 다음과 같습니다.

team (#2354de), teamDark (#173799), teamLight (#5387ff), ivory (#fff1d8), white (#fffdf4), sand (#ccbaa1), navy (#323549), dark (#1d2131), rubber (#242636), steel (#747c90), gold (#ffb317), glass (#ffbf17 with slight glow), amber (#d36a08), light (#fff2ac glowing), red (#fa5338), ore (#ffbb0d), oreLight (#ffe14a), oreDark (#ed8706).

[기본 도형 함수](src/kit.js)는 부모에 추가된 오브젝트를 반환합니다. 회전은 라디안 단위이며 원기둥은 +Y, 토러스는 +Z를 축으로 합니다.

```js
group(parent, name, x=0,y=0,z=0)
box(parent, material, width,height,depth, x=0,y=0,z=0, bevel=0, name='')
cylinder(parent, material, radiusTop,radiusBottom,height, x=0,y=0,z=0, sides=12, name='')
sphere(parent, material, rx,ry,rz, x=0,y=0,z=0, sides=12, name='')
beam(parent, material, [x1,y1,z1], [x2,y2,z2], radius, sides=8, name='')
torus(parent, material, radius,tube, x=0,y=0,z=0, segments=24, name='')
```
