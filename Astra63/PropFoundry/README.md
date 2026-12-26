# PropFoundry

[로컬 평가 화면](http://127.0.0.1:4178/)에서 판타지 640종, 산업혁명 768종, 현대 전장 64종을 함께 관리한다. [현대 전장](http://127.0.0.1:4178/?theme=Modern) · [신규 식생 128종](http://127.0.0.1:4178/?source=Flora) · [판타지 전용](http://127.0.0.1:4178/?theme=Fantasy&shared=0) · [산업혁명 전용](http://127.0.0.1:4178/?theme=Industrial&shared=0) · [공용](http://127.0.0.1:4178/?theme=Shared)

## 시작하기

로컬과 쇼케이스는 브라우저의 선호 언어 중 처음 지원하는 언어를 사용한다. 한국어, 영어, 일본어 중 일치하는 언어가 없으면 영어로 표시한다. 출처 옆에서 직접 선택하면 이 브라우저에 저장한다. 자동으로 되돌릴 수 있고, 주소에 `?lang=ko`, `?lang=en`, `?lang=ja`를 붙여 언어를 지정할 수도 있다. 세 언어의 소품명과 분류로 검색할 수 있다. 원본 ID와 평가 기록은 모든 언어가 공유한다.

Windows에서 [Start-PropFoundry.cmd](Start-PropFoundry.cmd)를 실행한다. 명령줄에서는 이 폴더에서 `npm ci` 후 `npm start`를 실행한다. Node.js 22 이상, npm과 WebGL 2를 지원하는 브라우저가 필요하다. 예전 산업혁명 주소인 4189번 포트는 4178번의 산업혁명 원본 목록으로 연결된다.

- **테마**는 소품을 사용할 수 있는 배경이다. 판타지와 산업혁명은 기본적으로 공용 소품도 함께 표시한다. 현대 전장은 처음에 M001~M064만 표시한다. 공용 포함을 켜면 공용 소품도 볼 수 있다.
- **출처**는 처음 제작한 프로젝트나 제작 회차다. 예를 들어 바오밥나무 F513은 판타지 원본이면서 여러 테마에서 쓸 수 있는 공용 식생이다.
- **대분류**를 누르거나 이름, 코드, 영문 ID, 세부 분류로 검색한다. 필터와 검색어는 주소에 남는다. [마을 우물](http://127.0.0.1:4178/?q=우물) · [성벽](http://127.0.0.1:4178/?q=성벽) · [식생 전체](http://127.0.0.1:4178/?group=Vegetation)
- 제작 중인 모델은 이름과 회전 표시가 뜬다. 준비된 카드는 화면에 들어올 때 공용 WebGL 렌더러가 그린다. 카드 선택 후 드래그로 회전하고 휠로 확대한다. 좌우 방향키로 이동하고 Esc로 닫는다.
- 별을 클릭해 1–5점을 매긴다. 같은 별을 다시 누르면 평가가 해제된다. `.local/ratings.json`에 ID별로 저장되며 평가 내보내기로 JSON을 받을 수 있다.

## 아스트라 6.3 자체 평가

로컬과 [공개 쇼케이스](https://propfoundry.pages.dev/)의 기본 정렬은 자체 평가 점수가 높은 순이다. 점수는 소품을 열면 상세 화면에만 보인다. 동점이면 기존 추천 순서를 따른다. 개인 별점과 방문자 좋아요는 점수에 반영하지 않는다.

앞뒤 렌더를 보고 형태와 식별성 35점, 디테일과 재질 25점, 화면 구성과 마감 20점을 부여했다. 이 80점은 시각적 판단을 담은 값이다. 나머지 20점은 양면 렌더와 정상적인 모델 기록에 10점, 삼각형 수와 메시 수에 각각 최대 5점이다. 삼각형 수가 30,000·45,000·60,000·75,000·100,000개를 넘을 때마다 1점씩, 메시 수가 100·200·350·500·800개를 넘을 때마다 1점씩 뺀다. 실제 게임에서의 프레임 속도는 별도 측정이 필요하다. [order.js](order.js)에 코드별 네 항목의 점수가 있다.

## 현대 전장

[64종 전체](https://propfoundry.pages.dev/?theme=Modern&lang=ko) · [주력전차](https://propfoundry.pages.dev/?q=M001&lang=ko) · [회전 레이더](https://propfoundry.pages.dev/?q=M033&lang=ko) · [추락한 헬리콥터](https://propfoundry.pages.dev/?q=M058&lang=ko)

차량·항공기, 화기·개인 장비, 방어시설, 기지, 통신·전자 장비, 보급·정비, 시가지, 전투 잔해가 각각 8종씩 있다. 39종에서 **상태 전환**을 사용할 수 있다. 공개판에서 GLB를 내려받으면 선택한 상태의 정적 모델이 저장된다. 모델 코드로 미리보기를 갱신하려면 `node preview.mjs M001`과 같이 실행한다.

## 원본과 변환본

[catalog.json](catalog.json)이 현재 작업 목록이다. `code`는 표시 코드, `id`는 원본의 고유 ID, `folder`는 영문 대분류, `category`는 한글 대분류다. 폴더를 테마별로 복제하지 않는다. 새 소품을 등록할 때 기존 코드, ID와 경로를 유지한다. 서버는 목록 추가를 자동 반영한다.

```text
CodeOnly/<folder>/<id>/
  model.js                  createProp()으로 만드는 원본
  render.json               메시 수, 삼각형 수, 크기 등
  preview.png, back.png     로컬 검수용 이미지
  GLB/<UTC>-<고유값>/
    job.json, prompt.txt
    generated.png           생성된 재질 시트
    baseColor.png, emissive.png (발광이 있을 때)
    uv.json, validation.json
    preview.png, model.glb
    work/                   중간 데이터
```

- `node preview.mjs F513` 또는 `node preview.mjs I001`로 앞뒤 PNG와 렌더 정보를 갱신한다. 전체 ID로도 선택할 수 있다. Chrome이 필요하다.
- **GLB →** 를 누르면 작업별 폴더가 생긴다. Node.js가 한 번에 한 건씩 처리한다. Chrome, Rust/Cargo, Windows C++ 빌드 도구 및 이미지 생성 권한으로 로그인한 Codex CLI가 필요하다. CLI 경로를 직접 지정하려면 `PF_CODEX`에 실행 파일 또는 codex.js의 절대 경로를 설정한다.
- Three.js가 메시, 변환, 노멀, 색, 기존 UV와 표면 맵을 추출한다. 소품 이름, 설명과 재질 정보를 사용해 이미지 생성 도구에 재질 시트 한 장을 요청한다. 사용량이 발생할 수 있다.
- Rust가 고유한 UV 섬을 배치하고 범위와 겹침을 확인한 뒤 표면 디테일과 재질 시트를 베이크한다. 같은 재질의 표면은 생성 시트를 공유한다. 자동 투영 과정에서 극소 삼각형이 제외될 수 있고 특수 블렌딩은 근사된다. 상세 수치는 작업 폴더의 `uv.json`에 기록한다.
- 텍스처를 내장한 GLB를 다시 읽어 검사하면 **GLB ↓** 로 다운로드할 수 있다. 상세 보기에서 코드 원본과 GLB를 비교한다. 실패한 작업은 오류를 확인하고 같은 버튼으로 새 경로에 재시도한다.
- F513–F640은 기후 식생 71종과 환상 생태 57종이다. 모든 메시의 정점별 `windWeight`를 GLB의 `_WINDWEIGHT`로 내보낸다. 바람 효과를 적용하려면 게임의 셰이더에서 이 속성을 읽어야 한다. 게임 적용 전 충돌, LOD, 피벗과 접합부도 확인한다.

## Cloudflare 쇼케이스

공개판 하트와 **내 좋아요** 목록은 각 방문자의 브라우저에 저장된다. [일별 통계 반영 방법](stats/README.md)에 따라 Cloudflare 경로별 조회수 또는 가공한 누적 수량을 정적 배포본에 반영한다. 로컬 평점과는 별도로 동작한다.

배포 및 보관용 ZIP은 이 프로젝트의 Git 관리 대상에서 제외한다. 고정 ZIP이 없는 환경에서는 `npm test`가 해당 ZIP을 사용하는 두 검사만 건너뛴다.

[1,152종 고정 ZIP](Archive/PropFoundry-1152-Cloudflare.zip)과 [당시 목록](Archive/PropFoundry-1152.json)은 후속 제작과 별개로 보관한다. 판타지 원본 640종과 산업혁명 원본 512종이며, 테마별로 판타지 전용 197종, 산업혁명 전용 341종, 공용 614종이다. 18개 대분류에 식생 228종이 포함된다.

현재 목록의 모델과 렌더 정보가 모두 준비되면 `npm run showcase`로 루트의 [PropFoundry-Cloudflare.zip](PropFoundry-Cloudflare.zip)을 갱신한다. [Cloudflare Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/)용 정적 ZIP이다. 압축을 풀어 HTTP 서버에서 볼 수도 있다. 개인 별점과 로컬 변환 작업, 미리 만든 PNG와 GLB는 공개판에서 제외한다. 빌드 명령은 로컬 ZIP만 만든다.

현재 공개판 1,472종에는 [산업혁명 추가 256종](docs/IndustrialExpansion.md)과 현대 전장 64종이 포함된다. 소품을 열고 **UV 미리보기**로 기본색 텍스처와 UV 선을 확인한다. 선 표시를 끄거나 +, − 버튼으로 확대·축소하고 드래그로 이동할 수 있다. **GLB ↓**는 현재 보이는 상태를 정적 모델로 저장한다. 미리보기와 다운로드는 같은 UV와 텍스처를 사용한다. 소품이나 상태를 바꾸면 새로 계산한다.

방문자용 변환은 브라우저에서 원본 색상과 기존 표면 맵을 베이크한다. 이미지 생성 서비스나 로컬 Rust 작업을 호출하지 않는다. [웹 변환기 재사용 안내](web-export/README.md)에 지원 범위와 사용 예가 있다. 1,152종 보관본은 당시 기능을 그대로 유지한다.

공개판에서는 첫 화면에 함께 나오는 16종과 이후 최대 24종씩을 각 파일에 묶는다. 필요한 묶음만 불러오며, 그 안에서도 보이는 카드의 모델만 만든다. 파일명에 내용 해시를 넣고 `/assets/`에 장기 캐시를 적용한다.

| 1,152종 기준 | 기존 순서로 6종씩 | 첫 16종, 이후 24종씩 |
| --- | ---: | ---: |
| 데스크톱 첫 15개 카드 | 12건 · 321,253 B | 1건 · 81,426 B |
| 모바일 첫 4개 카드 | 4건 · 120,207 B | 1건 · 81,426 B |
| 전체 모델 코드 | 192건 · 4,321,231 B | 49건 · 4,184,378 B |

[묶음 크기별 비교](docs/bundle-costs-1152.json)는 공통 라이브러리와 페이지를 제외한 모델 JS의 파일 수와 gzip 바이트다. 실제 접속 속도는 네트워크와 캐시 상태에 따라 달라진다. 한 소품만 검색할 때는 같은 묶음의 다른 코드도 내려받는다. `node pack.mjs --compare`로 현재 목록을 비교하면 `.local/bundle-costs.json`이 생성된다.

## 검사와 재사용

- `node tests/industrial-models.mjs --modern --fresh`는 현대 전장 64종의 형상과 렌더 기록을 확인한다. 로컬 PNG가 없으면 `--fresh`를 생략한다. `node tests/industrial-states.mjs --modern`은 전환 전후와 복귀 화면을 비교한다.

- `node tests/visitor.mjs`는 최신 ZIP의 언어 전환과 UV 미리보기, 샘플 다운로드 및 Three.js 재로딩을 검사한다. `node tests/visitor.mjs local`은 로컬 언어 선택과 방문자용 기능의 분리를 검사한다.

- `npm test`는 통합판 1,152종의 경로, 원본 중복, 렌더 기록과 고정 ZIP을 검사한다. `node tests/flora.mjs`는 신규 식생의 삼각형 수와 정점 가중치를 검사한다.
- `node verify-web.mjs local`은 실행 중인 로컬 서버, `node verify-web.mjs --release-1152 --all`은 고정 ZIP, `node verify-web.mjs --all`은 최신 목록과 루트 ZIP을 Chrome에서 검사한다. 공개판에서 `--all`을 생략하면 첫 화면과 주요 조작만 점검한다.
- `cargo test --locked --release --manifest-path mesh/Cargo.toml`로 UV 교차 판정을 검사한다. 변환기를 변경했다면 `cargo build --locked --release --manifest-path mesh/Cargo.toml`로 다시 빌드한다.
- `node tests/ratings.mjs`와 `node tests/queue.mjs`는 별도 포트와 테스트 저장소를 사용한다. `npm run check:bake`는 F001, F513, I001, I121을 시험 변환한다. 큐 시험은 F097을 사용한다. 필요한 검수용 PNG가 없으면 해당 코드로 `node preview.mjs`를 먼저 실행한다. 시험 변환은 로컬 이미지를 사용하며 이미지 생성 서비스를 호출하지 않는다.
- [다른 프로젝트에 사용할 지시문](REUSE.md)
