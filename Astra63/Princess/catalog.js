"use strict";

// Plain data so the Blender preview and the static page share the same palettes.
const salonCatalog = {
  "poses": ["기본", "손인사", "설렘", "생각 중", "환영", "목례", "파이팅", "꽃받침", "새침", "깜짝", "꿀잠", "만세"],
  "posePageSize": 6,
  "browStyles": ["auto","angry","sad","surprise","doubt","gentle","focus","fluster","straight"],
  "extraMouths": ["cat", "fang", "tongue", "grin", "panic", "frown"],
  "eyeStyles": {"natural":0, "pupil":1, "heart":2, "spiral":3, "squeeze":4},
  "widePoses": [4, 11],
  "seasons": [
    {"key":"Spring","name":"봄","weather":"꽃비","light":[1.05,0.98,1.02],"line":"창가에 꽃잎이 내려앉았어요."},
    {"key":"Garden","name":"여름","weather":"맑음","light":[1,1,1],"line":"오늘은 수국이 유난히 파랗네요."},
    {"key":"Autumn","name":"가을","weather":"단풍","light":[1.12,0.93,0.81],"line":"단풍잎을 주워 책갈피로 쓸까요?"},
    {"key":"Winter","name":"겨울","weather":"눈","light":[0.83,0.92,1.07],"line":"저 눈사람한테도 이름을 지어 줄까요?"}
  ],
  "suits": [
    {"key":"Aqua","name":"물빛 산들바람","tone":"#5dbaba","line":"바람이 불 때마다 레이스가 살랑거려요."},
    {"key":"Rose","name":"장미의 티타임","tone":"#d87c93","line":"장미차에 작은 설탕도 두 조각 넣을까요?"},
    {"key":"Meadow","name":"데이지 소풍","tone":"#daa241","line":"정원으로 가요! 꽃으로 반지를 만들어 드릴게요."},
    {"key":"Midnight","name":"별빛 무도회","tone":"#55649e","line":"오늘 밤 첫 곡은 저랑 같이 춰 주실래요?"},
    {"key":"Cranberry","name":"베리 레드 코트","tone":"#bb3f55","winter":true,"ribbon":[1,0.05,0.11],"line":"베레모에 금빛 눈꽃을 달아 봤어요."},
    {"key":"Library","name":"서재의 오후","tone":"#b58765","winter":true,"ribbon":[0.63,0.26,0.09],"line":"두툼한 니트를 입으니 책을 읽다가 졸 것 같아요."},
    {"key":"Frost","name":"눈꽃 왈츠","tone":"#70b2df","winter":true,"ribbon":[0.16,0.58,1],"line":"치맛자락에 작은 얼음꽃이 피었어요."},
    {"key":"Pine","name":"전나무 숲길","tone":"#3e8864","winter":true,"ribbon":[0.11,0.63,0.32],"line":"이 가방에 솔방울을 몇 개나 담을 수 있을까요?"},
    {"key":"Blush","name":"딸기 밀크","tone":"#e68ba1","winter":true,"ribbon":[1,0.29,0.44],"line":"포근한 귀마개가 뺨까지 감싸 줘요."},
    {"key":"Academy","name":"겨울 아카데미","tone":"#475784","winter":true,"ribbon":[0.85,0.09,0.13],"line":"첫 수업은 음악이에요. 같이 가실래요?"},
    {"key":"Alpine","name":"꿀빛 더플코트","tone":"#db982e","winter":true,"ribbon":[0.95,0.1,0.06],"line":"오늘은 바지를 입었으니 마음껏 뛰어도 돼요!"},
    {"key":"Amethyst","name":"자수정의 밤","tone":"#805da5","winter":true,"ribbon":[0.58,0.16,0.93],"line":"금실 자수가 별빛처럼 반짝이지 않나요?"}
  ]
};
if (typeof module!=="undefined") module.exports=salonCatalog;
