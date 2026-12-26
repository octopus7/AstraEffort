import {generate,processAsset} from './pipeline/jobs.mjs';

export function convert(prop,job,mark){
 return processAsset(prop,job,mark,generate);
}
