import categories from './categories.js';
import {translate} from './text.js';
import f1 from './f1.js';
import f2 from './f2.js';
import f3 from './f3.js';
import f4 from './f4.js';
import i1 from './i1.js';
import i2 from './i2.js';
import i3 from './i3.js';
import i4 from './i4.js';
import i5 from './i5.js';
import m1 from './m1.js';
export const names={...f1,...f2,...f3,...f4,...i1,...i2,...i3,...i4,...i5,...m1};
export function localize(p){
 const name=names[p.code], group=categories[p.category], detail=categories[p.detail];
 const keywords=[p.name,p.category,p.detail,...(name||[]),...(group||[]),...(detail||[])].join(' ');
 return {...p,name:translate(name,p.name),category:translate(group,p.category),detail:translate(detail,p.detail),keywords};
}
