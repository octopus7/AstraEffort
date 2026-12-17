// Viewer-only scheduling. The model's own CPU ray intersections run unchanged.
// No geometry or lighting result is stored between page loads.
import {BufferAttribute} from 'three';

export function shadeInBackground(geometry, workerSource, synchronous){
  const url=URL.createObjectURL(new Blob([workerSource],{type:'text/javascript'}));
  let worker;
  const finished=new Promise((resolve,reject)=>{
    worker=new Worker(url);
    worker.onmessage=({data})=>resolve(data);
    worker.onerror=event=>{event.preventDefault();reject(event.message)};
    const {position,normal,params}=geometry.attributes;
    worker.postMessage({position:position.array,normal:normal.array,params:params.array,index:geometry.index.array});
  }).then(data=>geometry.setAttribute('openness',new BufferAttribute(data,1)))
    .catch(()=>synchronous(geometry))
    .finally(()=>{worker?.terminate();URL.revokeObjectURL(url)});
  geometry.userData.ready=finished;
}
