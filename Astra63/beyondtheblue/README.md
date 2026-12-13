# Beyond the Blue

우주 이민자가 지구를 떠나 새로운 삶을 향한 첫걸음을 내딛는 순간을 담는 Blender 3D 영상 프로젝트입니다.

예정된 Blender 파일명은 `Beyond the Blue.blend`입니다.

## 스토리보드

가뭄으로 갈라진 미국 농촌에서 한 남자가 이주민 모집 포스터의 쪽지를 뜯어 간다. 궤도 엘리베이터를 타고 올라간 그가 우주에서 마주한 지구는 여전히 푸르다.

- [주인공 보정 자료](output/pdf/Beyond%20the%20Blue%20-%20Character%20Reference.pdf)에서 얼굴 세 방향, 전신과 의상, 컷별 표정 여섯 가지를 확인할 수 있다.
- [24컷 촬영 콘티](output/pdf/Beyond%20the%20Blue%20-%20Storyboard.pdf)의 첫 페이지에서 그림을 누르면 해당 장면의 촬영 메모로 이동한다.
- [2분 스토리보드 영상](output/video/Beyond%20the%20Blue%20-%20Story%20Reel.mp4)은 정지 원화에 직접 합성한 임시 음악과 효과음을 얹어 편집 호흡을 보는 용도다. 여섯 시퀀스에 챕터가 있다.
- [컷 목록](storyboard/shots.csv)은 24 fps 기준이며 1번부터 2,880번까지 시작과 마지막 프레임을 모두 포함한다. 영상은 1920 × 816이고 콘티의 렌즈 수치는 36 mm 센서 폭 기준 제안이다.

## 블렌더 제작 기준

**주인공은 갈색 머리에 수염을 기른 30대 백인 남성이다.** 콘티와 영상에는 처음 그린 인물이 남아 있다. 블렌더에서는 주황색 재킷을 입은 주인공에게 [얼굴](storyboard/character/01_head.png), [전신](storyboard/character/02_wardrobe.png), [표정](storyboard/character/03_acting.png) 설정을 적용한다. 두 동행은 그대로 둔다.

**15–17번 컷은 [금속 광장 원화](storyboard/plates/07_station_plaza.png)를 따른다.** 자동문은 금속 바닥과 회랑이 있는 실내 광장으로 열린다. 콜로니의 강과 숲은 광장 건너편 유리벽 너머에만 보인다. 소리는 실내에서 울리는 발걸음과 안내음으로 구성한다.

[원화 폴더](storyboard/plates/)와 [이미지 생성 기록](storyboard/prompts.md)에 초안과 수정 자료를 함께 보관했다.
