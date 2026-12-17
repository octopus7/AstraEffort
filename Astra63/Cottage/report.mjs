import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {notes} from './surfaces.js';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const json=p=>JSON.parse(readFileSync(p,'utf8'));
const usage=json('usage.json'),cases=json('dist/cases.json'),audit=json('geometry.json'),qa=json('validation.json');
const fmt=n=>n.toLocaleString('en-US');
const size=b=>b>=1e6?(b/1e6).toFixed(2)+' MB':(b/1000).toFixed(1)+' KB';
const sec=n=>Math.floor(Math.round(n)/60)+'분 '+String(Math.round(n)%60).padStart(2,'0')+'초';
const kst=iso=>new Date(Date.parse(iso)+32400000).toISOString().slice(0,19).replace('T',' ');
const labels={code:'코드만',textured:'코드 + 텍스처',glb:'Python GLB'};
const levels=['low','medium','high','xhigh','max','ultra'];
const group=type=>cases.filter(c=>c.type===type);
const add=(arr,k)=>arr.reduce((s,r)=>s+r[k],0);
const range=arr=>size(Math.min(...arr.map(c=>c.total)))+' ~ '+size(Math.max(...arr.map(c=>c.total)));
assert.equal(qa.cards.length,18);assert.equal(qa.errors.length,0);
assert(qa.checks.includes('per-card rotation'));
const rows=cases.map(c=>{
 const t=usage[c.id],base=c.type==='textured'?usage[c.level]:null,g=audit.cases[c.id];
 assert.equal(t.total_tokens,c.usage.total_tokens);
 if(base){
   assert.equal(g.positionSignature,audit.cases[c.level].positionSignature);
   assert.deepEqual(g.camera,audit.cases[c.level].camera);
   assert.notEqual(g.preview.sha256,audit.cases[c.level].preview.sha256);
 }
 if(c.type==='glb')assert.equal(c.triangles,g.triangles);
 return {effort:c.level,mode:c.type,start_utc:t.started_at_utc,finish_utc:t.finished_at_utc,task_seconds:t.elapsed_seconds,
   input:t.input_tokens,cached_input:t.cached_input_tokens,output:t.output_tokens,reasoning_within_output:t.reasoning_output_tokens,
   task_tokens:t.total_tokens,task_tokens_excluding_cached:t.without_cache,
   cumulative_seconds:+(t.elapsed_seconds+(base?.elapsed_seconds||0)).toFixed(3),
   cumulative_tokens:t.total_tokens+(base?.total_tokens||0),atlas_elapsed_seconds:c.genSeconds??'',
   source_bytes:c.code,texture_bytes:c.texture,mesh_bytes:c.mesh,glb_overhead_bytes:c.overhead||0,model_bytes:c.total,
   triangles:g.triangles,draw_calls:g.preview.calls,js_build_ms:c.type==='glb'?'':g.preview.buildMs};
});
writeFileSync('comparison.csv','\uFEFF'+[Object.keys(rows[0]),...rows.map(Object.values)].map(r=>r.join(',')).join('\r\n')+'\r\n');
const first=rows.map(r=>r.start_utc).sort()[0],last=rows.map(r=>r.finish_utc).sort().at(-1);
const total=add(rows,'task_tokens'),net=add(rows,'task_tokens_excluding_cached');
const md=[
'# Cottage · GPT-6.3 Astra 웹 3D 비교','',
'[18개 모델 열기](index.html) · [전체 화면 캡처](Gallery.png) · [레퍼런스](Reference/Cottage_01.png) · [측정표 CSV](comparison.csv) · [토큰 상세](usage.json)','',
'같은 농가 그림 한 장을 기준으로 추론 여섯 단계와 제작 방식 세 가지를 비교했다. 현재 실행 환경의 가장 낮은 설정인 low를 Light에 대응시켰다. 결과는 설정별 한 번의 실행이다.','',
'## 어떻게 달라졌나','',
'- **코드만** '+range(group('code'))+'. 건물과 주변 풀을 브라우저에서 생성한다. 저장된 메시와 표면 이미지 없이 정점 색과 셰이더 수식 등으로 마모를 묘사했다. 렌더러가 계산하는 그림자 맵은 사용 가능하다.',
'- **코드 + 텍스처** '+range(group('textured'))+'. 동일 단계의 기본판을 별도 폴더에 복사하고 그 에이전트가 전용 이미지로 재질을 다시 만들었다. 여섯 쌍 모두 삼각형 위치와 카메라가 일치했다. 밝기와 조명은 일부 조정했다.',
'- **Python GLB** '+range(group('glb'))+'. 별도 에이전트 여섯 개가 Blender 4.5 Python으로 형상을 다시 설계했다. 한 파일에 정점, 인덱스, UV와 전용 PNG가 모두 들어 있다. 각 파일에서 해당 원본 PNG의 바이트를 확인했다.','',
'무텍스처판에서 Low는 한 화면에 '+fmt(audit.cases.low.preview.calls)+'회 그리기 호출을 사용했다. High, XHigh, Max는 각각 한 번에 묶었다. Max는 정점마다 광선을 쏘는 음영 계산으로 초기 생성 비용이 컸다. 갤러리에서는 이 계산만 웹 워커로 분리했다. 파일 크기와 그리기 비용은 따로 살펴보는 편이 좋다.','',
'## 작업량과 렌더링','',
'첫 에이전트 시작 '+kst(first)+' KST부터 마지막 제출 '+kst(last)+' KST까지 **'+sec((Date.parse(last)-Date.parse(first))/1000)+'**가 걸렸다. 병렬로 진행한 18개 작업의 합계는 캐시 포함 **'+fmt(total)+' 토큰**, 캐시 입력 제외 **'+fmt(net)+' 토큰**이다. 공통 작업은 아래에 분리했다.','',
'카드와 누적 열에는 텍스처판의 기본 모델 제작량을 포함한다. 이번 작업 열은 해당 에이전트 턴만 센 값이다. 전체 합계를 구할 때는 이번 작업 열만 더한다.','',
'| 단계 | 방식 | 파일 합계 | 이번 작업 | 이번 작업 토큰 | 누적 시간 | 누적 토큰 | 삼각형 | 드로 콜 |',
'|---|---|---:|---:|---:|---:|---:|---:|---:|',
...rows.map((r,i)=>'| '+[r.effort,'['+labels[r.mode]+']('+cases[i].id+'/'+(r.mode==='glb'?'cottage.glb':'model.js')+')',size(r.model_bytes),sec(r.task_seconds),fmt(r.task_tokens),sec(r.cumulative_seconds),fmt(r.cumulative_tokens),fmt(r.triangles),r.draw_calls].join(' | ')+' |'),
'','## 텍스처를 사용한 방식','',
'메인 대화에서 내장 이미지 생성 도구로 [동일한 프롬프트](Reference/atlas.prompt.txt)를 12번 실행했다. 각 작업에 별도 원본을 지급했고 12개 SHA-256 해시가 모두 다르다. 각 이미지의 왼쪽 위부터 시계방향으로 목재, 회벽, 돌, 기와가 들어 있다. 이미지 자체와 에이전트의 재질 처리 방식이 모두 달라지므로 이 비교로 추론 단계만의 효과를 분리할 수는 없다.','',
...levels.flatMap(l=>['### '+l,'',...['code','textured','glb'].map(type=>{
 const c=cases.find(c=>c.level===l&&c.type===type);
 return '- **'+labels[type]+'** '+notes[c.id]+(c.atlas?' [전용 원본]('+c.atlas+') · [작업 기록]('+c.id+'/NOTES.md) · 이미지 생성 요청 '+c.genSeconds+'초':'');
}),'']),
'## 측정 범위와 검증','',
'- [토큰 집계](meter.mjs)는 작업 시작 및 완료 이벤트 사이의 시간을 잰다. 각 응답의 입력과 출력을 합산해 턴 누적값과 대조했다. 입력에는 캐시가, 출력에는 추론이 포함된다. 도구 대기와 렌더 검토 시간도 포함했다. 비용 청구액이나 고유 단어 수를 뜻하지 않는다.',
'- 레퍼런스 제작 턴은 '+sec(usage.reference.elapsed_seconds)+', '+fmt(usage.reference.total_tokens)+' 토큰이다. [생성 프롬프트](Reference/Cottage_01.prompt.txt)를 보존했다.',
'- 메인 대화의 준비, 이미지 요청, 뷰어, 계측과 검증은 '+kst(usage.coordination.started_at_utc)+' ~ '+kst(usage.coordination.measured_through_utc||usage.coordination.finished_at_utc)+' KST 집계 시점까지 '+sec(usage.coordination.elapsed_seconds)+', '+fmt(usage.coordination.total_tokens)+' 토큰이다. 에이전트 실행과 겹친다. 마지막 답변과 집계 이후의 토큰은 포함하지 않는다.',
'- 이미지 요청 시간은 호출부터 응답까지로 병렬 대기가 겹친다. 이미지 생성 모델 내부 토큰 수는 도구가 제공하지 않았다. [웹 생성 기록](textured/generation.json) · [GLB 생성 기록](glb/generation.json)',
'- 문서는 원본 JS 합계, 체크무늬는 실제 이미지 바이트, 삼각형은 GLB의 정점 속성과 인덱스 버퍼 합계다. GLB 파일 합계에는 구조 정보도 포함한다. JS 공통 뷰어, 엔진, 오프라인 포장, 소스 다운로드 사본과 GLB 제작용 Python은 모델 용량에서 제외했다. 1 KB는 1,000바이트다.',
'- [기하 검사](geometry.json)는 '+audit.elapsed_seconds+'초 동안 900×900 앞뒤 36장을 별도 렌더링했다. 배치 순서대로 변환 행렬과 삼각형을 구성하는 위치 값을 해시하고 카메라 행렬을 비교했다. JS 생성 시간은 공통 미리보기에서 한 번 측정한 생성 함수 실행 시간이다. 파일 디코딩과 첫 프레임 렌더링은 제외했다.',
'- [화면 검사](validation.json)는 Chrome '+qa.browser+'에서 '+qa.elapsed_seconds+'초 동안 18개 카드의 픽셀 변화와 확대, 앞뒤 이동, 필터, 원본 보기, 모바일 폭을 확인했다. 파일로 직접 열어 외부 네트워크 요청과 브라우저 오류가 모두 0건이었다.',
'- 한 장의 그림에 보이지 않는 뒤쪽과 옆면은 각 제작자가 추정했다. 외관 모델로 문은 고정돼 있다. 접사에서는 일부 그림의 반복과 이음선이 드러난다. 자동 회전은 화면에 보이는 카드만 실행하며 동작 줄이기 설정을 존중한다.','',
'## 실행과 재검사','',
'이 작업 폴더에서는 index.html을 브라우저로 열면 된다. 카드를 누르면 회전과 확대가 가능하다. 좌우 화살표로 모델을 바꾸고 Esc로 닫는다.','',
'새 체크아웃에서는 이 폴더에서 Node.js 22로 npm install 후 npm run build를 실행한다. Chrome이 설치된 환경에서 npm test로 기하 검사를, node verify.mjs로 갤러리 검사를 다시 실행할 수 있다. 서버로 제공할 때는 이 폴더를 웹 루트로 잡으면 된다. dist/local은 파일로 직접 열 때만 쓰인다.','',
'실험 지시문은 [코드](BRIEF.md), [무텍스처 보완](NO_TEXTURE.md), [텍스처 적용](TEXTURED.md), [Blender Python](GLB.md)에 있다. 무텍스처 지시는 첫 실행 도중 추가되어 방향을 바꾼 시간도 첫 실행에 포함된다.','',
'![실제 웹 뷰어 비교](Gallery.png)',''];
writeFileSync('REPORT.md',md.join('\n'));
console.log({first,last,agent_wall_seconds:(Date.parse(last)-Date.parse(first))/1000,total,net});
