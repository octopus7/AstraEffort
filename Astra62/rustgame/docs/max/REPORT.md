# 개울 마을 모델링 재제작

2026년 12월 6일 20:58:22 KST에 80분 재제작을 시작했다. 기준은 [승인한 목표 이미지](../reference/creek-village-target.png)다. 20 × 20m 안에서 집, 헛간, 목교, 폐가, 나무와 초지, 개울과 맞은편 흙둑을 다시 모델링한다. 비교 화면은 1200 × 800 Windows 게임 렌더다.

## 원본 보존

기준 커밋 `c154753`의 프로젝트를 [rustgame_xhigh](../../../rustgame_xhigh/)에 복원했다. 보존 전용 커밋은 `1e376dd`다. 두 프로젝트의 원본 트리 해시는 모두 `2a77ddf747b7b790fdb671a29ed027dc5c9bfd93`이며 추적 파일 50개의 Git 객체가 일치한다. 보존본을 따로 빌드해 기존 최종 스크린샷 다섯 장과 SHA-256까지 동일하게 재촬영했다. [여울 기준 화면](baseline/shallows.png)도 같은 실행에서 캡처했다.

## 고정 카메라 비교

기존 여섯 카메라의 세계좌표, 화각과 촬영 시각을 고정했다. 홀수 키(1·3·5)는 1.333초, 짝수 키(2·4·6)는 3.000초다. 표의 작은 전경과 시점 이름을 누르면 원본 크기로 볼 수 있다.

| 단계 | 마을 전경 | 나머지 다섯 시점 |
|---|---|---|
| xhigh 보존본 | ![xhigh 마을](../../../rustgame_xhigh/docs/buildings/ruin/village.png) | [여울](baseline/shallows.png) · [집](../../../rustgame_xhigh/docs/buildings/ruin/cottage.png) · [헛간](../../../rustgame_xhigh/docs/buildings/ruin/shed.png) · [폐가 내부](../../../rustgame_xhigh/docs/buildings/ruin/ruin.png) · [개울 쪽 외벽](../../../rustgame_xhigh/docs/buildings/ruin/ruin-creek.png) |
| 물길과 지형 | ![마을 전경](01-channel/village.png) | [여울](01-channel/shallows.png) · [집](01-channel/cottage.png) · [헛간](01-channel/shed.png) · [폐가 내부](01-channel/ruin.png) · [개울 쪽 외벽](01-channel/ruin-creek.png) |

## 물길과 지형

첫 비교에서는 기존 건물을 좌표 기준으로 두고 지형·물·강돌·둑·뿌리·원경을 교체했다. 여울은 수면 아래에서부터 긴 자갈턱으로 올라오고, 반대편 둑의 단면은 짧고 가파르게 끊긴다. 지형을 12.5cm 간격으로 샘플링했으며 뿌리와 바닥 소품은 같은 삼각형 높이를 조회한다. 둑에는 끝이 흙 속으로 잠기는 뿌리와 아랫면이 드러나는 침식층을 넣었다. 마을 뒤로는 서로 다른 거리의 언덕과 수목 군락이 이어진다.

수면에는 굽이를 따라 흐르는 좌표를 새로 깔았다. 물 아래 장면의 굴절, 수심에 따른 색 흡수, 반사와 햇빛 무늬, 바위 뒤쪽에서 갈라지는 물결을 합성한다. 실제 유체 역학 대신 시간에 따라 이동하는 파형을 쓴다. 흙은 내장 이미지 생성 도구로 만든 [고운 황토 표면](../../assets/materials/creek-loam.png)을 입혔다. 생성 기준은 붓자국이 은은한 모래질 양토, 눌린 황토색과 드문 광물 조각, 균일한 조명이었다.

이 단계의 화면에서 모래와 젖은 자갈의 차이가 보인다. 큰 나무 수관이 집을 가리고, 헛간과 그늘의 색이 가까워지는 부분은 건축·수목을 교체한 뒤 다시 비교한다.
