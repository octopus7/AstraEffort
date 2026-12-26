import {visitorTools} from './visitor.js';
import {localize} from './lang/catalog.js';
import {t,count} from './lang/text.js';
import {controls,label,description,featuredOrder} from './filters.js';
import {mount,thumbnails} from './stage.js';
import {items as catalog,models} from './.local/edition.js';
const items=catalog.map(localize);
const $=s=>document.querySelector(s),grid=$('#grid'),modal=$('dialog');
const setVisitorModel=visitorTools(modal);
const watch=thumbnails(id=>models[id]());
const narrow=controls(draw);
let list=[],selected,stage,generation=0;
const cards=items.map(p=>{
 const card=document.createElement('article');
 card.innerHTML='<button class="art" aria-label="'+p.name+' · '+t('3D 열기')+'">'+label(p)+'<canvas width="1" height="1" data-prop="'+p.id+'"></canvas><span class="status"><span class="spin"></span></span></button><div class="caption"><h3>'+p.name+'</h3><small>'+p.category+'</small></div>';
 card.onclick=()=>open(p);
 return card;
});
function draw(){
 list=featuredOrder(narrow(items));
 grid.replaceChildren(...list.map(p=>cards[items.indexOf(p)]));
 $('#empty').hidden=!!list.length;$('#count').textContent=count(list.length);watch();
}
function closeStage(){generation++;setVisitorModel();stage?.dispose();stage=null;$('#canvas').replaceChildren()}
async function open(p){
 closeStage();selected=p;const id=generation;
 $('#title').textContent=p.name;$('#num').textContent=p.code;$('#details').textContent=description(p)+'  ·  '+p.triangles.toLocaleString()+' '+t('삼각형');
 $('#loading').innerHTML='<span class="spin"></span>';
 if(!modal.open)modal.showModal();
 try{
  const model=await models[p.id]();if(id!==generation)return;
  const c=document.createElement('canvas');$('#canvas').append(c);
  stage=mount(c,model,true);setVisitorModel(stage.object,p.code);$('#loading').textContent='';
 }catch(e){if(id===generation)$('#loading').textContent=t('3D 로딩 실패');console.error(e)}
}
function step(d){open(list[(list.indexOf(selected)+list.length+d)%list.length])}
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);$('#home').onclick=()=>stage?.show();
modal.onkeydown=e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)};
modal.onclick=e=>{if(e.target===modal)modal.close()};$('.close').onclick=()=>modal.close();modal.onclose=closeStage;
draw();
