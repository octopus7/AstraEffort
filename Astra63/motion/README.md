한적한 미국 주택가를 배경으로, 사용자가 3인칭 시점에서 캐릭터를 직접 조작할 수 있게 해 주세요. Three.js를 사용하고, **HDR을 지원하는 글로벌 일루미네이션(GI, 간접광·바운스 라이트)**을 적용하여 브라우저에서 실시간으로 작동하는, 가능한 한 포토리얼리스틱하고 인상적인 3D 씬을 완전한 코드로 구현해 주세요.

가장 중요한 목표는 **GTA5에서 느껴지는 무게감과 자연스러운 동작 전환을 순수 코드로 구현하는 것**입니다. 애니메이션이 없는 리깅된 인체 모델에서 출발해, 모션캡처 데이터나 미리 제작한 애니메이션 클립, 사전 학습된 모션 모델을 사용하지 않고 매 순간 전신의 움직임을 생성해 주세요.

사람이 첫발을 떼고, 걷다가 달리며, 속도를 줄여 멈추거나 방향을 바꿀 때 어떻게 균형을 잡는지 분석해 모션 시스템을 설계해 주세요. 지금 어느 발에 체중이 실려 있는지, 다음 발을 언제 어디에 디뎌야 하는지, 그 과정에서 골반과 척추, 팔과 머리가 어떻게 협응하는지를 고려해 주세요. 입력에는 즉시 반응하면서도 몸의 관성과 발의 접지가 느껴져야 합니다.

달리다 90도로 꺾기, 갑자기 반대 방향으로 돌아서기, 멈추기 직전에 다시 출발하기를 브라우저에서 직접 시험해 주세요. 같은 입력도 속도와 디딘 발에 따라 동작이 자연스럽게 달라지는지, 발이 미끄러지거나 지면을 뚫는 순간은 없는지 슬로모션으로 확인하고 다듬어 주세요. 실행 방법과 조작법도 함께 알려 주세요.

설계할 때 [SIMBICON](https://www.cs.ubc.ca/~van/papers/simbicon.htm), [Generalized Biped Walking Control](https://www.cs.ubc.ca/~van/papers/2010-TOG-gbwc/index.html), [Automated Semi-Procedural Animation](https://runevision.com/thesis/), [David Rosen의 GDC 강연](https://www.gdcvault.com/play/1020583/Animation-Bootcamp-An-Indie-Approach), [Code vs Data Driven Displacement](https://www.theorangeduck.com/page/code-vs-data-driven-displacement), [Inverse Kinematics and Foot Locking](https://theorangeduck.com/page/inverse-kinematics-foot-locking)을 참고해 주세요.

각 작업을 효과적으로 병렬 처리하여 **압도적인 수준의 디테일과 정보 밀도를 구현해 주세요.**
