# Forma 출력 · Astra 6.2 추론 강도 비교

## 3×2 포드와 분리된 미사일

GPT‑6.2 Astra 에이전트 네 개가 아래 원본 한 장으로 같은 외형 모델링 작업을 독립 수행했다. 전면은 가로 3열 × 세로 2행이고, 왼쪽 위 한 칸은 어두운 홈으로, 나머지 다섯 칸은 주황색 덮개로 표현했다. 분리된 미사일은 발사 효과 없이 별도 형상으로 배치했다.

![공통 모델링 원본. 왼쪽에 분리된 미사일, 오른쪽에 포드](MissilePod3x2DetachedReference.png)

원본 파일의 SHA‑256은 `480e9855e597f4a45e6d203338d443c6838b3d76f88d12aa1b1bb0dfff99fab2`이다.

### 2×2 프리뷰

![추론 강도와 수행 시간을 표시한 2×2 모델 프리뷰](PodComparison2x2.png)

원본 렌더의 비율을 유지했다. Max의 렌더 노출 설정은 1.48이며 네 결과의 밝기와 구도는 개별 설정을 따른다.

### 시간과 토큰

2026년 12월 4일 KST. 세션 로그의 모델·추론 설정을 확인하고 각 작업의 시작부터 완료까지 측정했다. 캐시 입력은 입력에, 추론은 출력에 포함된다. 합계는 입력과 출력의 합이다.

| 추론 강도 | 시작 | 완료 | 경과(초) | 입력 | 캐시 입력 | 출력 | 추론 | 총 토큰 |
|---|---|---|---:|---:|---:|---:|---:|---:|
| Medium | 16:10:09.434 | 16:12:23.883 | 134.449 | 463,375 | 419,456 | 3,441 | 109 | 466,816 |
| High | 16:10:20.525 | 16:13:56.884 | 216.359 | 725,994 | 657,024 | 5,938 | 694 | 731,932 |
| XHigh | 16:10:29.015 | 16:17:44.301 | 435.286 | 1,410,235 | 1,370,752 | 11,196 | 3,000 | 1,421,431 |
| Max | 16:12:35.275 | 16:29:40.364 | 1025.089 | 3,126,679 | 3,061,888 | 30,710 | 16,082 | 3,157,389 |

각 수준을 한 번씩 실행했다. Medium·High·XHigh를 먼저 시작했고, 동시 실행 제한으로 Medium 완료 후 Max를 시작했다. 표의 경과 시간은 각 에이전트의 실제 작업 구간이다. 상위 대화의 이미지 생성·배정·검토·문서 작성 비용은 제외했다.

### 모델 파일

네 Forma 소스가 strict 검사를 통과했고 각 GLB의 메시 수와 PNG 크기를 확인했다.

| 강도 | 메시 수 | 렌더 크기(px) | 파일 |
|---|---:|---:|---|
| Medium | 56 | 980 × 420 | [소스](PodMedium.forma) · [GLB](PodMedium.glb) · [PNG](PodMedium.png) |
| High | 67 | 1024 × 512 | [소스](PodHigh.forma) · [GLB](PodHigh.glb) · [PNG](PodHigh.png) |
| XHigh | 77 | 2048 × 980 | [소스](PodXHigh.forma) · [GLB](PodXHigh.glb) · [PNG](PodXHigh.png) |
| Max | 96 | 1792 × 896 | [소스](PodMax.forma) · [GLB](PodMax.glb) · [PNG](PodMax.png) |

## 2기통 엔진

같은 모델(`gpt-6.2-astra`)에 간소한 2기통 내연기관을 Forma로 제작하도록 했다. High, XHigh, Max는 기존 결과를 보지 않고 각각 소스, GLB, PNG를 제작했다. Medium은 이전 대화에서 만든 참고 결과다.

## 시간과 토큰 사용량

2026년 12월 4일 한국 시간(KST) 기준. 총 토큰은 입력과 출력의 합이다. 캐시 입력은 입력에, 추론 토큰은 출력에 이미 포함되어 있다.

