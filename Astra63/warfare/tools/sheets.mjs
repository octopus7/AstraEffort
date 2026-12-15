import {createRequire} from 'node:module';
import {mkdirSync, writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {byId, buildings,units} from '../src/catalog.js';
const {chromium}=createRequire(import.meta.url)('playwright');
mkdirSync('.work',{recursive:true});mkdirSync('previews',{recursive:true});
const browser=await chromium.launch({headless:true,channel:process.env.CHROME_CHANNEL||'chrome'});
try{
  const page=await browser.newPage({viewport:{width:1680,height:912}});
  for(const [group, ids, title, prefix] of [['buildings',buildings,'건물','B'],['units',units,'유닛','U']]){
    const path='.work/'+group+'.html';
    const cards=ids.map((id,i)=>'<article><img src="../public/thumbs/'+id+'.png"><p><b>'+prefix+'–'+String(i+1).padStart(2,'0')+'</b>'+byId[id].ko+'</p></article>').join('');
    writeFileSync(path,`<!doctype html><meta charset="utf-8"><style>
      *{box-sizing:border-box}
      body{margin:0;font:700 19px "Malgun Gothic",sans-serif;color:#172039;background:#edf1f6}
      header,main,footer{display:flex;align-items:center;justify-content:space-between;padding:0 49px}
      header{height:92px;background:#152038;color:white}
      strong{font:1000 italic 35px "Arial Black",sans-serif;letter-spacing:-2px}
      strong:before{content:"";display:inline-block;transform:skew(-22deg);width:10px;height:27px;margin:0 30px 0 4px;background:#648fff;box-shadow:14px 0 #648fff}
      header div{display:flex;align-items:center;gap:22px;font-weight:bold;font-size:23px}
      header span{font:700 16px Consolas,monospace;color:#aabfe6;letter-spacing:2px}
      main{display:grid;grid-template-columns:repeat(7,1fr);gap:15px;padding:25px 40px 0}
      article{background:#fff;border-radius:12px;text-align:center;padding:12px 3px 17px;border:1px solid #dce3ec}
      img{width:100%;height:166px;display:block;object-fit:contain}
      p{display:flex;gap:10px;align-items:center;justify-content:center;margin:10px 0 0;letter-spacing:-.7px}
      b{font:700 14px Consolas,monospace;color:#2c58cd;letter-spacing:.1px}
      footer{padding:22px 45px 0;color:#53647d;font-size:15px}
      footer span{font:700 15px Consolas,monospace;letter-spacing:1.4px}
    </style><header><strong>WARFARE</strong><div><span>COBALT &nbsp; / &nbsp; ${group.toUpperCase()}</span>${title} 21종</div></header>
    <main>${cards}</main><footer>실제 3D 모델을 개별 크기로 맞춰 렌더링했습니다.<span>01 — 07　 기본 기지　　　 08 — 14　 확장 기지　　　 15 — 21　 전초 기지</span></footer>`);
    await page.goto(pathToFileURL(process.cwd()+'/'+path).href);
    await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
    await page.screenshot({path:'previews/'+group+'.png',fullPage:true});
  }
}finally{await browser.close()}

