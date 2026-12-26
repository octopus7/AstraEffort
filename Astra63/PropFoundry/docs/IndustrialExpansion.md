# PropFoundry 산업혁명 추가 소품

[전체 추가분 256종](http://127.0.0.1:4178/?source=Expansion) · [건물 부품 128종](http://127.0.0.1:4178/?source=Buildings) · [오픈월드 128종](http://127.0.0.1:4178/?source=OpenWorld)

기존 두 제안서의 번호에 I를 붙이면 실제 모델 코드가 됩니다. [건물 부품](BUILDING-128.md)은 I513~I640, [오픈월드](OPEN-WORLD-128.md)는 I641~I768입니다. 합쳐진 목록에서 F513과 I513처럼 숫자가 겹치므로 검색과 미리보기에는 접두사를 포함한 코드를 사용합니다. 예를 들어 프로젝트 루트에서 `node preview.mjs I513`을 실행합니다.

## 배치

미터 단위로 Y가 위, +Z가 정면입니다. [직선 띠기초](http://127.0.0.1:4178/?q=I513)는 X 방향 길이 4m, 깊이 0.6m, 높이 0.6m입니다. [바깥 모서리](http://127.0.0.1:4178/?q=I514)와 [안쪽 모서리](http://127.0.0.1:4178/?q=I515)는 원점에서 -X와 -Z로 각각 2m 이어집니다. 기초 상단과 4×4m 바닥판 I521~I524의 보행면을 모두 Y=0으로 놓습니다. 문틀, 창, 벽 부착물, 지붕은 각 model.js에 기록한 기준점을 사용합니다.

## 상태 전환

108종의 상세 화면에서 **상태 전환**을 누르면 같은 개체에 변화가 적용됩니다. **기본 상태로**를 누르면 원래 모습으로 돌아옵니다. [검표 구멍](http://127.0.0.1:4178/?q=I652), [밧줄 사다리](http://127.0.0.1:4178/?q=I674), [환기창](http://127.0.0.1:4178/?q=I553)을 예시로 볼 수 있습니다.

```js
import * as ticket from './CodeOnly/Transport/652-iw-transit-04/model.js';
const root = ticket.createProp();
ticket.setState(root, true);
ticket.setState(root, false);
```

상태 전환은 자바스크립트 원본과 쇼케이스에서 동작합니다. 로컬 GLB 변환은 기본 상태의 정적 메시를 내보냅니다. 별점과 GLB 기록은 두 상태가 하나의 소품 ID를 공유합니다.

## 재검사

아래 명령은 PropFoundry 루트에서 실행합니다. 새로 복제한 작업 공간에 PNG가 없으면 첫 명령의 `--fresh`를 생략합니다.

```sh
node tests/industrial-models.mjs --fresh
node tests/industrial-states.mjs
node tests/industrial-web.mjs local
node pack.mjs
node tests/industrial-web.mjs
```

첫 명령은 메시와 재질 수치 및 미리보기 기록을 대조합니다. 두 번째 명령은 상태 변경 전후의 렌더링을 비교하고 초기 상태 복귀를 확인합니다. 마지막 명령은 ZIP에서 신규 카드 256개를 모두 렌더링하고 대표 상호작용 16개를 검증합니다.