| 추론 강도 | 시작 | 완료 | 경과(초) | 입력 | 캐시 입력 | 출력 | 추론 | 총 토큰 |
|---|---|---|---:|---:|---:|---:|---:|---:|
| Medium | 15:49:55.124 | 15:51:27.622 | 92.498 | 377,402 | 361,600 | 2,110 | 29 | 379,512 |
| High | 15:52:22.326 | 15:57:39.506 | 317.180 | 678,976 | 628,736 | 6,392 | 961 | 685,368 |
| XHigh | 15:52:33.684 | 16:01:00.756 | 507.072 | 1,288,918 | 1,237,120 | 12,731 | 3,080 | 1,301,649 |
| Max | 15:52:57.486 | 16:05:16.396 | 738.910 | 1,538,994 | 1,469,440 | 21,682 | 9,445 | 1,560,676 |

각 세션 로그에서 모델과 추론 설정을 확인하고, 첫 작업 시작(`task_started`)부터 완료(`task_complete`)까지의 경과 시간과 누적 토큰 증분을 집계했다. 세 독립 작업은 같은 PC에서 병렬로 실행했고 도중에 같은 폴더 경로 변경을 전달했다. 상위 대화의 조율·보고서 작성 시간과 토큰은 제외했다. Medium은 기존 대화 맥락과 README 작성이 포함된 해당 턴만 집계했다. 설계와 검증 범위를 각 에이전트가 선택했으며 수준별 1회 측정이다.

이번 실행에서 Max는 High보다 총 토큰을 약 2.28배 사용했고 경과 시간은 약 2.33배였다. High는 완성된 외관을, XHigh와 Max는 내부가 보이는 단면을 선택했다.

## 엔진 프리뷰

### Medium

직렬 배치. 오른쪽 실린더를 절개해 피스톤과 커넥팅 로드를 드러냈다. GLB 메시 51개, 렌더 960 × 960 px. [Forma 소스](TwinCylinderMedium.forma) · [GLB 모델](TwinCylinderMedium.glb)

![Medium 엔진의 Forma 렌더](TwinCylinderMedium.png)

### High

V형 배치. 냉각 핀, 양쪽 배기관, 앞쪽 플라이휠로 완성된 외관을 표현했다. GLB 메시 64개, 렌더 1536 × 1536 px. [Forma 소스](TwinCylinderHigh.forma) · [GLB 모델](TwinCylinderHigh.glb)

![High 엔진의 Forma 렌더](TwinCylinderHigh.png)

### XHigh

60° V형 단면. 피스톤과 커넥팅 로드에서 크랭크핀까지 연결되는 모습을 보여 준다. GLB 메시 65개, 렌더 1440 × 1440 px. [Forma 소스](TwinCylinderXHigh.forma) · [GLB 모델](TwinCylinderXHigh.glb)

![XHigh 엔진의 Forma 렌더](TwinCylinderXHigh.png)

### Max

V형 단면. 한쪽 실린더와 크랭크케이스 내부의 피스톤·로드·크랭크를 함께 보여 준다. GLB 메시 78개, 렌더 1200 × 1200 px. [Forma 소스](TwinCylinderMax.forma) · [GLB 모델](TwinCylinderMax.glb)

![Max 엔진의 Forma 렌더](TwinCylinderMax.png)

## README 플랜지 예제

중앙 관통 구멍 1개와 볼트 구멍 4개를 낸 판이다. [소스](flange.forma) · [3D 모델](flange.glb) · [치수 도면](flange.svg)

![플랜지 4면 렌더](flange.png)

## 로컬 Forma와 재실행

[Forma 원본 저장소](https://github.com/wrong-nebula/forma)의 기본 브랜치 ZIP을 풀어 둔 로컬 사본은 `Astra62/forma/`에 있다. 루트 [.gitignore](../../.gitignore)의 `/Astra62/forma/` 규칙이 이 경로를 Git에서 제외한다. 다른 작업 환경에서는 같은 위치에 Forma를 준비한다.

이 폴더에서 PowerShell로 Medium 모델과 프리뷰를 다시 생성하는 예시다.

```powershell
node ../forma/bin/forma.mjs eval --strict --scene --out TwinCylinderMedium.glb --size 960 --render TwinCylinderMedium.png TwinCylinderMedium.forma
```
