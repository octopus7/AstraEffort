import { DefaultLoadingManager } from 'three'

// This path is only active in the single-file build.
function useEmbeddedAssets() {
  const blobs=new Map()
  for(const el of document.querySelectorAll('script[data-asset]')) {
    const data=el.textContent
    const bytes=Uint8Array.fromBase64 ? Uint8Array.fromBase64(data)
      : Uint8Array.from(atob(data),ch=>ch.charCodeAt(0))
    blobs.set(el.dataset.asset,URL.createObjectURL(new Blob([bytes],{type:el.dataset.mime})))
    el.remove()
  }
  if(blobs.size) {
    DefaultLoadingManager.setURLModifier(url=>blobs.get(url.replace(/^\.?\//,''))??url)
    addEventListener('pagehide',e=>{
      if(!e.persisted)for(const value of blobs.values())URL.revokeObjectURL(value)
    })
  }
}

// A sentinel keeps the loading queue open until the last material and HDR
// source have been registered. The car's probe needs their final colours.
export function assets(onProgress){
  useEmbeddedAssets()
  const manager=DefaultLoadingManager
  let error, registered=false
  const loaded=new Promise((resolve,reject)=>{
    manager.onLoad=()=>{
      manager.onProgress=manager.onLoad=manager.onError=undefined
      if(error)reject(error)
      else resolve()
    }
    manager.onProgress=(_,count,total)=>{
      if(registered && !error && count<total)onProgress(count-1,total-1)
    }
    manager.onError=url=>{error=new Error('파일을 불러올 수 없습니다. '+url)}
  })
  manager.itemStart('street')
  return ()=>{registered=true;manager.itemEnd('street');return loaded}
}
