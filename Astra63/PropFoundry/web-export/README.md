# 브라우저용 UV 베이크와 GLB 내보내기

이 폴더의 `index.js`, `worker.js`, `unwrap.js` 세 파일을 함께 복사한다. Three.js 0.180.0에서 확인했다. ESM 번들러 또는 import map으로 `three`와 `three/addons/`를 연결한다. 같은 출처의 HTTP(S) 서버에서 모듈 워커를 허용해야 한다. PropFoundry의 카탈로그, 로컬 서버, Rust, 이미지 생성 서비스와 독립적으로 쓸 수 있다.

```js
import {prepare} from './web-export/index.js';

const cancel = new AbortController();
const result = await prepare(modelRoot, {signal: cancel.signal});
const {atlas, uv, size, triangles} = result;
previewCanvas.width = previewCanvas.height = size;
previewCanvas.getContext('2d').drawImage(atlas, 0, 0);

downloadButton.onclick = async () => {
  const blob = await result.glb();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'prop.glb';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
};
```

- `modelRoot`에는 뷰어용 조명이나 바닥을 포함하지 않는 Three.js 소품을 전달한다. 부모의 화면용 배율을 제외하고 루트부터 보이는 메시의 변환을 적용한다. 준비 중 `cancel.abort()`를 호출하면 워커가 종료된다. 완료된 결과를 보관하면 미리보기 후 다운로드에 같은 UV와 픽셀을 사용한다. 소품이나 상태가 바뀌면 이전 결과를 해제하고 다시 준비한다.
- `atlas`는 기본색 캔버스다. `uv`는 삼각형 순서로 꼭짓점마다 두 값을 담은 Float32Array다. 왼쪽 위가 원점이며 각 좌표에 `size`를 곱하면 픽셀 좌표가 된다. [visitor.js](../visitor.js)에 선 표시, 확대, 다운로드와 취소 예가 있다.
- 워커 파일을 별도로 번들링했다면 `prepare(modelRoot, {workerURL: '/uv-worker.js'})`처럼 실제 URL을 넘긴다. [pack.mjs](../pack.mjs)에서 이 방식으로 처리한다. 직접 모듈을 제공하면 기본값은 `index.js` 옆의 `worker.js`다.
- UV만 필요하면 `unwrap.js`의 `unwrap(positions, materials)`를 사용한다. 입력은 인덱스를 풀고 면적 0인 면을 제거한 Float32 위치 배열과 삼각형별 Uint32 재질 ID다. 결과는 `{uv, size, charts}`다. 인접한 면을 투영하고 겹치는 면을 분리한다. 섬별로 패딩을 두고 2048 또는 4096 정사각형에 배치한다.
- 정적 메시, 정점 색, 기본색 및 발광 맵, 투명도, 재질의 금속성·거칠기 상수, 양면·뒷면과 선택적인 `_WINDWEIGHT`를 처리한다. 범프와 금속성·거칠기 맵의 표면별 변화, 커스텀 셰이더 및 자바스크립트 동작은 저장하지 않는다. 상태 전환 소품은 내보낸 순간의 모습으로 고정된다. 스킨 및 인스턴스 메시는 먼저 정적 메시로 변환해야 한다.
- 원본 텍스처는 읽을 수 있는 이미지, 캔버스, RGBA8 데이터 텍스처를 사용한다. 외부 이미지는 브라우저의 캔버스 읽기 권한이 필요하다. 4096 텍스처는 한 장의 원시 픽셀만 약 64 MiB이므로 한 번에 한 소품을 처리한다.
